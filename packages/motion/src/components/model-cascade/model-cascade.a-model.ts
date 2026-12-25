import type {
  ModelCascadeBaseline,
  ModelCascadeBaselineSpec,
  ModelCascadeData,
  ModelCascadeDerived,
  ModelCascadeMetrics,
  ModelCascadeRequest,
  ModelCascadeSquare,
  ModelCascadeTier,
  ModelCascadeTierKind,
  ModelCascadeTierStat,
  ModelCascadeTone,
  ModelCascadeWireCoords,
} from "./model-cascade.types.js";

export const DEFAULT_WINDOW_SIZE = 120;

const TONE_ORDER: readonly ModelCascadeTone[] = ["blue", "purple", "pink"];

const bits = (pattern: string): readonly boolean[] => Array.from(pattern, (ch) => ch === "1");

export const MODEL_FAST_CELLS = bits("101010101");
export const MODEL_LARGE_CELLS = bits("110111011");
export const PERSON_FULL_CELLS = bits("111111111");

export const FALLBACK_WIRE_COORDS: ModelCascadeWireCoords = {
  width: 772,
  height: 454,
  leftOutX: 280,
  leftOutY: 194,
  tierBoxes: [
    { leftX: 328, topY: 0, bottomY: 112, iconCenterX: 356, headerY: 28 },
    { leftX: 328, topY: 134, bottomY: 246, iconCenterX: 356, headerY: 162 },
    { leftX: 328, topY: 268, bottomY: 380, iconCenterX: 356, headerY: 296 },
  ],
};

export const getTierPixelCells = (
  kind: ModelCascadeTierKind,
  index: number,
): readonly boolean[] => {
  if (kind === "person") return PERSON_FULL_CELLS;
  return index === 0 ? MODEL_FAST_CELLS : MODEL_LARGE_CELLS;
};

export const resolveTierTone = (tier: ModelCascadeTier, index: number): ModelCascadeTone =>
  tier.tone ?? TONE_ORDER[index % TONE_ORDER.length] ?? "blue";

export const normalizeWindow = (windowSize?: number): number => {
  if (typeof windowSize !== "number" || !Number.isFinite(windowSize)) return DEFAULT_WINDOW_SIZE;
  return Math.max(10, Math.min(400, Math.floor(windowSize)));
};

export const formatLatency = (ms: number): string => {
  if (!Number.isFinite(ms) || ms < 0) return "0 ms";
  if (ms < 10) return `${Number(ms.toFixed(1))} ms`;
  if (ms < 1000) return `${Math.round(ms)} ms`;
  if (ms < 60_000) return `${(ms / 1000).toFixed(1)} s`;
  const mins = ms / 60_000;
  return mins >= 10 || Math.abs(mins - Math.round(mins)) < 0.05
    ? `${Math.round(mins)} min`
    : `${mins.toFixed(1)} min`;
};

export const formatCurrency = (usd: number): string => {
  if (!Number.isFinite(usd) || usd < 0) return "$0.00";
  if (usd >= 100) return `$${Math.round(usd).toLocaleString("en-US")}`;
  return `$${usd.toFixed(2)}`;
};

export const computeSquareOpacity = (index: number, count: number): number => {
  if (count <= 1) return 1;
  const ratio = index / (count - 1);
  return Math.round((0.32 + ratio * 0.68) * 100) / 100;
};

const pickDefaultBaseline = (tiers: readonly ModelCascadeTier[]): ModelCascadeBaselineSpec => {
  for (let i = tiers.length - 1; i >= 0; i -= 1) {
    const tier = tiers[i];
    if (tier && tier.kind !== "person") {
      return { costPer1k: tier.costPer1k, latencyMs: tier.latencyMs };
    }
  }
  const fallback = tiers[tiers.length - 1];
  return fallback
    ? { costPer1k: fallback.costPer1k, latencyMs: fallback.latencyMs }
    : { costPer1k: 0, latencyMs: 0 };
};

export const resolveBaseline = (
  tiers: readonly ModelCascadeTier[],
  baseline?: ModelCascadeBaseline,
): ModelCascadeBaselineSpec => {
  if (baseline && typeof baseline === "object") {
    return {
      costPer1k: Number.isFinite(baseline.costPer1k) ? Math.max(0, baseline.costPer1k) : 0,
      latencyMs: Number.isFinite(baseline.latencyMs) ? Math.max(0, baseline.latencyMs) : 0,
    };
  }
  if (typeof baseline === "string") {
    const matched = tiers.find((item) => item.id === baseline);
    if (matched) return { costPer1k: matched.costPer1k, latencyMs: matched.latencyMs };
  }
  return pickDefaultBaseline(tiers);
};

const buildCumulativeArrays = (tiers: readonly ModelCascadeTier[]) => {
  const hasModelTier = tiers.some((tier) => tier.kind !== "person");
  const cumModelCost: number[] = [];
  const cumLatency: number[] = [];
  let costAcc = 0;
  let latAcc = 0;
  for (const tier of tiers) {
    // 人工复核按单次计费，模型级联与全量基线均不把人工费用混入模型千次调用单价
    if (!hasModelTier || tier.kind !== "person") costAcc += tier.costPer1k;
    latAcc += Math.max(0, tier.latencyMs);
    cumModelCost.push(costAcc);
    cumLatency.push(latAcc);
  }
  return { cumModelCost, cumLatency };
};

const latencyAtRank = (
  counts: readonly number[],
  cumLatency: readonly number[],
  rank: number,
): number => {
  let seen = 0;
  for (let i = 0; i < counts.length; i += 1) {
    seen += counts[i] ?? 0;
    if (rank < seen) return cumLatency[i] ?? 0;
  }
  return cumLatency[cumLatency.length - 1] ?? 0;
};

const computeMedianFromCounts = (
  counts: readonly number[],
  cumLatency: readonly number[],
  total: number,
): number => {
  const mid = Math.floor(total / 2);
  if (total % 2 === 1) return latencyAtRank(counts, cumLatency, mid);
  return (latencyAtRank(counts, cumLatency, mid - 1) + latencyAtRank(counts, cumLatency, mid)) / 2;
};

const emptyMetrics = (base: ModelCascadeBaselineSpec): ModelCascadeMetrics => ({
  total: 0,
  costPer1k: 0,
  baselineCostPer1k: base.costPer1k,
  medianLatencyMs: 0,
  baselineLatencyMs: base.latencyMs,
  savedPct: 0,
});

export const computeCascadeMetrics = (
  tiers: readonly ModelCascadeTier[],
  windowed: readonly ModelCascadeRequest[],
  baseline?: ModelCascadeBaseline,
): ModelCascadeMetrics => {
  const baselineSpec = resolveBaseline(tiers, baseline);
  const total = windowed.length;
  if (total === 0 || tiers.length === 0) return emptyMetrics(baselineSpec);
  const indexMap = new Map<string, number>(tiers.map((tier, idx) => [tier.id, idx]));
  const { cumModelCost, cumLatency } = buildCumulativeArrays(tiers);
  const counts = Array.from<number>({ length: tiers.length }).fill(0);
  let costSum = 0;
  for (const req of windowed) {
    const idx = indexMap.get(req.tierId) ?? 0;
    costSum += cumModelCost[idx] ?? 0;
    counts[idx] = (counts[idx] ?? 0) + 1;
  }
  const costPer1k = costSum / total;
  const savedPct =
    baselineSpec.costPer1k > 0
      ? Math.max(
          0,
          Math.round(((baselineSpec.costPer1k - costPer1k) / baselineSpec.costPer1k) * 100),
        )
      : 0;
  return {
    total,
    costPer1k,
    baselineCostPer1k: baselineSpec.costPer1k,
    medianLatencyMs: computeMedianFromCounts(counts, cumLatency, total),
    baselineLatencyMs: baselineSpec.latencyMs,
    savedPct,
  };
};

const buildTierStats = (
  tiers: readonly ModelCascadeTier[],
  windowed: readonly ModelCascadeRequest[],
  settledIndex: number,
  latestId?: string,
): readonly ModelCascadeTierStat[] => {
  const total = windowed.length;
  const grouped = new Map<string, ModelCascadeRequest[]>();
  for (const tier of tiers) grouped.set(tier.id, []);
  for (const req of windowed) {
    const bucket = grouped.get(req.tierId) ?? grouped.get(tiers[0]?.id ?? "");
    if (bucket) bucket.push(req);
  }
  return tiers.map((tier, index) => {
    const list = grouped.get(tier.id) ?? [];
    const count = list.length;
    const squares: ModelCascadeSquare[] = list.map((req, idx) => ({
      id: req.id,
      opacity: computeSquareOpacity(idx, count),
      isLatest: req.id === latestId,
    }));
    return {
      tier,
      index,
      kind: tier.kind ?? "model",
      tone: resolveTierTone(tier, index),
      count,
      sharePct: total > 0 ? Math.round((count / total) * 100) : 0,
      squares,
      active: index === settledIndex,
      traversed: index <= settledIndex,
    };
  });
};

const findSettledIndex = (
  tiers: readonly ModelCascadeTier[],
  latest?: ModelCascadeRequest,
): number => {
  if (!latest) return 0;
  const idx = tiers.findIndex((tier) => tier.id === latest.tierId);
  return idx >= 0 ? idx : 0;
};

export const deriveModelCascade = (
  data: ModelCascadeData | undefined,
  baseline: ModelCascadeBaseline | undefined,
  windowSize: number,
): ModelCascadeDerived => {
  const tiers = data?.tiers ?? [];
  const all = data?.requests ?? [];
  const windowed = all.length > windowSize ? all.slice(-windowSize) : all;
  const latest = data?.latest ?? windowed[windowed.length - 1];
  const settledIndex = findSettledIndex(tiers, latest);
  const tierStats = buildTierStats(tiers, windowed, settledIndex, latest?.id);
  const metrics = computeCascadeMetrics(tiers, windowed, baseline);
  return {
    windowed,
    tierStats,
    metrics,
    latest,
    settledTier: tierStats[settledIndex],
    settledIndex,
  };
};

export const isCascadeDataEmpty = (data: ModelCascadeData | undefined): boolean =>
  !data || data.tiers.length === 0 || data.requests.length === 0;
