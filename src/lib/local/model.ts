import raw from './model.json';
import type { LocalModel } from './types';

/**
 * The trained artefact, compiled into the bundle. Regenerate with
 * `npm run train:local`; the tests read metrics straight off it, so a stale or
 * broken model fails the suite rather than silently degrading answers.
 */
export const LOCAL_MODEL = raw as unknown as LocalModel;
