/**
 * Measures what a user actually gets: retrieveTopics(), which is the trained
 * classifier plus the curated keyword lists, not the classifier alone.
 *
 *   npx tsx scripts/eval-retrieval.ts
 */
import { retrieveTopics } from '../src/lib/retrieval';
import { TOPICS } from '../src/lib/corpus/topics';
import { EVAL_CASES } from '../src/lib/local/eval-cases';
import { PARAPHRASES } from '../src/lib/local/paraphrases';

function score(cases: { text: string; expected: string }[]) {
  let top1 = 0;
  let top3 = 0;
  let empty = 0;
  const misses: string[] = [];
  for (const c of cases) {
    const hits = retrieveTopics(c.text, TOPICS, 3);
    if (hits.length === 0) empty += 1;
    const slugs = hits.map((h) => h.topic.slug);
    if (slugs[0] === c.expected) top1 += 1;
    else misses.push(`${c.expected} <- "${c.text}" got ${slugs.join('|') || 'nothing'}`);
    if (slugs.slice(0, 3).includes(c.expected)) top3 += 1;
  }
  return { top1, top3, empty, misses, n: cases.length };
}

const heldOut = score(EVAL_CASES);
const seen: { text: string; expected: string }[] = [];
for (const [expected, list] of Object.entries(PARAPHRASES)) {
  for (const text of list) seen.push({ text, expected });
}
const trained = score(seen);

const pct = (n: number, d: number) => `${((100 * n) / d).toFixed(1)}%`;
console.log(`held-out   top-1 ${heldOut.top1}/${heldOut.n} (${pct(heldOut.top1, heldOut.n)})  top-3 ${heldOut.top3}/${heldOut.n} (${pct(heldOut.top3, heldOut.n)})  no-topic ${heldOut.empty}`);
console.log(`paraphrase top-1 ${trained.top1}/${trained.n} (${pct(trained.top1, trained.n)})  top-3 ${trained.top3}/${trained.n}  no-topic ${trained.empty}`);
console.log('--- held-out misses');
for (const m of heldOut.misses) console.log(`  ${m}`);
