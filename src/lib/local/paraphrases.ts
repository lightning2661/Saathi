import { CRISIS_PARAPHRASES, type ParaphraseBook } from './paraphrases-crisis';
import { ACCESS_PARAPHRASES } from './paraphrases-access';
import { RIGHTS_PARAPHRASES } from './paraphrases-rights';
import { MORE_PARAPHRASES } from './paraphrases-more';

/** Every training sentence, grouped by the topic key it teaches. */
export const PARAPHRASES: ParaphraseBook = {
  ...CRISIS_PARAPHRASES,
  ...ACCESS_PARAPHRASES,
  ...RIGHTS_PARAPHRASES,
  ...MORE_PARAPHRASES,
};

export function paraphraseCount(slug: string): number {
  return PARAPHRASES[slug]?.length ?? 0;
}
