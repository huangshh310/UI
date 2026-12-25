import { motion } from "motion/react";
import { type RefObject, useEffect, useId, useState } from "react";
import { FALLBACK_WIRE_COORDS } from "./confidence-gate.a-model.js";
import type { ConfidenceGateRoute, ConfidenceGateWireCoords } from "./confidence-gate.types.js";
import { CGT_COLORS } from "./confidence-gate.variants.js";

export interface WireAnchorRefs {
  stageRef: RefObject<HTMLElement | null>;
  leftRef: RefObject<HTMLElement | null>;
  midRef: RefObject<HTMLElement | null>;
  autoRef: RefObject<HTMLElement | null>;
  humanRef: RefObject<HTMLElement | null>;
}

const readCoords = ({
  stageRef,
  leftRef,
  midRef,
  autoRef,
  humanRef,
}: WireAnchorRefs): ConfidenceGateWireCoords | null => {
  const stage = stageRef.current;
  const left = leftRef.current;
  const mid = midRef.current;
  const auto = autoRef.current;
  const human = humanRef.current;
  if (!stage || !left || !mid || !auto || !human) return null;
  const s = stage.getBoundingClientRect();
  if (s.width <= 0 || s.height <= 0) return null;
  const l = left.getBoundingClientRect();
  const m = mid.getBoundingClientRect();
  const a = auto.getBoundingClientRect();
  const h = human.getBoundingClientRect();
  const midY = m.top - s.top + m.height / 2;
  return {
    width: Math.round(s.width),
    height: Math.round(s.height),
    leftOutX: Math.round(l.right - s.left),
    leftOutY: Math.round(l.top - s.top + l.height / 2),
    midInX: Math.round(m.left - s.left),
    midInY: Math.round(midY),
    midOutX: Math.round(m.right - s.left),
    midOutTopY: Math.round(midY - 6),
    midOutBottomY: Math.round(midY + 6),
    autoInX: Math.round(a.left - s.left),
    autoInY: Math.round(a.top - s.top + a.height / 2),
    humanInX: Math.round(h.left - s.left),
    humanInY: Math.round(h.top - s.top + h.height / 2),
  };
};

const sameCoords = (a: ConfidenceGateWireCoords, b: ConfidenceGateWireCoords): boolean =>
  a.width === b.width &&
  a.height === b.height &&
  a.leftOutX === b.leftOutX &&
  a.midInX === b.midInX &&
  a.midOutX === b.midOutX &&
  a.autoInX === b.autoInX &&
  a.autoInY === b.autoInY &&
  a.humanInY === b.humanInY;

export function useGateWireCoords({
  stageRef,
  leftRef,
  midRef,
  autoRef,
  humanRef,
}: WireAnchorRefs): ConfidenceGateWireCoords {
  const [coords, setCoords] = useState<ConfidenceGateWireCoords>(FALLBACK_WIRE_COORDS);

  useEffect(() => {
    const refs = { stageRef, leftRef, midRef, autoRef, humanRef };
    const update = () => {
      const next = readCoords(refs);
      if (next) setCoords((prev) => (sameCoords(prev, next) ? prev : next));
    };
    const rafId = window.requestAnimationFrame(update);
    const observer = typeof ResizeObserver !== "undefined" ? new ResizeObserver(update) : undefined;
    for (const el of [
      stageRef.current,
      leftRef.current,
      midRef.current,
      autoRef.current,
      humanRef.current,
    ]) {
      if (el) observer?.observe(el);
    }
    window.addEventListener("resize", update);
    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [stageRef, leftRef, midRef, autoRef, humanRef]);

  return coords;
}

const buildElbowPath = (x1: number, y1: number, x2: number, y2: number): string => {
  const dy = y2 - y1;
  if (Math.abs(dy) < 2) return `M ${x1} ${y1} H ${x2}`;
  const midX = (x1 + x2) / 2;
  const dirY = dy > 0 ? 1 : -1;
  const r = Math.min(8, Math.abs(x2 - x1) / 4, Math.abs(dy) / 2);
  return `M ${x1} ${y1} H ${midX - r} Q ${midX} ${y1} ${midX} ${y1 + dirY * r} V ${y2 - dirY * r} Q ${midX} ${y2} ${midX + r} ${y2} H ${x2}`;
};

interface GateWireLineProps {
  slot: string;
  d: string;
  active: boolean;
  dashed?: boolean;
  gradId: string;
  reducedMotion: boolean;
}

function GateWireLine({ slot, d, active, dashed, gradId, reducedMotion }: GateWireLineProps) {
  return (
    <g data-slot={slot} data-active={active ? "true" : "false"}>
      <path
        d={d}
        fill="none"
        stroke={active ? CGT_COLORS.blue : CGT_COLORS.wireIdle}
        strokeWidth={1.5}
        strokeLinecap="round"
        strokeDasharray={dashed ? "4 4" : undefined}
        opacity={active ? 0.72 : 0.65}
      />
      {active && !reducedMotion ? (
        <motion.path
          data-slot="cgt-pulse"
          d={d}
          fill="none"
          stroke={`url(#${gradId})`}
          strokeWidth={2.25}
          strokeLinecap="round"
          initial={{ pathLength: 0.24, pathOffset: 0, opacity: 0.9 }}
          animate={{ pathOffset: [0, 0.76], opacity: [0.3, 1, 0.25] }}
          transition={{ duration: 1.5, ease: "linear", repeat: Number.POSITIVE_INFINITY }}
        />
      ) : null}
    </g>
  );
}

interface GatePortProps {
  cx: number;
  cy: number;
  active: boolean;
}

function GatePort({ cx, cy, active }: GatePortProps) {
  return (
    <circle
      data-slot="cgt-port"
      cx={cx}
      cy={cy}
      r={3.25}
      fill="var(--ui-card)"
      stroke={active ? CGT_COLORS.blue : CGT_COLORS.wireIdle}
      strokeWidth={1.5}
    />
  );
}

function GateWireDefs({ gradId, coords }: { gradId: string; coords: ConfidenceGateWireCoords }) {
  return (
    <defs>
      <linearGradient
        id={gradId}
        gradientUnits="userSpaceOnUse"
        x1={coords.leftOutX}
        y1={coords.midInY}
        x2={coords.autoInX}
        y2={coords.midInY}
      >
        <stop offset="0%" stopColor={CGT_COLORS.blue} stopOpacity={0.35} />
        <stop offset="50%" stopColor={CGT_COLORS.blue} stopOpacity={1} />
        <stop offset="100%" stopColor={CGT_COLORS.blue} stopOpacity={0.45} />
      </linearGradient>
    </defs>
  );
}

function GatePortGroup({
  coords,
  autoActive,
  humanActive,
}: {
  coords: ConfidenceGateWireCoords;
  autoActive: boolean;
  humanActive: boolean;
}) {
  return (
    <>
      <GatePort cx={coords.leftOutX} cy={coords.leftOutY} active />
      <GatePort cx={coords.midInX} cy={coords.midInY} active />
      <GatePort cx={coords.midOutX} cy={coords.midOutTopY} active={autoActive} />
      <GatePort cx={coords.autoInX} cy={coords.autoInY} active={autoActive} />
      <GatePort cx={coords.midOutX} cy={coords.midOutBottomY} active={humanActive} />
      <GatePort cx={coords.humanInX} cy={coords.humanInY} active={humanActive} />
    </>
  );
}

const buildWirePaths = (c: ConfidenceGateWireCoords) => ({
  inPath: `M ${c.leftOutX} ${c.leftOutY} H ${c.midInX}`,
  autoPath: buildElbowPath(c.midOutX, c.midOutTopY, c.autoInX, c.autoInY),
  humanPath: buildElbowPath(c.midOutX, c.midOutBottomY, c.humanInX, c.humanInY),
});

export interface ConfidenceGateWiresProps {
  coords: ConfidenceGateWireCoords;
  latestRoute: ConfidenceGateRoute;
  reducedMotion: boolean;
}

export function ConfidenceGateWires({
  coords,
  latestRoute,
  reducedMotion,
}: ConfidenceGateWiresProps) {
  const uid = useId();
  const gradId = `${uid.replace(/[^a-zA-Z0-9_-]/g, "")}-pulse-grad`;
  const autoActive = latestRoute === "auto";
  const humanActive = latestRoute === "human";
  const { inPath, autoPath, humanPath } = buildWirePaths(coords);

  return (
    <svg
      aria-hidden="true"
      data-slot="cgt-wires"
      viewBox={`0 0 ${coords.width} ${coords.height}`}
      className="pointer-events-none absolute inset-0 z-0 h-full w-full overflow-visible @max-[760px]/cgt:hidden"
    >
      <GateWireDefs gradId={gradId} coords={coords} />
      <GateWireLine
        slot="cgt-wire-in"
        d={inPath}
        active
        gradId={gradId}
        reducedMotion={reducedMotion}
      />
      <GateWireLine
        slot="cgt-wire-auto"
        d={autoPath}
        active={autoActive}
        gradId={gradId}
        reducedMotion={reducedMotion}
      />
      <GateWireLine
        slot="cgt-wire-human"
        d={humanPath}
        active={humanActive}
        dashed
        gradId={gradId}
        reducedMotion={reducedMotion}
      />
      <GatePortGroup coords={coords} autoActive={autoActive} humanActive={humanActive} />
    </svg>
  );
}
