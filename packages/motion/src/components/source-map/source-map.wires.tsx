"use client";

import { motion } from "motion/react";
import { type RefObject, useEffect, useState } from "react";

const WIRE_COLORS = [
  "var(--ui-trail)",
  "var(--ui-context-file)",
  "var(--ui-context-tool)",
  "var(--ui-conflict)",
  "var(--ui-commit-release)",
  "var(--ui-kept)",
] as const;

interface WireGeom {
  id: string;
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  d: string;
  color: string;
}

function measureSourceWires(el: HTMLDivElement, toneMap: Map<string, number>) {
  const root = el.getBoundingClientRect();
  const leftCard = el.querySelector<HTMLElement>("[data-sm-input]");
  const rightCard = el.querySelector<HTMLElement>("[data-sm-output]");
  if (!leftCard || !rightCard)
    return { width: root.width, height: root.height, wires: [] as WireGeom[] };
  const lr = leftCard.getBoundingClientRect();
  const rr = rightCard.getBoundingClientRect();
  const x0 = lr.right - root.left;
  const x1 = rr.left - root.left;
  if (x1 - x0 < 12) return { width: root.width, height: root.height, wires: [] as WireGeom[] };
  const wires: WireGeom[] = [];
  toneMap.forEach((toneIdx, fieldId) => {
    const quoteEl = leftCard.querySelector<HTMLElement>(`[data-sm-quote="${fieldId}"]`);
    const rowEl = rightCard.querySelector<HTMLElement>(`[data-sm-field="${fieldId}"]`);
    if (!quoteEl || !rowEl) return;
    const qr = quoteEl.getBoundingClientRect();
    const fr = rowEl.getBoundingClientRect();
    const y0 = Math.max(lr.top + 52, Math.min(lr.bottom - 14, qr.top + qr.height / 2)) - root.top;
    const y1 = fr.top + fr.height / 2 - root.top;
    const mx = (x0 + x1) / 2;
    wires.push({
      id: fieldId,
      x0,
      y0,
      x1,
      y1,
      d: `M ${x0} ${y0} C ${mx} ${y0}, ${mx} ${y1}, ${x1} ${y1}`,
      color: WIRE_COLORS[toneIdx % WIRE_COLORS.length] ?? "var(--ui-trail)",
    });
  });
  return { width: root.width, height: root.height, wires };
}

function useMeasuredWires(gridRef: RefObject<HTMLDivElement | null>, toneMap: Map<string, number>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [wires, setWires] = useState<WireGeom[]>([]);

  useEffect(() => {
    const el = gridRef.current;
    if (!el) return;
    const update = () => {
      const res = measureSourceWires(el, toneMap);
      setSize({ width: res.width, height: res.height });
      setWires(res.wires);
    };
    update();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [gridRef, toneMap]);

  return { size, wires };
}

function SourceWireItem({
  w,
  index,
  isActive,
  dimmed,
  reduced,
}: {
  w: WireGeom;
  index: number;
  isActive: boolean;
  dimmed: boolean;
  reduced: boolean;
}) {
  return (
    <g opacity={dimmed ? 0.16 : isActive ? 1 : 0.72}>
      <motion.path
        d={w.d}
        fill="none"
        stroke={w.color}
        strokeWidth={isActive ? 2 : 1.35}
        initial={reduced ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reduced ? { duration: 0 } : { duration: 0.42, delay: index * 0.06 }}
      />
      <circle
        cx={w.x0}
        cy={w.y0}
        r={3.25}
        fill="var(--ui-card)"
        stroke={w.color}
        strokeWidth={1.5}
      />
      <circle
        cx={w.x1}
        cy={w.y1}
        r={3.25}
        fill="var(--ui-card)"
        stroke={w.color}
        strokeWidth={1.5}
      />
    </g>
  );
}

export function SourceMapWires({
  gridRef,
  docId,
  toneMap,
  activeFieldId,
  reduced,
}: {
  gridRef: RefObject<HTMLDivElement | null>;
  docId: string;
  toneMap: Map<string, number>;
  activeFieldId: string | null;
  reduced: boolean;
}) {
  const { size, wires } = useMeasuredWires(gridRef, toneMap);
  if (size.width < 10 || wires.length === 0) return null;

  return (
    <svg
      aria-hidden="true"
      width={size.width}
      height={size.height}
      className="pointer-events-none absolute inset-0 z-[2] hidden @min-[42rem]/sm:block"
    >
      {wires.map((w, i) => (
        <SourceWireItem
          dimmed={activeFieldId !== null && activeFieldId !== w.id}
          index={i}
          isActive={activeFieldId === w.id}
          key={`${docId}-${w.id}`}
          reduced={reduced}
          w={w}
        />
      ))}
    </svg>
  );
}
