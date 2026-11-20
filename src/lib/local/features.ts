/**
 * Shared by the trainer and the runtime, so a feature can never mean two
 * different things in training and inference.
 *
 * Three things happen here, all deterministic and all local:
 *
 *   1. Normalisation: case, punctuation, and a short slang/typo map.
 *   2. Light stemming, so "attacked", "attacking" and "attacks" all reach the
 *      same feature as the corpus word "attack". This is what lets a sentence
 *      that was never written down still be understood.
 *   3. Word bigrams, because a single word is often ambiguous: "station" means
 *      a railway platform in one topic and a police station in another, and
 *      "police station" resolves it.
 *
 * The stopword list matters more than it looks. A playbook that happens to say
 * "was" or "after" would otherwise treat those as evidence for its topic.
 */
const STOP = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'of', 'in', 'on', 'at', 'to', 'for', 'with',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'i', 'me', 'my', 'we', 'our',
  'you', 'your', 'he', 'she', 'they', 'them', 'it', 'its', 'this', 'that', 'these', 'those',
  'do', 'does', 'did', 'can', 'could', 'will', 'would', 'shall', 'should', 'may', 'might',
  'must', 'have', 'has', 'had', 'not', 'no', 'so', 'as', 'by', 'from', 'about', 'because',
  'what', 'how', 'when', 'who', 'why', 'there', 'here', 'just', 'very', 'please', 'help',
  'want', 'need', 'after', 'before', 'out', 'up', 'down', 'then', 'than', 'also', 'too',
  'get', 'got', 'into', 'over', 'under', 'again', 'more', 'most', 'some', 'any', 'all',
  'only', 'own', 'same', 'such', 'other', 'each', 'few', 'both', 'while', 'during', 'until',
  'against', 'between', 'through', 'myself', 'yourself', 'their', 's', 't',
  // Generic verbs and time words. Kept out so two ordinary words cannot add up
  // to a confident topic match on a sentence that is about nothing.
  'feel', 'feeling', 'felt', 'today', 'tomorrow', 'yesterday', 'now', 'dead', 'thing', 'things',
]);

/**
 * Colloquial spellings and chat shorthand. Values are single tokens: the token
 * filter runs before this map, so a value is never re-split.
 */
const SLANG: Record<string, string> = {
  u: 'you', ur: 'your', pls: 'please', plz: 'please', plss: 'please', plzz: 'please',
  plese: 'please', hw: 'how', wat: 'what', wht: 'what', wy: 'why', bc: 'because',
  cant: 'cannot', dont: 'not', doesnt: 'not', didnt: 'not', isnt: 'not', wont: 'not',
  aint: 'not', im: 'i', ive: 'have', idk: 'not', wtf: 'not', bruh: 'not', bro: 'not',
  attak: 'attack', atack: 'attack', atacked: 'attacked', attaced: 'attacked',
  harased: 'harassed', harrassed: 'harassed', harrased: 'harassed',
  thretened: 'threatened', threatned: 'threatened', treatened: 'threatened',
  polyci: 'police', policee: 'police', hospitel: 'hospital', hostal: 'hostel',
  langlord: 'landlord', landord: 'landlord', aadhar: 'aadhaar', adhar: 'aadhaar',
  naakri: 'naukri', nokri: 'naukri', scool: 'school', collage: 'college',
  bakwas: 'nonsense', paisa: 'money', paisaa: 'money', paise: 'money',
};

/**
 * Deliberately conservative: strip an English inflection and stop. Over-stemming
 * merges words that mean different things, and a wrong merge is worse than a
 * missed one because the corpus carries the real synonyms as keywords.
 */
export function stem(word: string): string {
  if (!/^[a-z]+$/.test(word) || word.length < 4) return word;
  let w = word;

  if (w.length > 4 && w.endsWith('ies')) w = `${w.slice(0, -3)}y`;
  else if (w.length > 4 && w.endsWith('ied')) w = `${w.slice(0, -3)}y`;
  else if (w.length > 5 && w.endsWith('ing')) w = w.slice(0, -3);
  else if (w.length > 4 && w.endsWith('ed')) w = w.slice(0, -2);
  else if (w.length > 3 && w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('us')) w = w.slice(0, -1);

  // stopped → stopp → stop, begged → begg → beg
  if (w.length > 3 && w[w.length - 1] === w[w.length - 2] && !/[aeiou]/.test(w[w.length - 1])) {
    w = w.slice(0, -1);
  }
  return w;
}

export function normalise(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokens(text: string): string[] {
  return normalise(text)
    .split(' ')
    .map((t) => SLANG[t] ?? t)
    .filter((t) => t.length > 1 && t !== 'not' && !STOP.has(t));
}

/** Stemmed tokens, in order, without duplicate-adjacent noise. */
export function stems(text: string): string[] {
  return tokens(text).map(stem);
}

export function features(text: string): string[] {
  const s = stems(text);
  const out: string[] = [];
  for (let i = 0; i < s.length; i += 1) {
    out.push(`w:${s[i]}`);
    if (i + 1 < s.length) out.push(`b:${s[i]} ${s[i + 1]}`);
  }
  return out;
}
