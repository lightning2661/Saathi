/**
 * Shared by the trainer and the runtime, so a feature can never mean two
 * different things in training and inference.
 *
 * Word unigrams only, with function words removed. Character n-grams were tried
 * and removed: each one adds its own weight, so a single incidental word
 * ("found") contributed four features and outvoted the decisive one ("fired").
 * Colloquial spelling is already covered by the curated keyword lists.
 *
 * The stopword list matters more than it looks. A playbook that happens to say
 * "was" or "after" would otherwise treat those as evidence for its topic.
 */
const STOP = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'of', 'in', 'on', 'at', 'to', 'for', 'with',
  'is', 'am', 'are', 'was', 'were', 'be', 'been', 'being', 'i', 'me', 'my', 'we', 'our',
  'you', 'your', 'he', 'she', 'they', 'them', 'it', 'this', 'that', 'these', 'those',
  'do', 'does', 'did', 'can', 'could', 'will', 'would', 'have', 'has', 'had', 'not',
  'no', 'so', 'as', 'by', 'from', 'about', 'because', 'what', 'how', 'when', 'who',
  'why', 'there', 'here', 'just', 'very', 'please', 'help', 'want', 'need', 'after',
  'before', 'out', 'up', 'down', 'then', 'than', 'also', 'too', 'get', 'got',
]);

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
    .filter((t) => t.length > 1 && !STOP.has(t));
}

export function features(text: string): string[] {
  return tokens(text).map((t) => `w:${t}`);
}
