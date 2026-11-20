import test from 'node:test';
import assert from 'node:assert/strict';
import { classify, confident } from '../src/lib/local/classifier';
import { LOCAL_MODEL } from '../src/lib/local/model';
import { retrieveTopics } from '../src/lib/retrieval';
import { TOPICS } from '../src/lib/corpus/topics';
import { PARAPHRASES } from '../src/lib/local/paraphrases';
import { EVAL_CASES } from '../src/lib/local/eval-cases';

test('the artefact covers every topic and records its provenance', () => {
  assert.equal(LOCAL_MODEL.version, 'slm-2');
  assert.equal(Object.keys(LOCAL_MODEL.classes).length, TOPICS.length);
  assert.ok(LOCAL_MODEL.docs >= TOPICS.length * 100, `only ${LOCAL_MODEL.docs} training documents`);
  assert.ok(LOCAL_MODEL.vocab > 2000, `vocabulary is only ${LOCAL_MODEL.vocab} features`);
  assert.match(LOCAL_MODEL.trainedAt, /^\d{4}-\d{2}-\d{2}T/);
});

test('every topic has a substantial paraphrase set and no orphan keys', () => {
  const slugs = new Set(TOPICS.map((t) => t.slug));
  for (const slug of Object.keys(PARAPHRASES)) {
    assert.ok(slugs.has(slug), `paraphrases for unknown topic ${slug}`);
  }
  for (const topic of TOPICS) {
    const count = PARAPHRASES[topic.slug]?.length ?? 0;
    assert.ok(count >= 20, `${topic.slug} has only ${count} paraphrases`);
  }
});

test('the model publishes its own held-out score, including its misses', () => {
  const { accuracy, top3Accuracy, cases, misses } = LOCAL_MODEL.metrics;
  assert.ok(cases >= 100, 'eval set too small to claim anything');
  assert.ok(accuracy >= 0.85, `top-1 accuracy fell to ${accuracy}`);
  assert.ok((top3Accuracy ?? 0) >= 0.95, `top-3 accuracy fell to ${top3Accuracy}`);
  assert.ok(misses.length > 0, 'a perfect score on this corpus would be suspicious');
  assert.ok(misses.length < cases);
});

test('held-out sentences route to the right situation', () => {
  let top1 = 0;
  let top3 = 0;
  const misses: string[] = [];
  for (const c of EVAL_CASES) {
    const slugs = retrieveTopics(c.text, TOPICS, 3).map((h) => h.topic.slug);
    if (slugs[0] === c.expected) top1 += 1;
    else misses.push(`${c.expected} <- "${c.text}" (got ${slugs.join('|') || 'nothing'})`);
    if (slugs.includes(c.expected)) top3 += 1;
  }
  assert.ok(top1 / EVAL_CASES.length >= 0.85, `top-1 fell to ${top1}/${EVAL_CASES.length}\n${misses.join('\n')}`);
  assert.ok(top3 / EVAL_CASES.length >= 0.95, `top-3 fell to ${top3}/${EVAL_CASES.length}`);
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

test('inflected and misspelled wording still reaches the topic', () => {
  const cases: [string, string][] = [
    ['I was attacked outside my house.', 'violence'],
    ['My landlords are refusing to rent to me.', 'housing'],
    ['They threatened me at the thana and refused my fir.', 'police'],
    ['My boss sacked me after I came out.', 'workplace'],
    ['The hospital denied treatment to my friend.', 'healthcare'],
    ['My classmates are bullying me at school.', 'school'],
  ];
  for (const [text, expected] of cases) {
    const slugs = retrieveTopics(text, TOPICS, 3).map((h) => h.topic.slug);
    assert.ok(slugs.includes(expected), `"${text}" retrieved ${slugs.join(', ')}`);
  }
});

test('a sentence about nothing stays unanswered', () => {
  for (const text of ['how do i cook biryani', 'what is the capital of france', 'my phone battery is dead', 'i feel tired today']) {
    const hits = retrieveTopics(text, TOPICS, 3);
    assert.deepEqual(hits.map((h) => h.topic.slug), [], `"${text}" was routed to ${hits.map((h) => h.topic.slug).join(', ')}`);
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
