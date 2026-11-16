import { features } from './features';
import type { LocalModel } from './types';

export interface TopicScore {
  slug: string;
  prob: number;
}

/**
 * Multinomial naive Bayes. Each class scores every token in the question,
 * whether or not that token was seen in the class: unseen tokens contribute the
 * per-token bias instead of being ignored. Ignoring them is what previously let
 * a class that happened to retain more weak features win unrelated sentences.
 *
 * Additive in log space, so the whole thing is a few hundred additions and runs
 * inside the Worker with no network, no key and no model server.
 */
export function classify(model: LocalModel, text: string, limit = 3): TopicScore[] {
  const feats = features(text);
  if (feats.length === 0) return [];

  const scores: { slug: string; log: number }[] = [];
  for (const [slug, cls] of Object.entries(model.classes)) {
    let log = 0;
    for (const f of feats) {
      const w = cls.weights[f];
      log += w === undefined ? cls.bias : w;
    }
    scores.push({ slug, log });
  }

  // Shift by the max before exponentiating, then normalise, so the numbers are
  // comparable probabilities without overflowing on a long question.
  const max = Math.max(...scores.map((s) => s.log));
  const exps = scores.map((s) => ({ slug: s.slug, e: Math.exp(s.log - max) }));
  const sum = exps.reduce((a, b) => a + b.e, 0) || 1;

  return exps
    .map((s) => ({ slug: s.slug, prob: s.e / sum }))
    .sort((a, b) => b.prob - a.prob)
    .slice(0, limit);
}

/** True when the model is confident enough to override lexical silence. */
export function confident(scores: TopicScore[], floor = 0.12): boolean {
  return (scores[0]?.prob ?? 0) >= floor;
}
