import { ensureSchema, getMeta, setMeta, type Db, type Statement } from './db';
import { ACTS } from './corpus/acts';
import { PROVISIONS } from './corpus/provisions';
import { CASES } from './corpus/cases';
import { HELPLINES } from './corpus/helplines';
import { TOPICS, CORPUS_AS_ON, CORPUS_VERSION } from './corpus/topics';
import type { Lang } from './types';

const LANGS: Lang[] = ['en', 'hi', 'ta'];

const stepKind = (index: number, total: number): 'now' | 'next' | 'later' =>
  index === 0 ? 'now' : index === total - 1 ? 'later' : 'next';

/**
 * The corpus is ~700 rows. Issuing that as individual D1 statements means ~700
 * network round trips inside one request, which is long enough for the request
 * to be cut off mid-seed and leave the next one waiting on a stale claim.
 * Collecting statements and sending them in chunks keeps it to a few calls.
 */
class Batcher {
  private queue: Statement[] = [];

  constructor(private readonly db: Db) {}

  async add(sql: string, params: (string | number | null)[]) {
    this.queue.push({ sql, params });
    if (this.queue.length >= 50) await this.flush();
  }

  async flush() {
    if (!this.queue.length) return;
    const items = this.queue;
    this.queue = [];
    await this.db.batch(items);
  }
}

export interface SeedResult {
  seeded: boolean;
  version: string;
  counts: Record<string, number>;
}

export async function seedCorpus(force = false): Promise<SeedResult> {
  const db = await ensureSchema();
  const current = await getMeta(db, 'corpus_version');

  if (current === CORPUS_VERSION && !force) {
    return { seeded: false, version: CORPUS_VERSION, counts: await counts(db) };
  }

  // Cold starts can put several requests through here at once. Without a claim,
  // one request deletes provisions while another is inserting topic rows that
  // reference them, which D1 correctly rejects as a foreign key violation.
  // The claim expires so a seed killed mid-flight can be retried.
  const claim = await getMeta(db, 'seed_claim');
  const held = claim ? Date.now() - Date.parse(claim) < 10 * 60 * 1000 : false;
  if (held && !force) {
    // Wait for the holder instead of seeding alongside it: two concurrent seeds
    // delete each other's parent rows mid-insert, which D1 rejects as a foreign
    // key violation. A stale claim (holder died) expires into this next step.
    for (let attempt = 0; attempt < 25; attempt += 1) {
      await new Promise((resolve) => setTimeout(resolve, 400));
      const settled = await getMeta(db, 'corpus_version');
      if (settled === CORPUS_VERSION) {
        return { seeded: false, version: settled, counts: await counts(db) };
      }
      if (!(await getMeta(db, 'seed_claim'))) break;
    }
  }
  await setMeta(db, 'seed_claim', new Date().toISOString());

  // A request that finished while we were waiting makes this a no-op.
  const nowDone = await getMeta(db, 'corpus_version');
  if (nowDone === CORPUS_VERSION && !force) {
    await db.run('DELETE FROM meta WHERE key = ?', ['seed_claim']);
    return { seeded: false, version: nowDone, counts: await counts(db) };
  }

  // No SQL transaction here: D1 refuses BEGIN/COMMIT and forces its own atomic
  // batch semantics. Deletes run children-first so foreign keys hold, and the
  // corpus version is written last, so a partial seed simply reseeds next call.
  const TABLES = [
    'topic_provisions', 'topic_cases', 'steps', 'unsure', 'helpline_topics',
    'topics', 'helplines', 'cases', 'provisions', 'acts',
  ];
  for (const table of TABLES) await db.run(`DELETE FROM ${table}`);
  const insert = new Batcher(db);

  try {
    for (const a of ACTS) {
      await insert.add(
        `INSERT INTO acts (id, short_title, long_title, number, year, jurisdiction, ministry, official_url, consolidated_as_on, source)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [a.id, a.shortTitle, a.longTitle, a.number, a.year, a.jurisdiction, a.ministry ?? null, a.officialUrl, a.consolidatedAsOn, a.source],
      );
    }

    for (const p of PROVISIONS) {
      await insert.add(
        `INSERT INTO provisions (id, act_id, section, heading, body, summary, tags, status, verified_on, source_url, in_force_from, amended_by, human_reviewed)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          p.id, p.actId, p.section, p.heading, p.body, p.summary,
          p.tags.join(','), p.status, p.verifiedOn, p.sourceUrl,
          p.inForceFrom ?? null, p.amendedBy ?? null, p.humanReviewed ? 1 : 0,
        ],
      );
    }

    for (const c of CASES) {
      await insert.add(
        `INSERT INTO cases (id, name, citation, court, year, holding, relevance, source_url, verified_on)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [c.id, c.name, c.citation, c.court, c.year, c.holding, c.relevance, c.sourceUrl, c.verifiedOn],
      );
    }

    for (const h of HELPLINES) {
      await insert.add(
        `INSERT INTO helplines (id, name_en, name_hi, name_ta, number, alt_number, what, hours, langs, source_url, verified_on, priority)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [h.id, h.name.en, h.name.hi, h.name.ta, h.number, h.altNumber ?? null, h.what, h.hours, h.langs.join(','), h.sourceUrl, h.verifiedOn, h.priority],
      );
    }

    for (const t of TOPICS) {
      await insert.add(
        `INSERT INTO topics (slug, title_en, title_hi, title_ta, summary_en, summary_hi, summary_ta, keywords, urgency)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [t.slug, t.title.en, t.title.hi, t.title.ta, t.summary.en, t.summary.hi, t.summary.ta, t.keywords.join('|'), t.urgency],
      );

      for (const pid of t.provisionIds) {
        await insert.add('INSERT INTO topic_provisions (topic_slug, provision_id, weight) VALUES (?, ?, 1)', [t.slug, pid]);
      }
      for (const cid of t.caseIds) {
        await insert.add('INSERT INTO topic_cases (topic_slug, case_id) VALUES (?, ?)', [t.slug, cid]);
      }
      for (const hid of t.helplineIds) {
        await insert.add('INSERT INTO helpline_topics (helpline_id, topic_slug) VALUES (?, ?)', [hid, t.slug]);
      }

      for (const lang of LANGS) {
        const steps = t.steps[lang];
        for (let i = 0; i < steps.length; i += 1) {
          await insert.add(
            'INSERT INTO steps (topic_slug, lang, ordinal, kind, text) VALUES (?, ?, ?, ?, ?)',
            [t.slug, lang, i + 1, stepKind(i, steps.length), steps[i]],
          );
        }
        const caveats = t.unsure[lang];
        for (let i = 0; i < caveats.length; i += 1) {
          await insert.add('INSERT INTO unsure (topic_slug, lang, ordinal, text) VALUES (?, ?, ?, ?)', [
            t.slug, lang, i + 1, caveats[i],
          ]);
        }
      }
    }

    await insert.flush();
    await setMeta(db, 'corpus_version', CORPUS_VERSION);
    await setMeta(db, 'corpus_as_on', CORPUS_AS_ON);
    await db.run('DELETE FROM meta WHERE key = ?', ['seed_claim']);
  } catch (error) {
    // Losing a race is not a failure if the winner finished the job.
    const settled = await getMeta(db, 'corpus_version');
    if (settled === CORPUS_VERSION) {
      return { seeded: false, version: settled, counts: await counts(db) };
    }
    throw error;
  }

  return { seeded: true, version: CORPUS_VERSION, counts: await counts(db) };
}

async function counts(db: Db): Promise<Record<string, number>> {
  const rows = await db.all<{ k: string; n: number }>(`
    SELECT 'provisions' AS k, COUNT(*) AS n FROM provisions
    UNION ALL SELECT 'topics', COUNT(*) FROM topics
    UNION ALL SELECT 'helplines', COUNT(*) FROM helplines
    UNION ALL SELECT 'cases', COUNT(*) FROM cases
    UNION ALL SELECT 'steps', COUNT(*) FROM steps
  `);
  return Object.fromEntries(rows.map((r) => [r.k, Number(r.n)]));
}
