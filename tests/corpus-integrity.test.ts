import test from 'node:test';
import assert from 'node:assert/strict';
import { TOPICS } from '../src/lib/corpus/topics';
import { PROVISIONS } from '../src/lib/corpus/provisions';
import { CASES } from '../src/lib/corpus/cases';
import { HELPLINES } from '../src/lib/corpus/helplines';
import { ACTS } from '../src/lib/corpus/acts';

/**
 * The local SQLite file does not enforce foreign keys the way D1 does, so a
 * dangling id only surfaced on the deployed Worker. These checks make the same
 * failure visible before a deploy.
 */
const provisionIds = new Set(PROVISIONS.map((p) => p.id));
const caseIds = new Set(CASES.map((c) => c.id));
const helplineIds = new Set(HELPLINES.map((h) => h.id));
const actIds = new Set(ACTS.map((a) => a.id));

test('every provision belongs to an existing act', () => {
  const orphan = PROVISIONS.filter((p) => !actIds.has(p.actId));
  assert.deepEqual(orphan.map((p) => p.id), []);
});

test('every topic reference resolves', () => {
  for (const topic of TOPICS) {
    const badProvisions = topic.provisionIds.filter((id) => !provisionIds.has(id));
    const badCases = topic.caseIds.filter((id) => !caseIds.has(id));
    const badHelplines = topic.helplineIds.filter((id) => !helplineIds.has(id));
    assert.deepEqual(badProvisions, [], `${topic.slug} points at missing provisions`);
    assert.deepEqual(badCases, [], `${topic.slug} points at missing cases`);
    assert.deepEqual(badHelplines, [], `${topic.slug} points at missing helplines`);
  }
});

test('no duplicate primary keys', () => {
  const dup = (ids: string[]) => ids.filter((id, i) => ids.indexOf(id) !== i);
  assert.deepEqual(dup(PROVISIONS.map((p) => p.id)), []);
  assert.deepEqual(dup(TOPICS.map((t) => t.slug)), []);
  assert.deepEqual(dup(HELPLINES.map((h) => h.id)), []);
  assert.deepEqual(dup(ACTS.map((a) => a.id)), []);
});
