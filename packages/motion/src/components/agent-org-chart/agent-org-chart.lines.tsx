import { motion, useReducedMotion } from "motion/react";
import { useLayoutEffect, useState } from "react";
import type { OrgModel } from "./agent-org-chart.model.js";

interface EdgeGeom {
  key: string;
  parentId: string;
  childId: string;
  d: string;
  reverseD: string;
}

interface PortGeom {
  id: string;
  x: number;
  y: number;
  escalated: boolean;
  dimmed: boolean;
}

interface MeasureResult {
  width: number;
  height: number;
  edges: EdgeGeom[];
  ports: PortGeom[];
}

function treePath(px: number, py: number, cx: number, cy: number) {
  const midY = py + Math.round((cy - py) * 0.5);
  const dx = cx - px;
  if (Math.abs(dx) < 2) {
    return { d: `M ${px} ${py} V ${cy}`, reverseD: `M ${cx} ${cy} V ${py}` };
  }
  const r = Math.min(8, Math.abs(dx) / 2, Math.max(2, (midY - py) / 2));
  const dir = dx > 0 ? 1 : -1;
  return {
    d: `M ${px} ${py} V ${midY - r} Q ${px} ${midY} ${px + dir * r} ${midY} H ${cx - dir * r} Q ${cx} ${midY} ${cx} ${midY + r} V ${cy}`,
    reverseD: `M ${cx} ${cy} V ${midY + r} Q ${cx} ${midY} ${cx - dir * r} ${midY} H ${px + dir * r} Q ${px} ${midY} ${px} ${midY - r} V ${py}`,
  };
}

function listPath(px: number, py: number, cx: number, cy: number) {
  const r = Math.min(8, Math.max(2, cx - px), Math.max(2, cy - py));
  return {
    d: `M ${px} ${py} V ${cy - r} Q ${px} ${cy} ${px + r} ${cy} H ${cx}`,
    reverseD: `M ${cx} ${cy} H ${px + r} Q ${px} ${cy} ${px} ${cy - r} V ${py}`,
  };
}

function collectRects(el: HTMLDivElement): Map<string, DOMRect> {
  const rects = new Map<string, DOMRect>();
  for (const node of el.querySelectorAll<HTMLElement>("[data-org-node]")) {
    const id = node.dataset.orgNode;
    if (id) rects.set(id, node.getBoundingClientRect());
  }
  return rects;
}

function buildNodeEdges(
  id: string,
  meta: NonNullable<ReturnType<OrgModel["byId"]["get"]>>,
  pRect: DOMRect,
  base: DOMRect,
  rects: Map<string, DOMRect>,
  model: OrgModel,
  listMode: boolean,
) {
  const portX = listMode ? pRect.left - base.left + 12 : pRect.left - base.left + pRect.width / 2;
  const portY = pRect.bottom - base.top;
  const list: EdgeGeom[] = [];
  let escalated = false;
  for (const cid of meta.children) {
    const cRect = rects.get(cid);
    if (!cRect) continue;
    const key = `${id}>${cid}`;
    escalated = escalated || model.escalationEdges.has(key);
    const cx = listMode ? cRect.left - base.left : cRect.left - base.left + cRect.width / 2;
    const cy = listMode ? cRect.top - base.top + cRect.height / 2 : cRect.top - base.top;
    const paths = listMode ? listPath(portX, portY, cx, cy) : treePath(portX, portY, cx, cy);
    list.push({ key, parentId: id, childId: cid, ...paths });
  }
  return { portX, portY, escalated, list };
}

function measureOrgStage(
  el: HTMLDivElement,
  model: OrgModel,
  listMode: boolean,
  spotlight: Set<string>,
): MeasureResult {
  const base = el.getBoundingClientRect();
  const rects = collectRects(el);
  const edges: EdgeGeom[] = [];
  const ports: PortGeom[] = [];
  for (const id of model.order) {
    const meta = model.byId.get(id);
    const pRect = rects.get(id);
    if (!meta || !pRect || meta.children.length === 0) continue;
    const built = buildNodeEdges(id, meta, pRect, base, rects, model, listMode);
    edges.push(...built.list);
    ports.push({
      id,
      x: built.portX,
      y: built.portY,
      escalated: built.escalated,
      dimmed: spotlight.size > 0 && !spotlight.has(id),
    });
  }
  return { width: Math.round(base.width), height: Math.round(base.height), edges, ports };
}

function useOrgGeometry(
  stageEl: HTMLDivElement | null,
  model: OrgModel,
  listMode: boolean,
  spotlight: Set<string>,
): MeasureResult {
  const [geom, setGeom] = useState<MeasureResult>({ width: 0, height: 0, edges: [], ports: [] });

  useLayoutEffect(() => {
    if (!stageEl) return;
    const el = stageEl;
    const sync = () => setGeom(measureOrgStage(el, model, listMode, spotlight));
    sync();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(sync);
    ro.observe(el);
    return () => ro.disconnect();
  }, [stageEl, model, listMode, spotlight]);

  return geom;
}

function OrgEdgeGlyph({
  edge,
  esc,
  dim,
  reduced,
}: {
  edge: EdgeGeom;
  esc: boolean;
  dim: boolean;
  reduced: boolean | null;
}) {
  return (
    <g style={{ opacity: dim ? 0.25 : 1, transition: "opacity 180ms ease" }}>
      <path
        d={edge.d}
        fill="none"
        stroke={
          esc ? "var(--ui-warning)" : "color-mix(in srgb, var(--ui-foreground) 18%, transparent)"
        }
        strokeWidth={esc ? 1.75 : 1.3}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {esc && !reduced ? (
        <motion.path
          d={edge.reverseD}
          fill="none"
          stroke="var(--ui-warning)"
          strokeWidth={2.6}
          strokeLinecap="round"
          strokeDasharray="12 120"
          initial={{ strokeDashoffset: 132 }}
          animate={{ strokeDashoffset: 0 }}
          transition={{ duration: 1.5, repeat: Infinity, ease: "easeInOut" }}
        />
      ) : null}
    </g>
  );
}

export function OrgLines({
  stageEl,
  model,
  listMode,
  spotlight,
}: {
  stageEl: HTMLDivElement | null;
  model: OrgModel;
  listMode: boolean;
  spotlight: Set<string>;
}) {
  const reduced = useReducedMotion();
  const geom = useOrgGeometry(stageEl, model, listMode, spotlight);
  if (!geom.width || !geom.height) return null;

  return (
    <svg
      aria-hidden="true"
      width={geom.width}
      height={geom.height}
      viewBox={`0 0 ${geom.width} ${geom.height}`}
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {geom.edges.map((edge) => (
        <OrgEdgeGlyph
          key={edge.key}
          edge={edge}
          esc={model.escalationEdges.has(edge.key)}
          dim={spotlight.size > 0 && !(spotlight.has(edge.parentId) && spotlight.has(edge.childId))}
          reduced={reduced}
        />
      ))}
      {geom.ports.map((port) => (
        <circle
          key={port.id}
          cx={port.x}
          cy={port.y}
          r={3.1}
          fill="var(--ui-card)"
          stroke={
            port.escalated
              ? "var(--ui-warning)"
              : "color-mix(in srgb, var(--ui-foreground) 26%, transparent)"
          }
          strokeWidth={1.5}
          style={{ opacity: port.dimmed ? 0.25 : 1, transition: "opacity 180ms ease" }}
        />
      ))}
    </svg>
  );
}
