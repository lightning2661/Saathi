/**
 * Trains the local topic model from the corpus and writes src/lib/local/model.json.
 *
 * No GPU, no external weights, no network: 21 playbooks, word + character
 * trigram features, multinomial naive Bayes. Runs in milliseconds and the
 * artefact stays small enough to ship inside the Worker.
 *
 *   npm run train:local
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { TOPICS } from '../src/lib/corpus/topics';
import { features, tokens } from '../src/lib/local/features';
import type { LocalModel } from '../src/lib/local/types';

const ALPHA = 0.4; // Laplace smoothing; small because each class has few docs
const OUT = 'src/lib/local/model.json';

/** Training documents per topic, repeated where the field is the strongest signal. */
function documentsFor(topic: (typeof TOPICS)[number]): string[] {
  return [
    topic.keywords.join(' '),
    topic.keywords.join(' '),
    topic.keywords.join(' '),
    topic.title.en,
    topic.title.hi,
    topic.title.ta,
    topic.summary.en,
    topic.summary.en,
    topic.summary.hi,
    topic.summary.ta,
  ];
}

/**
 * Held-out questions written by hand, not copied from corpus wording, and
 * deliberately including Hinglish and Tamil so the reported accuracy is not
 * flattering itself.
 */
const EVAL: { text: string; expected: string }[] = [
  { text: 'My landlord says he will not rent to a hijra.', expected: 'housing' },
  { text: 'The school principal asked me to leave because of my gender identity.', expected: 'school' },
  { text: 'I was fired the day after I told my manager.', expected: 'workplace' },
  { text: 'The police at the thana refused to write my complaint down.', expected: 'police' },
  { text: 'My father beat me and I am fifteen.', expected: 'violence' },
  { text: 'I have no place to sleep tonight and I am at the station.', expected: 'shelter' },
  { text: 'A man takes all my money and makes me beg.', expected: 'forced-begging' },
  { text: 'I want to end my life, there is no reason to live.', expected: 'mental-health' },
  { text: 'The hospital refused to admit me for surgery.', expected: 'healthcare' },
  { text: 'How do I apply for a transgender certificate from the district magistrate?', expected: 'identity-docs' },
  { text: 'Someone leaked my private pictures on instagram.', expected: 'online-abuse' },
  { text: 'My neighbour told the whole building that I am trans.', expected: 'outing' },
  { text: 'The bank refused to open my account after seeing my ID.', expected: 'banking' },
  { text: 'A hotel refused to give me a room at check-in.', expected: 'travel-id' },
  { text: 'I was held at the police station overnight without being told why.', expected: 'detention' },
  { text: 'We want to adopt a child but the agency said no.', expected: 'adoption' },
  { text: 'A shopkeeper told me to get out of his restaurant.', expected: 'public-place' },
  { text: 'I am hiv positive and the clinic told me to go elsewhere.', expected: 'hiv-status' },
  { text: 'My parents found out and threw me out of the house.', expected: 'thrown-out' },
  { text: 'I am 16 and living alone, I have nobody.', expected: 'minor-alone' },
  { text: 'We are two women in love and her family is threatening us.', expected: 'couple' },
  { text: 'मेरे मकान मालिक ने किराए पर नहीं लिया।', expected: 'housing' },
  { text: 'कंपनी ने मुझे नौकरी से निकाल दिया।', expected: 'workplace' },
  { text: 'மருத்துவமனை என்னை ஏற்கவில்லை.', expected: 'healthcare' },
  { text: 'என்னை ஒருவர் பிச்சை எடுக்கக் கட்டாயப்படுத்துகிறார்.', expected: 'forced-begging' },
];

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
  // classifier applies per token, so no class is advantaged by keeping more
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
    version: 'slm-1',
    trainedAt: new Date().toISOString(),
    docs,
    vocab: V,
    classes,
    metrics: { accuracy: 0, cases: 0, misses: [] },
  };

  const misses: LocalModel['metrics']['misses'] = [];
  let right = 0;
  for (const item of EVAL) {
    const got = rank(model, item.text)[0] ?? 'none';
    if (got === item.expected) right += 1;
    else misses.push({ text: item.text, expected: item.expected, got });
  }
  model.metrics = {
    accuracy: Number((right / EVAL.length).toFixed(3)),
    cases: EVAL.length,
    misses,
  };

  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, `${JSON.stringify(model)}\n`);

  console.log(`documents      ${docs}`);
  console.log(`features       ${V}`);
  console.log(`topics         ${C}`);
  console.log(`eval accuracy  ${right}/${EVAL.length} (${((100 * right) / EVAL.length).toFixed(1)}%)`);
  for (const m of misses) console.log(`  miss: ${m.expected} <- "${m.text.slice(0, 50)}" (got ${m.got})`);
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

void tokens;
train();
