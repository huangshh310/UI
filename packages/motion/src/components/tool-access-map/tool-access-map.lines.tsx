"use client";

import { motion } from "motion/react";
import { type RefObject, useEffect, useState } from "react";

interface HubEdge {
  id: string;
  d: string;
  allowed: boolean;
  active: boolean;
  cx: number;
  cy: number;
}

function roundedElbowPath(x0: number, y0: number, x1: number, y1: number): string {
  const mx = (x0 + x1) / 2;
  const dy = y1 - y0;
  if (Math.abs(dy) < 2) return `M ${x0} ${y0} L ${x1} ${y1}`;
  const r = Math.min(10, Math.abs(dy) / 2, Math.abs(x1 - x0) / 4);
  const sy = dy > 0 ? 1 : -1;
  const sx = x1 > x0 ? 1 : -1;
  return [
    `M ${x0} ${y0}`,
    `L ${mx - sx * r} ${y0}`,
    `Q ${mx} ${y0} ${mx} ${y0 + sy * r}`,
    `L ${mx} ${y1 - sy * r}`,
    `Q ${mx} ${y1} ${mx + sx * r} ${y1}`,
    `L ${x1} ${y1}`,
  ].join(" ");
}

function measureHubEdges(el: HTMLDivElement, allowedIds: Set<string>) {
  const root = el.getBoundingClientRect();
  const centerEl = el.querySelector<HTMLElement>("[data-tam-center]");
  if (!centerEl) return { width: root.width, height: root.height, edges: [] as HubEdge[] };
  const cr = centerEl.getBoundingClientRect();
  const cLeft = cr.left - root.left;
  const cRight = cr.right - root.left;
  const cMidY = cr.top + cr.height / 2 - root.top;
  const edges: HubEdge[] = [];
  el.querySelectorAll<HTMLElement>("[data-tam-tool]").forEach((node) => {
    const id = node.dataset.tamTool;
    if (!id) return;
    const nr = node.getBoundingClientRect();
    const isLeft = nr.right <= cr.left + 8;
    const x0 = isLeft ? nr.right - root.left : nr.left - root.left;
    const y0 = nr.top + nr.height / 2 - root.top;
    const x1 = isLeft ? cLeft : cRight;
    edges.push({
      id,
      d: roundedElbowPath(x0, y0, x1, cMidY),
      allowed: allowedIds.has(id),
      active: node.dataset.tamCalled === "true",
      cx: x1,
      cy: cMidY,
    });
  });
  return { width: root.width, height: root.height, edges };
}

function useMeasuredHubEdges(gridRef: RefObject<HTMLDivElement | null>, allowedIds: Set<string>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [edges, setEdges] = useState<HubEdge[]>([]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const update = () => {
      const res = measureHubEdges(el, allowedIds);
      setSize({ width: res.width, height: res.height });
      setEdges(res.edges);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gridRef, allowedIds]);

  const joints = Array.from(
    new Map(
      edges.map((e) => [`${Math.round(e.cx)}-${Math.round(e.cy)}`, { cx: e.cx, cy: e.cy }]),
    ).values(),
  );
  return { size, edges, joints };
}

export function HubConnectorLines({
  gridRef,
  agentId,
  allowedIds,
  reduced,
}: {
  gridRef: RefObject<HTMLDivElement | null>;
  agentId: string;
  allowedIds: Set<string>;
  reduced: boolean;
}) {
  const { size, edges, joints } = useMeasuredHubEdges(gridRef, allowedIds);
  if (size.width < 10 || size.height < 10) return null;

  return (
    <svg
      aria-hidden="true"
      width={size.width}
      height={size.height}
      className="pointer-events-none absolute inset-0 hidden @min-[36rem]/tam:block"
    >
      {edges.map((edge, idx) => (
        <motion.path
          key={`${agentId}-${edge.id}`}
          d={edge.d}
          fill="none"
          stroke={edge.allowed ? "var(--ui-trail)" : "var(--ui-border)"}
          strokeWidth={edge.allowed ? 1.5 : 1.15}
          strokeDasharray={edge.allowed ? undefined : "3 3"}
          opacity={edge.allowed ? (edge.active ? 0.9 : 0.65) : 0.7}
          initial={reduced ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={reduced ? { duration: 0 } : { duration: 0.35, delay: idx * 0.03 }}
        />
      ))}
      {joints.map((pt, i) => (
        <circle
          key={i}
          cx={pt.cx}
          cy={pt.cy}
          r={3.5}
          fill="var(--ui-card)"
          stroke="var(--ui-trail)"
          strokeWidth={1.5}
        />
      ))}
    </svg>
  );
}
