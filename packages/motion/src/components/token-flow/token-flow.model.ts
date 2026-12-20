import type {
  TokenFlowUnit,
  TokenLink,
  TokenModel,
  TokenOutcome,
  TokenSource,
} from "./token-flow.types.js";

const SOURCE_COLOR: Record<string, string> = {
  system: "var(--ui-context-file)",
  user: "var(--ui-context-user)",
  agent: "var(--ui-trail-strong)",
  tool: "var(--ui-context-tool)",
  file: "var(--ui-context-tools)",
  memory: "var(--ui-trail)",
};

const OUTCOME_COLOR: Record<string, string> = {
  delivered: "var(--ui-kept)",
  retried: "var(--ui-conflict)",
  wasted: "var(--ui-destructive)",
};

export function sourceColor(s: TokenSource): string {
  return s.color ?? SOURCE_COLOR[s.kind ?? "agent"] ?? "var(--ui-trail-strong)";
}

export function outcomeColor(o: TokenOutcome): string {
  return o.color ?? OUTCOME_COLOR[o.tone ?? "delivered"] ?? "var(--ui-kept)";
}

export function formatFlowTokens(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(n >= 100_000 ? 0 : 1)}K`;
  return String(Math.round(n));
}

export function formatFlowCost(n: number): string {
  return `$${n.toFixed(2)}`;
}

export interface OutcomeSlice {
  color: string;
  pct: number;
}

export interface NodeSummary {
  id: string;
  label: string;
  tokens: number;
  cost: number;
  share: number;
  color: string;
  kind?: string;
  tone?: string;
  price?: number;
  slices?: OutcomeSlice[];
}

function addAmount(map: Map<string, number>, key: string, delta: number) {
  map.set(key, (map.get(key) ?? 0) + delta);
}

function tallyLinkAmounts(
  sources: readonly TokenSource[],
  outcomes: readonly TokenOutcome[],
  links: readonly TokenLink[],
) {
  const srcIds = new Set(sources.map((s) => s.id));
  const outIds = new Set(outcomes.map((o) => o.id));
  const tokMap = new Map<string, number>();
  const costMap = new Map<string, number>();

  for (const link of links) {
    const cost = link.cost ?? 0;
    if (srcIds.has(link.from)) {
      addAmount(tokMap, link.from, link.tokens);
      addAmount(costMap, link.from, cost);
      addAmount(tokMap, link.to, link.tokens);
      addAmount(costMap, link.to, cost);
    } else if (outIds.has(link.to)) {
      addAmount(tokMap, link.to, link.tokens);
      addAmount(costMap, link.to, cost);
    }
  }
  return { outIds, tokMap, costMap };
}

function buildModelSlices(
  modelId: string,
  links: readonly TokenLink[],
  outIds: Set<string>,
  outcomeColorMap: Map<string, string>,
): OutcomeSlice[] | undefined {
  const outgoing = links.filter((l) => l.from === modelId && outIds.has(l.to));
  if (outgoing.length === 0) return undefined;
  const outSum = Math.max(
    1,
    outgoing.reduce((sum, l) => sum + l.tokens, 0),
  );
  return outgoing.map((l) => ({
    color: outcomeColorMap.get(l.to) ?? "var(--ui-kept)",
    pct: Math.max(4, Math.round((l.tokens / outSum) * 100)),
  }));
}

export function aggregateFlowData(
  sources: readonly TokenSource[],
  models: readonly TokenModel[],
  outcomes: readonly TokenOutcome[],
  links: readonly TokenLink[],
) {
  const { outIds, tokMap, costMap } = tallyLinkAmounts(sources, outcomes, links);
  const totalTokens = Math.max(
    1,
    sources.reduce((sum, s) => sum + (tokMap.get(s.id) ?? 0), 0),
  );
  const totalCost = sources.reduce((sum, s) => sum + (costMap.get(s.id) ?? 0), 0);
  const outcomeColorMap = new Map(outcomes.map((o) => [o.id, outcomeColor(o)]));
  const toNode = (
    id: string,
    label: string,
    color: string,
    extra?: Partial<Pick<NodeSummary, "kind" | "tone" | "price" | "slices">>,
  ): NodeSummary => ({
    id,
    label,
    tokens: tokMap.get(id) ?? 0,
    cost: costMap.get(id) ?? 0,
    share: Math.round(((tokMap.get(id) ?? 0) / totalTokens) * 100),
    color,
    ...extra,
  });

  return {
    totalTokens,
    totalCost,
    sourceNodes: sources.map((s) => toNode(s.id, s.label, sourceColor(s), { kind: s.kind })),
    modelNodes: models.map((m) =>
      toNode(m.id, m.label, m.color ?? "var(--ui-trail-strong)", {
        price: m.price,
        slices: buildModelSlices(m.id, links, outIds, outcomeColorMap),
      }),
    ),
    outcomeNodes: outcomes.map((o) => toNode(o.id, o.label, outcomeColor(o), { tone: o.tone })),
  };
}

export function formatDeltaBadge(
  unit: TokenFlowUnit,
  totalTokens: number,
  totalCost: number,
  previous?: { tokens?: number; cost?: number },
): string | null {
  const prev = unit === "tokens" ? previous?.tokens : previous?.cost;
  if (!prev || prev <= 0) return null;
  const curr = unit === "tokens" ? totalTokens : totalCost;
  const pct = Math.round(((curr - prev) / prev) * 100);
  const sign = pct > 0 ? "+" : "";
  return `${sign}${pct}% 较上次`;
}
