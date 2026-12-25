import type {
  ConfidenceGateBucket,
  ConfidenceGateData,
  ConfidenceGateDecision,
  ConfidenceGateDerived,
  ConfidenceGateDot,
  ConfidenceGateDotKind,
  ConfidenceGateMetrics,
  ConfidenceGateWireCoords,
} from "./confidence-gate.types.js";

export const BUCKET_COUNT = 10;
export const DEFAULT_MIN_SCORE = 0.5;
export const DEFAULT_THRESHOLD = 0.85;
export const DEFAULT_WINDOW_SIZE = 80;
const MAX_DOTS_PER_BUCKET = 20;

export const MODEL_PIXEL_CELLS: readonly boolean[] = [
  true,
  false,
  true,
  false,
  true,
  false,
  true,
  false,
  true,
];

export const HUMAN_PIXEL_CELLS: readonly boolean[] = [
  false,
  true,
  false,
  true,
  true,
  true,
  true,
  false,
  true,
];

export const FALLBACK_WIRE_COORDS: ConfidenceGateWireCoords = {
  width: 780,
  height: 312,
  leftOutX: 222,
  leftOutY: 156,
  midInX: 258,
  midInY: 156,
  midOutX: 562,
  midOutTopY: 149,
  midOutBottomY: 163,
  autoInX: 598,
  autoInY: 118,
  humanInX: 598,
  humanInY: 194,
};

export const normalizeMin = (min?: number): number => {
  if (typeof min !== "number" || !Number.isFinite(min)) return DEFAULT_MIN_SCORE;
  return Math.max(0, Math.min(0.9, Math.round(min * 100) / 100));
};

export const clampThreshold = (value: number, min: number): number => {
  if (!Number.isFinite(value)) return DEFAULT_THRESHOLD;
  const clamped = Math.max(min, Math.min(1, value));
  return Math.round(clamped * 100) / 100;
};

export const normalizeWindow = (windowSize?: number): number => {
  if (typeof windowSize !== "number" || !Number.isFinite(windowSize)) return DEFAULT_WINDOW_SIZE;
  return Math.max(10, Math.min(400, Math.floor(windowSize)));
};

const resolveDotKind = (
  decision: ConfidenceGateDecision,
  threshold: number,
): ConfidenceGateDotKind => {
  if (decision.correct === false) return "wrong";
  return decision.score >= threshold ? "auto" : "human";
};

const bucketIndexForScore = (score: number, min: number): number => {
  const span = Math.max(0.01, 1 - min);
  const ratio = (score - min) / span;
  return Math.min(BUCKET_COUNT - 1, Math.max(0, Math.floor(ratio * BUCKET_COUNT)));
};

export const buildConfidenceBuckets = (
  decisions: readonly ConfidenceGateDecision[],
  min: number,
  threshold: number,
): readonly ConfidenceGateBucket[] => {
  const step = (1 - min) / BUCKET_COUNT;
  const grouped: ConfidenceGateDot[][] = Array.from({ length: BUCKET_COUNT }, () => []);
  for (const decision of decisions) {
    const idx = bucketIndexForScore(decision.score, min);
    const bucket = grouped[idx];
    if (bucket && bucket.length < MAX_DOTS_PER_BUCKET) {
      bucket.push({
        id: decision.id,
        score: decision.score,
        kind: resolveDotKind(decision, threshold),
      });
    }
  }
  return grouped.map((dots, index) => ({
    index,
    minScore: Math.round((min + index * step) * 100) / 100,
    maxScore: Math.round((min + (index + 1) * step) * 100) / 100,
    dots,
  }));
};

export const computeConfidenceMetrics = (
  decisions: readonly ConfidenceGateDecision[],
  threshold: number,
): ConfidenceGateMetrics => {
  let autoCount = 0;
  let autoCorrect = 0;
  let totalWrong = 0;
  let caughtWrong = 0;
  for (const item of decisions) {
    const isAuto = item.score >= threshold;
    const isWrong = item.correct === false;
    if (isWrong) totalWrong += 1;
    if (isAuto) {
      autoCount += 1;
      if (!isWrong) autoCorrect += 1;
    } else if (isWrong) {
      caughtWrong += 1;
    }
  }
  const total = decisions.length;
  const humanCount = total - autoCount;
  const autoPct = total > 0 ? Math.round((autoCount / total) * 100) : 0;
  const accuracyPct = autoCount > 0 ? Math.round((autoCorrect / autoCount) * 100) : 100;
  return { total, autoCount, humanCount, autoPct, accuracyPct, caughtWrong, totalWrong };
};

export const deriveConfidenceGate = (
  data: ConfidenceGateData | undefined,
  threshold: number,
  min: number,
  windowSize: number,
): ConfidenceGateDerived => {
  const all = data?.decisions ?? [];
  const windowed = all.length > windowSize ? all.slice(-windowSize) : all;
  const latest = data?.latest ?? windowed[windowed.length - 1];
  const latestRoute = !latest || latest.score >= threshold ? "auto" : "human";
  const span = Math.max(0.01, 1 - min);
  const thresholdPct = Math.max(0, Math.min(100, ((threshold - min) / span) * 100));
  return {
    windowed,
    buckets: buildConfidenceBuckets(windowed, min, threshold),
    metrics: computeConfidenceMetrics(windowed, threshold),
    latest,
    latestRoute,
    thresholdPct,
    thresholdText: threshold.toFixed(2),
    minTickText: min.toFixed(2),
    midTickText: ((min + 1) / 2).toFixed(2),
  };
};

export const isGateDataEmpty = (data: ConfidenceGateData | undefined): boolean =>
  !data || data.decisions.length === 0;

export const stepThresholdByKey = (
  key: string,
  current: number,
  min: number,
): number | undefined => {
  if (key === "PageUp") return clampThreshold(current + 0.05, min);
  if (key === "PageDown") return clampThreshold(current - 0.05, min);
  if (key === "Home") return min;
  if (key === "End") return 1;
  return undefined;
};
