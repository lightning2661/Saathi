/**
 * Trains the local topic model from the corpus and writes src/lib/local/model.json.
 *
 * No GPU, no external weights, no network: 21 playbooks, stemmed word features,
 * word bigrams, multinomial naive Bayes. Runs in a couple of seconds and the
 * artefact stays small enough to ship inside the Worker.
 *
 *   npm run train:local
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { TOPICS } from '../src/lib/corpus/topics';
import { EXTRA_KEYWORDS } from '../src/lib/corpus/keywords-extra';
import { PARAPHRASES } from '../src/lib/local/paraphrases';
import { EVAL_CASES } from '../src/lib/local/eval-cases';
import { features } from '../src/lib/local/features';
import type { LocalModel } from '../src/lib/local/types';

const ALPHA = 0.4; // Laplace smoothing; small because each class has few documents
const OUT = 'src/lib/local/model.json';

/**
 * Training documents per topic. The keyword list is repeated because it is the
 * editorially curated signal; the paraphrases carry the volume and the casual
 * register; the title and summary tie the class back to the playbook text.
 */
function documentsFor(topic: (typeof TOPICS)[number]): string[] {
  return [
    topic.keywords.join(' '),
    topic.keywords.join(' '),
    topic.keywords.join(' '),
    ...topic.keywords,
    ...topic.keywords,
    ...(EXTRA_KEYWORDS[topic.slug] ?? []),
    ...(EXTRA_KEYWORDS[topic.slug] ?? []),
    ...(PARAPHRASES[topic.slug] ?? []),
    topic.title.en,
    topic.title.hi,
    topic.title.ta,
    topic.summary.en,
    topic.summary.en,
    topic.summary.hi,
    topic.summary.ta,
  ];
}

function train() {
  const slugs = TOPICS.map((t) => t.slug);
  const counts = new Map<string, Map<string, number>>();
  const totals = new Map<string, number>();
  const vocab = new Set<string>();
  let docs = 0;

  for (const topic of TOPICS) {
    const row = new Map<string, number>();
    let total = 0;
    for (const doc of documentsFor(topic)) {
      docs += 1;
      for (const f of features(doc)) {
        row.set(f, (row.get(f) ?? 0) + 1);
        total += 1;
        vocab.add(f);
      }
    }
    counts.set(topic.slug, row);
    totals.set(topic.slug, total);
  }

  const V = vocab.size;
  const C = slugs.length;

  // Every class has the same number of documents, so a shared denominator is
  // the fair comparison. A per-class total lets a longer playbook pay a lower
  // per-token penalty and win questions it has no evidence for.
  const avgTotal = [...totals.values()].reduce((a, b) => a + b, 0) / C;
  const denom = avgTotal + ALPHA * V;
  const logProb = (c: number) => Math.log((c + ALPHA) / denom);

  // True multinomial naive Bayes: every feature seen in a class keeps its
  // log P(feature | class). Features unseen in a class fall to `bias`, which the
  // classifier applies per feature, so no class is advantaged by keeping more
  // entries in its table.
  const classes: LocalModel['classes'] = {};
  for (const slug of slugs) {
    const own = counts.get(slug)!;
    const weights: Record<string, number> = {};
    for (const [f, c] of own) weights[f] = Number(logProb(c).toFixed(4));
    classes[slug] = {
      bias: Number(logProb(0).toFixed(4)),
      weights,
    };
  }

  const model: LocalModel = {
    version: 'slm-2',
    trainedAt: new Date().toISOString(),
    docs,
    vocab: V,
    classes,
    metrics: { accuracy: 0, top3Accuracy: 0, cases: 0, misses: [] },
  };

  const misses: LocalModel['metrics']['misses'] = [];
  let right = 0;
  let rightTop3 = 0;
  for (const item of EVAL_CASES) {
    const ranked = rank(model, item.text);
    if (ranked[0] === item.expected) right += 1;
    else misses.push({ text: item.text, expected: item.expected, got: ranked[0] ?? 'none' });
    if (ranked.slice(0, 3).includes(item.expected)) rightTop3 += 1;
  }
  model.metrics = {
    accuracy: Number((right / EVAL_CASES.length).toFixed(3)),
    top3Accuracy: Number((rightTop3 / EVAL_CASES.length).toFixed(3)),
    cases: EVAL_CASES.length,
    misses,
  };

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(model)}\n`);

  const pct = (n: number) => `${((100 * n) / EVAL_CASES.length).toFixed(1)}%`;
  console.log(`documents      ${docs}`);
  console.log(`features       ${V}`);
  console.log(`topics         ${C}`);
  console.log(`eval top-1     ${right}/${EVAL_CASES.length} (${pct(right)})`);
  console.log(`eval top-3     ${rightTop3}/${EVAL_CASES.length} (${pct(rightTop3)})`);
  for (const m of misses) console.log(`  miss: ${m.expected} <- "${m.text.slice(0, 60)}" (got ${m.got})`);
  console.log(`written        ${OUT}`);
}

/** Mirrors classify() so the reported score is the score the app will get. */
function rank(model: LocalModel, text: string): string[] {
  const feats = features(text);
  return Object.entries(model.classes)
    .map(([slug, cls]) => {
      let s = 0;
      for (const f of feats) {
        const w = cls.weights[f];
        s += w === undefined ? cls.bias : w;
      }
      return { slug, s };
    })
    .sort((a, b) => b.s - a.s)
    .map((r) => r.slug);
}

train();
