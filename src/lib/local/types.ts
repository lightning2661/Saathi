/** Shape of the trained artefact. Written by scripts/train-local.ts. */
export interface LocalModel {
  version: string;
  trainedAt: string;
  /** Number of training documents. */
  docs: number;
  /** Feature vocabulary size, used for the smoothing denominator. */
  vocab: number;
  classes: Record<
    string,
    {
      /** log P(unseen feature | class); multiplied by the token count at inference. */
      bias: number;
      /** log P(feature | class) for every feature seen in this class. */
      weights: Record<string, number>;
    }
  >;
  metrics: {
    accuracy: number;
    /** Share of held-out questions whose topic is in the top three. */
    top3Accuracy?: number;
    cases: number;
    /** Held-out questions the classifier got wrong, kept for honesty. */
    misses: { text: string; expected: string; got: string }[];
  };
}
