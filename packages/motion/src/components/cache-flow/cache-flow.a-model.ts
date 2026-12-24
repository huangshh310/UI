import type { ReactNode } from "react";
import type {
  CacheFlowLabels,
  CacheFlowModel,
  CacheFlowNode,
  CacheFlowRibbon,
  CacheFlowStats,
  CacheModel,
  CacheSource,
} from "./cache-flow.types.js";
import {
  CACHE_FLOW_COL_X,
  clamp01,
  fmtPct,
  fmtRate,
  normalizeModels,
  normalizeSources,
} from "./cache-flow.variants.js";

const TOP_PAD = 42;
const FLOW_PX = 112;

interface SlotSpec {
  id: string;
  label: string;
  value: number;
  sourceId?: string;
  tone: "primary" | "error";
  logo?: ReactNode;
}

const slot = (
  id: string,
  label: string,
  value: number,
  tone: "primary" | "error" = "primary",
): SlotSpec => ({
  id,
  label,
  value,
  tone,
});

function layoutCol(
  items: readonly SlotSpec[],
  col: 0 | 1 | 2 | 3,
  top: number,
  totalRef: number,
  gap: number,
) {
  if (items.length === 0) return [] as CacheFlowNode[];
  const ref = Math.max(1e-6, totalRef);
  const align: CacheFlowNode["align"] = col === 0 ? "left" : col === 3 ? "right" : "top";
  let y = top;
  return items.map((item) => {
    const scaled = (item.value / ref) * FLOW_PX;
    const height = item.tone === "error" ? Math.max(4, Math.min(8, scaled)) : Math.max(10, scaled);
    const node: CacheFlowNode = { ...item, col, x: CACHE_FLOW_COL_X[col], y, height, align };
    y += height + gap;
    return node;
  });
}

function takeSlot(map: Map<string, number>, n: CacheFlowNode, rate: number): [number, number] {
  const band = Math.max(1.5, n.height * (n.value > 0 ? rate / n.value : 0));
  const start = map.get(n.id) ?? n.y;
  map.set(n.id, start + band);
  return [start + band / 2, band];
}

type RibbonLink = readonly [
  string,
  [CacheFlowNode, CacheFlowNode],
  number,
  [string, string],
  ("primary" | "error")?,
];

function createCollector(nodes: readonly CacheFlowNode[]) {
  const outY = new Map(nodes.map((n) => [n.id, n.y]));
  const inY = new Map(nodes.map((n) => [n.id, n.y]));
  const list: CacheFlowRibbon[] = [];
  const push = (
    sourceId: string,
    [id, [from, to], rate, [title, sub], tone = "primary"]: RibbonLink,
  ) => {
    if (rate <= 0) return;
    const [y0, w0] = takeSlot(outY, from, rate);
    const [y1, w1] = takeSlot(inY, to, rate);
    const [x0, x1] = [from.x + 2, to.x - 2];
    const [cpx0, cpx1] = [x0 + (x1 - x0) * 0.48, x1 - (x1 - x0) * 0.48];
    const path = `M ${x0} ${y0} C ${cpx0} ${y0}, ${cpx1} ${y1}, ${x1} ${y1}`;
    const width = Math.max(2, Math.min(w0, w1));
    const [centerX, centerY] = [(x0 + x1) / 2, (y0 + y1) / 2];
    const tooltip = [title, `${fmtRate(rate)} /s`, sub] as const;
    list.push({
      id,
      sourceId,
      x0,
      y0,
      x1,
      y1,
      cpx0,
      cpx1,
      width,
      rate,
      tone,
      path,
      tooltip,
      centerX,
      centerY,
    });
  };
  return { list, push };
}

function appendModelRibbons(
  s: CacheSource,
  missRate: number,
  models: readonly CacheModel[],
  map: ReadonlyMap<string, CacheFlowNode>,
  push: (srcId: string, link: RibbonLink) => void,
  lb: CacheFlowLabels,
) {
  const [miss, ans, err] = [map.get("miss"), map.get("answered"), map.get("error")];
  if (!miss || !ans || !err) return;
  const sTag = `（${s.name}）`;
  for (const m of models) {
    const mNode = map.get(m.id);
    const br = missRate * m.share;
    if (!mNode || br <= 0) continue;
    push(s.id, [
      `model-${s.id}-${m.id}`,
      [miss, mNode],
      br,
      [`${lb.missNode} → ${m.name}${sTag}`, lb.ribbonModelShareSub(fmtPct(m.share * 100))],
    ]);
    push(s.id, [
      `ok-${s.id}-${m.id}`,
      [mNode, ans],
      br * (1 - m.errorRate),
      [
        `${m.name} → ${lb.answeredNode}${sTag}`,
        lb.ribbonAnsweredSub(fmtPct((1 - m.errorRate) * 100)),
      ],
    ]);
    push(s.id, [
      `err-${s.id}-${m.id}`,
      [mNode, err],
      br * m.errorRate,
      [`${m.name} → ${lb.errorNode}${sTag}`, lb.ribbonErrorSub(fmtPct(m.errorRate * 100))],
      "error",
    ]);
  }
}

function buildRibbons(
  sources: readonly CacheSource[],
  models: readonly CacheModel[],
  nodes: readonly CacheFlowNode[],
  totalRate: number,
  lb: CacheFlowLabels,
) {
  const map = new Map(nodes.map((n) => [n.id, n]));
  const [cached, miss, ans] = [map.get("cached"), map.get("miss"), map.get("answered")];
  if (!cached || !miss || !ans) return [] as CacheFlowRibbon[];
  const { list, push } = createCollector(nodes);
  for (const s of sources) {
    const src = map.get(s.id);
    if (!src) continue;
    const [hitR, missR] = [s.rate * s.hitRate, s.rate * (1 - s.hitRate)];
    const share = fmtPct(totalRate > 0 ? (hitR / totalRate) * 100 : 0);
    push(s.id, [
      `hit-${s.id}`,
      [src, cached],
      hitR,
      [`${s.name} → ${lb.cachedNode}`, lb.ribbonHitSub(fmtPct(s.hitRate * 100))],
    ]);
    push(s.id, [
      `cached-out-${s.id}`,
      [cached, ans],
      hitR,
      [`${lb.cachedNode} → ${lb.answeredNode}（${s.name}）`, lb.ribbonCachedOutSub(share)],
    ]);
    push(s.id, [
      `miss-${s.id}`,
      [src, miss],
      missR,
      [`${s.name} → ${lb.missNode}`, lb.ribbonMissSub(fmtPct((1 - s.hitRate) * 100))],
    ]);
    if (missR > 0) appendModelRibbons(s, missR, models, map, push, lb);
  }
  return list;
}

function buildNodes(
  sources: readonly CacheSource[],
  models: readonly CacheModel[],
  t: { hit: number; miss: number; ans: number; err: number },
  lb: CacheFlowLabels,
) {
  const totalRate = Math.max(1e-6, t.hit + t.miss);
  const sSpecs = sources.map((s) => ({
    ...slot(s.id, s.name, s.rate),
    sourceId: s.id,
    logo: s.logo,
  }));
  const col1 = layoutCol(
    [slot("cached", lb.cachedNode, t.hit), slot("miss", lb.missNode, t.miss)],
    1,
    TOP_PAD,
    totalRate,
    38,
  );
  // 模型列放在未命中柱垂直区间，为上方「缓存命中 -> 已响应」保留直通通道
  const mTop = col1[1] ? Math.max(TOP_PAD + 94, col1[1].y) : TOP_PAD + 106;
  const mSpecs = models.map((m) => ({ ...slot(m.id, m.name, t.miss * m.share), logo: m.logo }));
  const col3Specs = [
    slot("answered", lb.answeredNode, t.ans),
    slot("error", lb.errorNode, t.err, "error"),
  ];
  return [
    ...layoutCol(sSpecs, 0, TOP_PAD + 14, totalRate, sources.length > 4 ? 10 : 18),
    ...col1,
    ...layoutCol(mSpecs, 2, mTop, totalRate, models.length > 2 ? 16 : 30),
    ...layoutCol(col3Specs, 3, TOP_PAD, totalRate, 46),
  ];
}

export function buildCacheFlowModel(
  rawSources: readonly CacheSource[],
  rawModels: readonly CacheModel[],
  prevHit: number | undefined,
  labels: CacheFlowLabels,
): CacheFlowModel {
  const sources = normalizeSources(rawSources, labels.othersName);
  const models = normalizeModels(rawModels, labels.othersName);
  const totalRate = sources.reduce((acc, s) => acc + s.rate, 0);
  const hit = sources.reduce((acc, s) => acc + s.rate * s.hitRate, 0);
  const miss = Math.max(0, totalRate - hit);
  const avgErr = models.reduce((acc, m) => acc + m.share * m.errorRate, 0);
  const err = miss * avgErr;
  const hitPct = totalRate > 0 ? (hit / totalRate) * 100 : 0;
  const sourceStats: Record<string, CacheFlowStats> = {};
  for (const s of sources) {
    const toModel = s.rate * (1 - s.hitRate);
    const errorPct = s.rate > 0 ? ((toModel * avgErr) / s.rate) * 100 : 0;
    sourceStats[s.id] = { requestsPerSec: s.rate, toModelPerSec: toModel, errorPct };
  }
  const nodes = buildNodes(
    sources,
    models,
    { hit, miss, ans: Math.max(0, totalRate - err), err },
    labels,
  );
  const errorPct = totalRate > 0 ? (err / totalRate) * 100 : 0;
  return {
    sources,
    models,
    hitPct,
    deltaPts: prevHit !== undefined ? hitPct - clamp01(prevHit) * 100 : null,
    globalStats: { requestsPerSec: totalRate, toModelPerSec: miss, errorPct },
    sourceStats,
    nodes,
    ribbons: buildRibbons(sources, models, nodes, totalRate, labels),
  };
}
