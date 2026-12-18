import type {
  RouterFallback,
  RouterModel,
  RouterPolicy,
  RouterStrategy,
} from "./model-router.types.js";

const DEFAULT_ROUTE_COLORS = ["#f04438", "#e8b000", "#5fc88a", "#0190fe", "#8b5cf6", "#ec4899"];

export function resolveModelColor(model: RouterModel, index: number): string {
  return model.color ?? DEFAULT_ROUTE_COLORS[index % DEFAULT_ROUTE_COLORS.length] ?? "#0190fe";
}

function readShareValue(rawMap: Record<string, number> | undefined, modelId: string): number {
  if (!rawMap || !Object.hasOwn(rawMap, modelId)) return 0;
  return Math.max(0, rawMap[modelId] ?? 0);
}

export function normalizeStrategyShares(
  models: readonly RouterModel[],
  strategy: RouterStrategy | undefined,
): Record<string, number> {
  const result: Record<string, number> = {};
  if (models.length === 0) return result;

  const rawMap = strategy?.shares;
  let total = 0;
  for (const model of models) total += readShareValue(rawMap, model.id);

  if (total <= 0) {
    const equal = 100 / models.length;
    for (const model of models) result[model.id] = equal;
    return result;
  }

  for (const model of models) {
    result[model.id] = (readShareValue(rawMap, model.id) / total) * 100;
  }
  return result;
}

export function roundDisplayShares(
  models: readonly RouterModel[],
  exactShares: Record<string, number>,
): Record<string, number> {
  const result: Record<string, number> = {};
  if (models.length === 0) return result;
  let sum = 0;
  const remainders: { id: string; rem: number }[] = [];

  for (const model of models) {
    const exact = exactShares[model.id] ?? 0;
    const floored = Math.floor(exact);
    result[model.id] = floored;
    sum += floored;
    remainders.push({ id: model.id, rem: exact - floored });
  }

  remainders.sort((a, b) => b.rem - a.rem);
  let diff = 100 - sum;
  for (let i = 0; i < remainders.length && diff > 0; i += 1) {
    const entry = remainders[i];
    if (!entry) break;
    result[entry.id] = (result[entry.id] ?? 0) + 1;
    diff -= 1;
  }
  return result;
}

export function computeBlendedCost(
  models: readonly RouterModel[],
  exactShares: Record<string, number>,
): number {
  let sum = 0;
  for (const model of models) {
    sum += ((exactShares[model.id] ?? 0) / 100) * model.cost;
  }
  return sum;
}

export function computeCostDeltaPercent(draftCost: number, liveCost: number): number | null {
  if (liveCost <= 0) return null;
  const pct = Math.round(((draftCost - liveCost) / liveCost) * 100);
  return pct === 0 ? null : pct;
}

export function sanitizeFallback(
  fallback: RouterFallback,
  models: readonly RouterModel[],
): RouterFallback {
  if (models.length === 0) return { enabled: false, from: "", to: "" };
  const firstId = models[0]!.id;
  const secondId = models[1]?.id ?? firstId;
  const validIds = new Set(models.map((m) => m.id));
  const from = validIds.has(fallback.from) ? fallback.from : firstId;
  let to = validIds.has(fallback.to) ? fallback.to : secondId;
  if (models.length > 1 && to === from) {
    to = models.find((m) => m.id !== from)?.id ?? secondId;
  }
  return { enabled: fallback.enabled, from, to };
}

export function sanitizePolicy(
  policy: RouterPolicy,
  models: readonly RouterModel[],
  strategies: readonly RouterStrategy[],
): RouterPolicy {
  const validStrategy = strategies.some((s) => s.id === policy.strategy)
    ? policy.strategy
    : (strategies[0]?.id ?? "");
  return {
    strategy: validStrategy,
    fallback: sanitizeFallback(policy.fallback, models),
  };
}

export function isPolicyEqual(a: RouterPolicy, b: RouterPolicy): boolean {
  return (
    a.strategy === b.strategy &&
    a.fallback.enabled === b.fallback.enabled &&
    a.fallback.from === b.fallback.from &&
    a.fallback.to === b.fallback.to
  );
}

export function formatTokenPrice(cost: number, currencySymbol: string): string {
  return `${currencySymbol}${cost.toFixed(4)}`;
}

export function buildRoutePath(
  startX: number,
  midY: number,
  splitX: number,
  endX: number,
  targetY: number,
): string {
  const bend = Math.max(28, Math.round((endX - splitX) * 0.35));
  const joinX = Math.min(endX, splitX + bend);
  const span = joinX - splitX;
  const c1x = Number((splitX + span * 0.55).toFixed(1));
  const c2x = Number((joinX - span * 0.55).toFixed(1));
  return `M${startX} ${midY}H${splitX}C${c1x} ${midY} ${c2x} ${targetY} ${joinX} ${targetY}H${endX}`;
}
