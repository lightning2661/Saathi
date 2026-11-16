import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, confident } from '../src/lib/local/classifier';
import { LOCAL_MODEL } from '../src/lib/local/model';
import { retrieveTopics } from '../src/lib/retrieval';
import { TOPICS } from '../src/lib/corpus/topics';

test('the artefact covers every topic and records its provenance', () => {
  assert.equal(LOCAL_MODEL.version, 'slm-1');
  assert.equal(Object.keys(LOCAL_MODEL.classes).length, TOPICS.length);
  assert.ok(LOCAL_MODEL.docs >= TOPICS.length * 5, `only ${LOCAL_MODEL.docs} training documents`);
  assert.ok(LOCAL_MODEL.vocab > 200);
  assert.match(LOCAL_MODEL.trainedAt, /^\d{4}-\d{2}-\d{2}T/);
});

test('the model publishes its own held-out score, including its misses', () => {
  const { accuracy, cases, misses } = LOCAL_MODEL.metrics;
  assert.ok(cases >= 20, 'eval set too small to claim anything');
  assert.ok(accuracy >= 0.75, `accuracy fell to ${accuracy}`);
  assert.ok(misses.length > 0, 'a perfect score on this corpus would be suspicious');
  assert.ok(misses.length < cases);
});

test('classifier ranks the obvious situation first', () => {
  const cases: [string, string][] = [
    ['The bank refused to open my account.', 'banking'],
    ['Someone leaked my private pictures online.', 'online-abuse'],
    ['My landlord will not rent me a room.', 'housing'],
    ['I was fired after my manager found out.', 'workplace'],
  ];
  for (const [text, expected] of cases) {
    const top = classify(LOCAL_MODEL, text, 1)[0];
    assert.equal(top?.slug, expected, `"${text}" resolved to ${top?.slug}`);
    assert.ok(confident(classify(LOCAL_MODEL, text)), `low confidence for "${text}"`);
  }
});

test('inference is deterministic and normalised', () => {
  const a = classify(LOCAL_MODEL, 'My employer fired me.');
  const b = classify(LOCAL_MODEL, 'My employer fired me.');
  assert.deepEqual(a, b);

  const all = classify(LOCAL_MODEL, 'My employer fired me.', 50);
  const sum = all.reduce((s, r) => s + r.prob, 0);
  assert.ok(Math.abs(sum - 1) < 0.001, `probabilities sum to ${sum}`);
  assert.ok(all.every((r) => r.prob >= 0 && r.prob <= 1));
});

test('empty input returns nothing rather than a guess', () => {
  assert.deepEqual(classify(LOCAL_MODEL, '   '), []);
  assert.equal(confident([]), false);
});

test('learned scores reach retrieval and survive alongside keywords', () => {
  const hits = retrieveTopics('A hotel would not give me a room when I checked in.', TOPICS, 3);
  assert.ok(hits.length > 0);
  assert.ok(
    hits.some((h) => h.topic.slug === 'travel-id'),
    `retrieved ${hits.map((h) => h.topic.slug).join(', ')}`,
  );
  assert.ok(
    hits.some((h) => h.matched.some((m) => m.startsWith('model:'))),
    'retrieval ignored the trained model',
  );
});
