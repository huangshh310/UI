"use client";

import { motion } from "motion/react";
import { type RefObject, useEffect, useId, useState } from "react";
import type { TokenFlowUnit, TokenLink } from "./token-flow.types.js";

interface NodeBox {
  left: number;
  right: number;
  top: number;
  bottom: number;
  height: number;
}

interface RibbonGeom {
  key: string;
  from: string;
  to: string;
  fromColor: string;
  toColor: string;
  d: string;
}

function computeLinkWeight(link: TokenLink, unit: TokenFlowUnit): number {
  return unit === "cost"
    ? Math.max(0.001, link.cost ?? link.tokens * 0.000003)
    : Math.max(1, link.tokens);
}

function tallyTotals(
  boxes: Map<string, NodeBox>,
  links: readonly TokenLink[],
  unit: TokenFlowUnit,
) {
  const outTotals = new Map<string, number>();
  const inTotals = new Map<string, number>();
  for (const l of links) {
    if (!boxes.has(l.from) || !boxes.has(l.to)) continue;
    const w = computeLinkWeight(l, unit);
    outTotals.set(l.from, (outTotals.get(l.from) ?? 0) + w);
    inTotals.set(l.to, (inTotals.get(l.to) ?? 0) + w);
  }
  return { outTotals, inTotals };
}

function ribbonPath(
  a: NodeBox,
  b: NodeBox,
  y0t: number,
  y1t: number,
  aBand: number,
  bBand: number,
) {
  const x0 = a.right;
  const x1 = b.left;
  const mx = (x0 + x1) / 2;
  return `M ${x0} ${y0t} C ${mx} ${y0t}, ${mx} ${y1t}, ${x1} ${y1t} L ${x1} ${y1t + bBand} C ${mx} ${y1t + bBand}, ${mx} ${y0t + aBand}, ${x0} ${y0t + aBand} Z`;
}

function computeRibbonBand(box: NodeBox, weight: number, total: number, offset: number) {
  const span = Math.max(12, box.height * 0.56);
  const band = Math.max(2.5, (weight / Math.max(0.001, total)) * span);
  return { y: box.top + (box.height - span) / 2 + offset, band };
}

function nextOffset(map: Map<string, number>, key: string, delta: number): number {
  const cur = map.get(key) ?? 0;
  map.set(key, cur + delta);
  return cur;
}

function buildRibbons(
  boxes: Map<string, NodeBox>,
  links: readonly TokenLink[],
  colorMap: Map<string, string>,
  unit: TokenFlowUnit,
): RibbonGeom[] {
  const { outTotals, inTotals } = tallyTotals(boxes, links, unit);
  const outOff = new Map<string, number>();
  const inOff = new Map<string, number>();
  const ribbons: RibbonGeom[] = [];

  for (const l of links) {
    const a = boxes.get(l.from);
    const b = boxes.get(l.to);
    if (!a || !b) continue;
    const w = computeLinkWeight(l, unit);
    const fromSlot = computeRibbonBand(a, w, outTotals.get(l.from) ?? w, outOff.get(l.from) ?? 0);
    const toSlot = computeRibbonBand(b, w, inTotals.get(l.to) ?? w, inOff.get(l.to) ?? 0);
    nextOffset(outOff, l.from, fromSlot.band);
    nextOffset(inOff, l.to, toSlot.band);
    ribbons.push({
      key: `${l.from}->${l.to}`,
      from: l.from,
      to: l.to,
      fromColor: colorMap.get(l.from) ?? "var(--ui-trail)",
      toColor: colorMap.get(l.to) ?? "var(--ui-kept)",
      d: ribbonPath(a, b, fromSlot.y, toSlot.y, fromSlot.band, toSlot.band),
    });
  }
  return ribbons;
}

function useMeasuredBoxes(containerRef: RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [boxes, setBoxes] = useState<Map<string, NodeBox>>(() => new Map());

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const measure = () => {
      const rootRect = el.getBoundingClientRect();
      const next = new Map<string, NodeBox>();
      el.querySelectorAll<HTMLElement>("[data-tf-node]").forEach((node) => {
        const id = node.dataset.tfNode;
        if (!id) return;
        const r = node.getBoundingClientRect();
        next.set(id, {
          left: r.left - rootRect.left,
          right: r.right - rootRect.left,
          top: r.top - rootRect.top,
          bottom: r.bottom - rootRect.top,
          height: r.height,
        });
      });
      setSize({ width: rootRect.width, height: rootRect.height });
      setBoxes(next);
    };
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [containerRef]);

  return { size, boxes };
}

function RibbonDefs({ uid, ribbons }: { uid: string; ribbons: readonly RibbonGeom[] }) {
  return (
    <defs>
      {ribbons.map((r, i) => (
        <linearGradient key={r.key} id={`${uid}-g-${i}`} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={r.fromColor} />
          <stop offset="100%" stopColor={r.toColor} />
        </linearGradient>
      ))}
      <linearGradient id={`${uid}-wave`} x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="white" stopOpacity="0" />
        <stop offset="50%" stopColor="white" stopOpacity="0.48" />
        <stop offset="100%" stopColor="white" stopOpacity="0" />
      </linearGradient>
      <clipPath id={`${uid}-clip`}>
        {ribbons.map((r) => (
          <path key={r.key} d={r.d} />
        ))}
      </clipPath>
    </defs>
  );
}

function SankeyWaveBand({ uid, width, height }: { uid: string; width: number; height: number }) {
  return (
    <g clipPath={`url(#${uid}-clip)`}>
      <motion.rect
        x={0}
        y={0}
        width={width * 0.28}
        height={height}
        fill={`url(#${uid}-wave)`}
        initial={{ x: -width * 0.3 }}
        animate={{ x: width * 1.15 }}
        transition={{ duration: 2.6, repeat: Infinity, ease: "linear" }}
      />
    </g>
  );
}

export function SankeyRibbonLayer({
  containerRef,
  links,
  colorMap,
  unit,
  selectedId,
  streaming,
  reduced,
}: {
  containerRef: RefObject<HTMLDivElement | null>;
  links: readonly TokenLink[];
  colorMap: Map<string, string>;
  unit: TokenFlowUnit;
  selectedId: string | null;
  streaming: boolean;
  reduced: boolean;
}) {
  const uid = useId().replaceAll(":", "");
  const { size, boxes } = useMeasuredBoxes(containerRef);
  if (size.width < 10 || size.height < 10) return null;
  const ribbons = buildRibbons(boxes, links, colorMap, unit);

  return (
    <svg
      aria-hidden="true"
      width={size.width}
      height={size.height}
      className="pointer-events-none absolute inset-0 hidden @min-[38rem]/tfl:block"
    >
      <RibbonDefs ribbons={ribbons} uid={uid} />
      {ribbons.map((r, i) => {
        const hit = selectedId !== null && (r.from === selectedId || r.to === selectedId);
        return (
          <path
            key={r.key}
            d={r.d}
            fill={`url(#${uid}-g-${i})`}
            opacity={selectedId === null ? 0.3 : hit ? 0.65 : 0.08}
            className="transition-opacity duration-(--ui-duration-normal)"
          />
        );
      })}
      {streaming && !reduced && ribbons.length > 0 && (
        <SankeyWaveBand height={size.height} uid={uid} width={size.width} />
      )}
    </svg>
  );
}
