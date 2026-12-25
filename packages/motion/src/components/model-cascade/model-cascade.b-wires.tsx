import { motion } from "motion/react";
import { type RefObject, useEffect, useId, useState } from "react";
import { FALLBACK_WIRE_COORDS } from "./model-cascade.a-model.js";
import type {
  ModelCascadeTierBox,
  ModelCascadeTierStat,
  ModelCascadeTone,
  ModelCascadeWireCoords,
  ModelCascadeWireSpec,
} from "./model-cascade.types.js";
import { MCAS_COLORS } from "./model-cascade.variants.js";

export interface CascadeWireAnchorRefs {
  stageRef: RefObject<HTMLElement | null>;
  leftRef: RefObject<HTMLElement | null>;
  tierElsRef: RefObject<(HTMLElement | null)[]>;
}

const readTierBoxes = (
  stageRect: DOMRect,
  tierEls: readonly (HTMLElement | null)[],
  tierCount: number,
): ModelCascadeTierBox[] | null => {
  const boxes: ModelCascadeTierBox[] = [];
  for (let i = 0; i < tierCount; i += 1) {
    const el = tierEls[i];
    if (!el) return null;
    const r = el.getBoundingClientRect();
    boxes.push({
      leftX: Math.round(r.left - stageRect.left),
      topY: Math.round(r.top - stageRect.top),
      bottomY: Math.round(r.bottom - stageRect.top),
      iconCenterX: Math.round(r.left - stageRect.left + 28),
      headerY: Math.round(r.top - stageRect.top + 28),
    });
  }
  return boxes;
};

const readCoords = (
  { stageRef, leftRef, tierElsRef }: CascadeWireAnchorRefs,
  tierCount: number,
): ModelCascadeWireCoords | null => {
  const stage = stageRef.current;
  const left = leftRef.current;
  if (!stage || !left || tierCount === 0) return null;
  const s = stage.getBoundingClientRect();
  if (s.width <= 0 || s.height <= 0) return null;
  const tierBoxes = readTierBoxes(s, tierElsRef.current, tierCount);
  if (!tierBoxes) return null;
  const l = left.getBoundingClientRect();
  return {
    width: Math.round(s.width),
    height: Math.round(s.height),
    leftOutX: Math.round(l.right - s.left),
    leftOutY: Math.round(l.top - s.top + l.height / 2),
    tierBoxes,
  };
};

const sameCoords = (a: ModelCascadeWireCoords, b: ModelCascadeWireCoords): boolean =>
  a.width === b.width &&
  a.height === b.height &&
  a.leftOutX === b.leftOutX &&
  a.leftOutY === b.leftOutY &&
  a.tierBoxes.length === b.tierBoxes.length &&
  a.tierBoxes.every(
    (box, i) =>
      box.leftX === b.tierBoxes[i]?.leftX &&
      box.topY === b.tierBoxes[i]?.topY &&
      box.bottomY === b.tierBoxes[i]?.bottomY,
  );

export function useCascadeWireCoords(
  { stageRef, leftRef, tierElsRef }: CascadeWireAnchorRefs,
  tierCount: number,
): ModelCascadeWireCoords {
  const [coords, setCoords] = useState<ModelCascadeWireCoords>(FALLBACK_WIRE_COORDS);

  useEffect(() => {
    const refs = { stageRef, leftRef, tierElsRef };
    const update = () => {
      const next = readCoords(refs, tierCount);
      if (next) setCoords((prev) => (sameCoords(prev, next) ? prev : next));
    };
    const rafId = window.requestAnimationFrame(update);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : undefined;
    for (const el of [stageRef.current, leftRef.current, ...tierElsRef.current]) {
      if (el) observer?.observe(el);
    }
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [stageRef, leftRef, tierElsRef, tierCount]);

  return coords;
}

const buildEntryPath = (x1: number, y1: number, x2: number, y2: number): string => {
  const dy = y2 - y1;
  if (Math.abs(dy) < 2) return `M ${x1} ${y1} H ${x2}`;
  const midX = Math.round((x1 + x2) / 2);
  const dirY = dy > 0 ? 1 : -1;
  const r = Math.min(10, Math.abs(x2 - x1) / 3, Math.abs(dy) / 2);
  return `M ${x1} ${y1} H ${midX - r} Q ${midX} ${y1} ${midX} ${y1 + dirY * r} V ${y2 - dirY * r} Q ${midX} ${y2} ${midX + r} ${y2} H ${x2}`;
};

interface WirePortProps {
  cx: number;
  cy: number;
  tone: ModelCascadeTone;
  active: boolean;
}

function WirePort({ cx, cy, tone, active }: WirePortProps) {
  return (
    <circle
      data-slot="mcas-port"
      data-tone={tone}
      data-active={active ? "true" : "false"}
      cx={cx}
      cy={cy}
      r={3.5}
      fill="var(--ui-card)"
      stroke={MCAS_COLORS[tone]}
      strokeOpacity={active ? 1 : 0.45}
      strokeWidth={1.5}
    />
  );
}

function PulseDefs({ spec, stroke }: { spec: ModelCascadeWireSpec; stroke: string }) {
  return (
    <defs>
      <linearGradient
        id={spec.gradId}
        gradientUnits="userSpaceOnUse"
        x1={spec.x1}
        y1={spec.y1}
        x2={spec.x2}
        y2={spec.y2}
      >
        <stop offset="0%" stopColor={stroke} stopOpacity={0.32} />
        <stop offset="50%" stopColor={stroke} stopOpacity={1} />
        <stop offset="100%" stopColor={stroke} stopOpacity={0.45} />
      </linearGradient>
    </defs>
  );
}

function WireSegment({
  spec,
  reducedMotion,
}: {
  spec: ModelCascadeWireSpec;
  reducedMotion: boolean;
}) {
  const stroke = MCAS_COLORS[spec.tone];
  const pulseLen = spec.dashed ? 0.45 : 0.24;
  return (
    <g
      data-slot={spec.slot}
      data-hop-index={spec.hopIndex}
      data-tone={spec.tone}
      data-active={spec.active ? "true" : "false"}
    >
      <PulseDefs spec={spec} stroke={stroke} />
      <path
        d={spec.d}
        fill="none"
        stroke={stroke}
        strokeWidth={spec.active ? 1.65 : 1.35}
        strokeLinecap="round"
        strokeDasharray={spec.dashed ? "4 4" : undefined}
        opacity={spec.active ? 0.85 : 0.42}
      />
      {spec.active && !reducedMotion ? (
        <motion.path
          data-slot="mcas-pulse"
          d={spec.d}
          fill="none"
          stroke={`url(#${spec.gradId})`}
          strokeWidth={2.25}
          strokeLinecap="round"
          initial={{ pathLength: pulseLen, pathOffset: 0, opacity: 0.9 }}
          animate={{ pathOffset: [0, 1 - pulseLen], opacity: [0.3, 1, 0.25] }}
          transition={{ duration: spec.dashed ? 1.1 : 1.5, ease: "linear", repeat: Infinity }}
        />
      ) : null}
      <WirePort cx={spec.x1} cy={spec.y1} tone={spec.tone} active={spec.active} />
      <WirePort cx={spec.x2} cy={spec.y2} tone={spec.tone} active={spec.active} />
    </g>
  );
}

const buildEntrySpec = (
  c: ModelCascadeWireCoords,
  t0: ModelCascadeTierBox,
  uid: string,
): ModelCascadeWireSpec => ({
  key: "entry",
  slot: "mcas-wire-entry",
  d: buildEntryPath(c.leftOutX, c.leftOutY, t0.leftX, t0.headerY),
  x1: c.leftOutX,
  y1: c.leftOutY,
  x2: t0.leftX,
  y2: t0.headerY,
  tone: "blue",
  active: true,
  gradId: `${uid}-entry-grad`,
});

const buildWireSpecs = (
  coords: ModelCascadeWireCoords,
  tierStats: readonly ModelCascadeTierStat[],
  settledIndex: number,
  uid: string,
): readonly ModelCascadeWireSpec[] => {
  const tier0 = coords.tierBoxes[0];
  if (!tier0) return [];
  const specs: ModelCascadeWireSpec[] = [buildEntrySpec(coords, tier0, uid)];
  for (let i = 0; i < tierStats.length - 1; i += 1) {
    const fromBox = coords.tierBoxes[i];
    const toBox = coords.tierBoxes[i + 1];
    const target = tierStats[i + 1];
    if (!fromBox || !toBox || !target) continue;
    specs.push({
      key: target.tier.id,
      slot: "mcas-wire-hop",
      hopIndex: i,
      d: `M ${fromBox.iconCenterX} ${fromBox.bottomY} V ${toBox.topY}`,
      x1: fromBox.iconCenterX,
      y1: fromBox.bottomY,
      x2: fromBox.iconCenterX,
      y2: toBox.topY,
      tone: target.tone,
      active: settledIndex >= i + 1,
      dashed: true,
      gradId: `${uid}-hop-${i}-grad`,
    });
  }
  return specs;
};

export interface ModelCascadeWiresProps {
  coords: ModelCascadeWireCoords;
  tierStats: readonly ModelCascadeTierStat[];
  settledIndex: number;
  reducedMotion: boolean;
}

export function ModelCascadeWires({
  coords,
  tierStats,
  settledIndex,
  reducedMotion,
}: ModelCascadeWiresProps) {
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const specs = buildWireSpecs(coords, tierStats, settledIndex, uid);
  if (specs.length === 0) return null;

  return (
    <svg
      aria-hidden="true"
      data-slot="mcas-wires"
      viewBox={`0 0 ${coords.width} ${coords.height}`}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible @max-[640px]/mcas:hidden"
    >
      {specs.map((spec) => (
        <WireSegment key={spec.key} spec={spec} reducedMotion={reducedMotion} />
      ))}
    </svg>
  );
}
