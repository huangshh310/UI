import { useLayoutEffect, useState } from "react";
import type { OverlapModel } from "./agent-overlap-map.model.js";
import type { OverlapSeverity } from "./agent-overlap-map.types.js";
import { SEVERITY_STROKE } from "./agent-overlap-map.variants.js";

interface CurveSegment {
  key: string;
  conflictId: string;
  agentKey: string;
  severity: OverlapSeverity;
  d: string;
}

interface CurveGeom {
  width: number;
  height: number;
  segments: CurveSegment[];
}

function makeBezier(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)}C${mx.toFixed(1)} ${y1.toFixed(1)},${mx.toFixed(1)} ${y2.toFixed(1)},${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

function collectRects(
  el: HTMLElement,
  selector: string,
  keyName: "overlapAgent" | "overlapConflict",
) {
  const out = new Map<string, DOMRect>();
  for (const node of el.querySelectorAll<HTMLElement>(selector)) {
    const k = node.dataset[keyName];
    if (k) out.set(k, node.getBoundingClientRect());
  }
  return out;
}

function buildSegment(
  base: DOMRect,
  cr: DOMRect,
  ar: DOMRect,
  narrow: boolean,
  conflictId: string,
  agentKey: string,
  severity: OverlapSeverity,
): CurveSegment {
  const cy = cr.top - base.top + cr.height / 2;
  const ay = ar.top - base.top + ar.height / 2;
  const isLeft = narrow || ar.left + ar.width / 2 < cr.left + cr.width / 2;
  const x1 = isLeft ? ar.right - base.left : cr.right - base.left;
  const x2 = isLeft ? cr.left - base.left : ar.left - base.left;
  return {
    key: `${conflictId}>${agentKey}`,
    conflictId,
    agentKey,
    severity,
    d: makeBezier(x1, isLeft ? ay : cy, x2, isLeft ? cy : ay),
  };
}

function measureCurves(el: HTMLElement, model: OverlapModel, narrow: boolean): CurveGeom {
  const base = el.getBoundingClientRect();
  const agentRects = collectRects(el, "[data-overlap-agent]", "overlapAgent");
  const conflictRects = collectRects(el, "[data-overlap-conflict]", "overlapConflict");
  const segments: CurveSegment[] = [];
  for (const c of model.conflicts) {
    const cr = conflictRects.get(c.id);
    if (!cr) continue;
    for (const agentKey of c.agentKeys) {
      const ar = agentRects.get(agentKey);
      if (ar) segments.push(buildSegment(base, cr, ar, narrow, c.id, agentKey, c.severity));
    }
  }
  return { width: base.width, height: base.height, segments };
}

function curveVisual(seg: CurveSegment, activeConflicts: Set<string> | null) {
  const minor = seg.severity === "low";
  if (!activeConflicts) return { opacity: minor ? 0.34 : 0.48, width: minor ? 1.2 : 1.35 };
  const hit = activeConflicts.has(seg.conflictId);
  return { opacity: hit ? 0.95 : 0.14, width: hit ? 2 : minor ? 1.2 : 1.35 };
}

function CurvePath({
  seg,
  activeConflictIds,
}: {
  seg: CurveSegment;
  activeConflictIds: Set<string> | null;
}) {
  const { opacity, width } = curveVisual(seg, activeConflictIds);
  return (
    <path
      d={seg.d}
      fill="none"
      stroke={SEVERITY_STROKE[seg.severity]}
      strokeWidth={width}
      strokeDasharray={seg.severity === "low" ? "4 3" : undefined}
      strokeLinecap="round"
      opacity={opacity}
      className="transition-[opacity,stroke-width] duration-(--ui-duration-normal)"
    />
  );
}

export function OverlapCurves({
  stageEl,
  model,
  narrow,
  activeConflictIds,
}: {
  stageEl: HTMLDivElement | null;
  model: OverlapModel;
  narrow: boolean;
  activeConflictIds: Set<string> | null;
}) {
  const [geom, setGeom] = useState<CurveGeom>({ width: 0, height: 0, segments: [] });

  useLayoutEffect(() => {
    if (!stageEl) return;
    const update = () => setGeom(measureCurves(stageEl, model, narrow));
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(stageEl);
    return () => ro.disconnect();
  }, [stageEl, model, narrow]);

  if (geom.width <= 0 || geom.segments.length === 0) return null;
  return (
    <svg
      width={geom.width}
      height={geom.height}
      viewBox={`0 0 ${geom.width} ${geom.height}`}
      className="pointer-events-none absolute inset-0 z-0 overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      {geom.segments.map((seg) => (
        <CurvePath key={seg.key} seg={seg} activeConflictIds={activeConflictIds} />
      ))}
    </svg>
  );
}
