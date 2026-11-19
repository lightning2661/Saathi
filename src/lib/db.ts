import { SCHEMA } from './schema';

type Row = Record<string, unknown>;
type Param = string | number | null;

export interface Statement {
  sql: string;
  params?: Param[];
}

export interface Db {
  all<T = Row>(sql: string, params?: Param[]): Promise<T[]>;
  first<T = Row>(sql: string, params?: Param[]): Promise<T | null>;
  run(sql: string, params?: Param[]): Promise<void>;
  exec(sql: string): Promise<void>;
  batch(statements: Statement[]): Promise<void>;
}

/** D1 binding injected by the Worker entry (env.DB). */
interface D1Like {
  prepare(sql: string): {
    bind(...p: unknown[]): {
      all(): Promise<{ results: Row[] }>;
      first(): Promise<Row | null>;
      run(): Promise<unknown>;
    };
  };
  exec(sql: string): Promise<unknown>;
  batch(statements: unknown[]): Promise<unknown>;
}

/**
 * D1 reports every failure as the same constraint string. Naming the statement
 * is the difference between a usable error and a guessing game in production.
 */
function describe(sql: string, params: Param[]): string {
  const head = sql.replace(/\s+/g, ' ').trim().slice(0, 90);
  const values = params.map((p) => (p === null ? 'null' : String(p).slice(0, 24))).join(',');
  return `${head}${values ? ` [${values}]` : ''}`;
}

function d1Adapter(db: D1Like): Db {
  return {
    async all<T>(sql: string, params: Param[] = []) {
      try {
        const r = await db.prepare(sql).bind(...params).all();
        return (r?.results ?? []) as T[];
      } catch (error) {
        throw new Error(`${(error as Error).message} <- ${describe(sql, params)}`);
      }
    },
    async first<T>(sql: string, params: Param[] = []) {
      try {
        return ((await db.prepare(sql).bind(...params).first()) ?? null) as T | null;
      } catch (error) {
        throw new Error(`${(error as Error).message} <- ${describe(sql, params)}`);
      }
    },
    async run(sql: string, params: Param[] = []) {
      try {
        await db.prepare(sql).bind(...params).run();
      } catch (error) {
        throw new Error(`${(error as Error).message} <- ${describe(sql, params)}`);
      }
    },
    async exec(sql: string) {
      await db.exec(sql);
    },
    // One round trip per chunk instead of one per row. D1 applies a batch
    // atomically and counts each statement as a write, so this changes latency
    // only, not semantics.
    async batch(statements: Statement[]) {
      if (!statements.length) return;
      try {
        await db.batch(statements.map((s) => db.prepare(s.sql).bind(...(s.params ?? []))));
      } catch (error) {
        const failed = statements.find((s) => (error as Error).message.includes(s.sql.slice(0, 20)));
        const context = failed ? describe(failed.sql, failed.params ?? []) : `${statements.length} statements`;
        throw new Error(`${(error as Error).message} <- ${context}`);
      }
    },
  };
}



async function openLocal(): Promise<Db> {
  const { DatabaseSync } = await import('node:sqlite');
  const path = process.env.SAATHI_DB_PATH || '.data/saathi.sqlite';
  const { mkdirSync } = await import('node:fs');
  const { dirname } = await import('node:path');
  mkdirSync(dirname(path), { recursive: true });

  const raw = new DatabaseSync(path);
  raw.exec('PRAGMA journal_mode = WAL;');
  raw.exec('PRAGMA foreign_keys = ON;');

  return {
    async all<T>(sql: string, params: Param[] = []) {
      return raw.prepare(sql).all(...params) as T[];
    },
    async first<T>(sql: string, params: Param[] = []) {
      return (raw.prepare(sql).get(...params) ?? null) as T | null;
    },
    async run(sql: string, params: Param[] = []) {
      raw.prepare(sql).run(...params);
    },
    async exec(sql: string) {
      raw.exec(sql);
    },
    async batch(statements: Statement[]) {
      if (!statements.length) return;
      raw.exec('BEGIN');
      try {
        for (const s of statements) raw.prepare(s.sql).run(...(s.params ?? []));
        raw.exec('COMMIT');
      } catch (error) {
        raw.exec('ROLLBACK');
        throw error;
      }
    },
  };
}

let bindingCache: D1Like | null = null;
let d1Cache: Db | null = null;
let localCache: Db | null = null;

/**
 * On Workers the binding is not reachable as a global. Prefer one that was
 * injected explicitly (tests, a custom entry), then ask the OpenNext request
 * context for env.DB. Any failure means this process is not on Cloudflare,
 * which is a supported state rather than an error.
 *
 * Only resolved values are cached, never promises: a promise remembered across
 * requests can never settle, and workerd rejects it outright. A null result is
 * not cached either, so one failed lookup cannot disable storage for the life
 * of the isolate.
 */
async function resolveBinding(): Promise<D1Like | null> {
  const injected = (globalThis as { __SAATHI_D1__?: D1Like }).__SAATHI_D1__;
  if (injected) return injected;
  if (bindingCache) return bindingCache;

  try {
    const { getCloudflareContext } = await import('@opennextjs/cloudflare');
    // The synchronous form. The async variant defers on a promise created by
    // the request that first asked, and workerd refuses to settle that promise
    // in any later request. In workerd the context is already set when the
    // handler runs, so nothing needs awaiting.
    const ctx = getCloudflareContext();
    const binding = (ctx?.env as { DB?: D1Like } | undefined)?.DB ?? null;
    if (binding) bindingCache = binding;
    return binding;
  } catch {
    return null;
  }
}

/** Single entry point for storage: D1 when hosted, SQLite when local. */
export async function getDb(): Promise<Db> {
  const binding = await resolveBinding();
  if (binding) {
    // The adapter is a stateless wrapper, so holding it is safe.
    d1Cache ??= d1Adapter(binding);
    return d1Cache;
  }
  localCache ??= await openLocal();
  return localCache;
}

let migrated = false;

/**
 * D1's exec() splits input on newlines, so a multi-line CREATE TABLE reaches it
 * truncated ("incomplete input"). Run one statement per call instead, which both
 * runtimes accept. No statement here contains a semicolon inside a value.
 */
const STATEMENTS = SCHEMA.split(';')
  .map((s) => s.trim())
  .filter(Boolean);

export async function ensureSchema(): Promise<Db> {
  const db = await getDb();
  if (!migrated) {
    for (const sql of STATEMENTS) await db.run(sql);
    migrated = true;
  }
  return db;
}

export async function getMeta(db: Db, key: string): Promise<string | null> {
  const row = await db.first<{ value: string }>('SELECT value FROM meta WHERE key = ?', [key]);
  return row?.value ?? null;
}

export async function setMeta(db: Db, key: string, value: string): Promise<void> {
  await db.run(
    'INSERT INTO meta(key, value) VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value',
    [key, value],
  );
}
