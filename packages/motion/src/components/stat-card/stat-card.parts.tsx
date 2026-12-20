"use client";

import { cn } from "@matt-ui/utils";
import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useId, useRef, useState } from "react";
import { defaultStatFormat } from "./stat-card.model.js";
import type { StatSparklinePoint, StatSparklineProps } from "./stat-card.types.js";

export function useRollingNumber(target: number, reducedMotion: boolean): number {
  const [display, setDisplay] = useState(target);
  const fromRef = useRef(target);

  useEffect(() => {
    const startVal = fromRef.current;
    fromRef.current = target;
    if (reducedMotion || Math.abs(startVal - target) < 1e-6) {
      const id = requestAnimationFrame(() => setDisplay(target));
      return () => cancelAnimationFrame(id);
    }
    const ctrl = animate(startVal, target, {
      duration: 0.48,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setDisplay(latest),
    });
    return () => ctrl.stop();
  }, [target, reducedMotion]);

  return display;
}

function buildAreaPaths(data: readonly StatSparklinePoint[], w: number, h: number) {
  if (data.length === 0) return { line: "", area: "", coords: [] as { x: number; y: number }[] };
  const vals = data.map((d) => d.value);
  const min = Math.min(...vals);
  const max = Math.max(...vals);
  const span = Math.max(1e-6, max - min);
  const coords = data.map((d, i) => ({
    x: data.length === 1 ? w / 2 : (i / (data.length - 1)) * w,
    y: 5 + (1 - (d.value - min) / span) * (h - 10),
  }));
  const line = coords
    .map((c, i) => `${i === 0 ? "M" : "L"}${c.x.toFixed(1)},${c.y.toFixed(1)}`)
    .join(" ");
  return { line, area: `${line} L${w},${h} L0,${h} Z`, coords };
}

const BarSparkline = ({
  data,
  color,
  activeIdx,
  reducedMotion,
  onHover,
}: {
  data: readonly StatSparklinePoint[];
  color: string;
  activeIdx: number;
  reducedMotion: boolean;
  onHover: (idx: number) => void;
}) => {
  const max = Math.max(1e-6, ...data.map((d) => d.value));
  const dense = data.length > 12;
  return (
    <div className={cn("flex h-10 w-full items-end", dense ? "gap-[2px]" : "gap-1")}>
      {data.map((pt, idx) => (
        <motion.span
          key={`${data.length}-${pt.label}-${idx}`}
          initial={reducedMotion ? false : { scaleY: 0 }}
          animate={{ scaleY: 1 }}
          transition={
            reducedMotion
              ? { duration: 0 }
              : { duration: 0.45, delay: Math.min(0.35, idx * 0.015), ease: [0.22, 1, 0.36, 1] }
          }
          onMouseEnter={() => onHover(idx)}
          style={{
            height: `${Math.max(14, (pt.value / max) * 100)}%`,
            backgroundColor: color,
            transformOrigin: "bottom",
            opacity: activeIdx >= 0 && activeIdx !== idx ? 0.32 : 1,
          }}
          className={cn("flex-1 transition-opacity", dense ? "rounded-[1.5px]" : "rounded-[3px]")}
        />
      ))}
    </div>
  );
};

const AreaSparklinePaths = ({
  area,
  line,
  color,
  gradId,
  animKey,
  reducedMotion,
}: {
  area: string;
  line: string;
  color: string;
  gradId: string;
  animKey: string;
  reducedMotion: boolean;
}) => (
  <>
    {area && (
      <motion.path
        key={`area-${animKey}`}
        d={area}
        fill={`url(#${gradId})`}
        initial={reducedMotion ? false : { opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.45 }}
      />
    )}
    {line && (
      <motion.path
        key={`line-${animKey}`}
        d={line}
        fill="none"
        stroke={color}
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reducedMotion ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
      />
    )}
  </>
);

const AreaSparklineHoverOverlay = ({
  coords,
  dot,
  color,
  hitW,
  onHover,
}: {
  coords: { x: number; y: number }[];
  dot?: { x: number; y: number };
  color: string;
  hitW: number;
  onHover: (idx: number) => void;
}) => (
  <>
    {dot && (
      <g>
        <line
          x1={dot.x}
          y1={0}
          x2={dot.x}
          y2={40}
          stroke={color}
          strokeOpacity="0.35"
          strokeDasharray="2 2"
        />
        <circle
          cx={dot.x}
          cy={dot.y}
          r="3.5"
          fill={color}
          stroke="var(--ui-card)"
          strokeWidth="1.5"
        />
      </g>
    )}
    {coords.map((c, idx) => (
      <rect
        key={idx}
        x={c.x - hitW / 2}
        y={0}
        width={hitW}
        height={40}
        fill="transparent"
        onMouseEnter={() => onHover(idx)}
      />
    ))}
  </>
);

interface AreaSvgProps {
  data: readonly StatSparklinePoint[];
  color: string;
  activeIdx: number;
  gradId: string;
  reducedMotion: boolean;
  onHover: (idx: number) => void;
}

const AreaSparklineSvg = ({
  data,
  color,
  activeIdx,
  gradId,
  reducedMotion,
  onHover,
}: AreaSvgProps) => {
  const { line, area, coords } = buildAreaPaths(data, 200, 40);
  const dot = activeIdx >= 0 ? coords[activeIdx] : undefined;
  const hitW = coords.length > 0 ? 200 / coords.length : 200;
  return (
    <svg
      viewBox="0 0 200 40"
      preserveAspectRatio="none"
      className="block h-10 w-full overflow-visible"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.18" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <AreaSparklinePaths
        area={area}
        line={line}
        color={color}
        gradId={gradId}
        animKey={`${data.length}-${data[0]?.value}`}
        reducedMotion={reducedMotion}
      />
      <AreaSparklineHoverOverlay
        coords={coords}
        dot={dot}
        color={color}
        hitW={hitW}
        onHover={onHover}
      />
    </svg>
  );
};

function resolveSparklineIdx(
  activeIndex: number | undefined,
  innerIdx: number,
  len: number,
): number {
  const idx = activeIndex ?? innerIdx;
  return idx >= 0 && len > 0 ? Math.min(len - 1, idx) : -1;
}

export function StatSparkline({
  data,
  variant = "area",
  color = "var(--ui-trail)",
  formatValue = defaultStatFormat,
  activeIndex,
  onActiveIndexChange,
  ariaLabel = "趋势迷你图",
  className,
}: StatSparklineProps) {
  const gradId = `sc-grad-${useId()}`;
  const reducedMotion = Boolean(useReducedMotion());
  const [innerIdx, setInnerIdx] = useState(-1);
  const clampedIdx = resolveSparklineIdx(activeIndex, innerIdx, data.length);
  const active = clampedIdx >= 0 ? data[clampedIdx] : undefined;
  const setHover = (next: number) => {
    if (activeIndex === undefined) setInnerIdx(next);
    onActiveIndexChange?.(next);
  };

  return (
    <figure aria-label={ariaLabel} className={cn("relative m-0 w-full", className)}>
      <div onMouseLeave={() => setHover(-1)}>
        {variant === "bar" ? (
          <BarSparkline
            data={data}
            color={color}
            activeIdx={clampedIdx}
            reducedMotion={reducedMotion}
            onHover={setHover}
          />
        ) : (
          <AreaSparklineSvg
            data={data}
            color={color}
            activeIdx={clampedIdx}
            gradId={gradId}
            reducedMotion={reducedMotion}
            onHover={setHover}
          />
        )}
      </div>
      {active && (
        <figcaption className="pointer-events-none absolute -top-6 right-0 z-10 rounded-md bg-foreground px-1.5 py-0.5 text-[11px] font-medium text-background shadow-sm">
          {formatValue(active.value)} · {active.label}
        </figcaption>
      )}
    </figure>
  );
}
