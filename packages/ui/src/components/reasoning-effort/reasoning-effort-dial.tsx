"use client";

/**
 * ReasoningEffort dial 形态：
 * 悬浮于画布的阳极氧化金属旋钮与黑曜石 OLED 核心，基于 60fps 阻尼弹簧同步驱动
 * 连续光弧（stroke-dashoffset）、刻度亮度与旋钮指针，支持圆周跟手拖拽与原生滑块键盘操控。
 */
import { cn } from "@matt-ui/utils";
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import {
  DIAL_ARC_LEN,
  DIAL_FULL_ARC,
  DIAL_MIN_DEG,
  DIAL_SPAN_DEG,
  DIAL_TICK_COUNT,
  createEffortSpring,
  dialPolar,
  dialPosFromPointer,
  prefersReducedMotion,
  rgbCss,
  sampleEffortRgb,
  stepSpring,
} from "./reasoning-effort-core-spring.js";
import type { ReasoningEffortLevel, ReasoningEffortOption } from "./reasoning-effort.types.js";
import { useEffortLabels } from "./reasoning-effort.labels.js";
import { REASONING_EFFORT_FOCUS_RING } from "./reasoning-effort.variants.js";

const useDialSpring = (targetIdx: number, dragPos: number | null) => {
  const [pos, setPos] = useState(targetIdx);
  const springRef = useRef(createEffortSpring(targetIdx));
  const dragRef = useRef(false);
  const rafRef = useRef(0);
  const lastRef = useRef(0);

  useEffect(() => {
    const s = springRef.current;
    s.target = dragPos ?? targetIdx;
    dragRef.current = dragPos !== null;
    if (rafRef.current) return;
    const reduced = prefersReducedMotion();
    lastRef.current = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastRef.current) / 1000));
      lastRef.current = now;
      const dragging = dragRef.current;
      const settled = stepSpring(s, dt, dragging ? 420 : 250, dragging ? 32 : 21, reduced);
      setPos(s.value);
      rafRef.current = settled ? 0 : window.requestAnimationFrame(tick);
    };
    rafRef.current = window.requestAnimationFrame(tick);
  }, [targetIdx, dragPos]);

  useEffect(() => () => window.cancelAnimationFrame(rafRef.current), []);

  return pos;
};

const DialTickLines = ({
  activeDeg,
  accent,
}: {
  activeDeg: number;
  accent: [number, number, number];
}) => (
  <>
    {Array.from({ length: DIAL_TICK_COUNT }).map((_, i) => {
      const deg = DIAL_MIN_DEG + (i / (DIAL_TICK_COUNT - 1)) * DIAL_SPAN_DEG;
      const major = i % 12 === 0;
      const p1 = dialPolar(deg, major ? 74 : 76);
      const p2 = dialPolar(deg, major ? 82 : 80);
      const lit = deg <= activeDeg + 1;
      return (
        <line
          key={deg}
          x1={p1.x}
          y1={p1.y}
          x2={p2.x}
          y2={p2.y}
          strokeWidth={major ? 1.8 : 1}
          strokeLinecap="round"
          stroke={lit ? rgbCss(accent, major ? 1 : 0.75) : "rgba(255,255,255,0.2)"}
        />
      );
    })}
  </>
);

const DialGaugeRing = ({
  pos,
  count,
  accent,
}: {
  pos: number;
  count: number;
  accent: [number, number, number];
}) => {
  const ratio = count <= 1 ? 0 : Math.max(0, Math.min(1, pos / (count - 1)));
  const activeDeg = DIAL_MIN_DEG + ratio * DIAL_SPAN_DEG;
  const dashOffset = DIAL_ARC_LEN * (1 - ratio);

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 172 172"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      <path
        d={DIAL_FULL_ARC}
        fill="none"
        strokeWidth={4.5}
        strokeLinecap="round"
        className="stroke-white/10"
      />
      <path
        d={DIAL_FULL_ARC}
        fill="none"
        strokeWidth={4.5}
        strokeLinecap="round"
        stroke={rgbCss(accent)}
        strokeDasharray={DIAL_ARC_LEN}
        strokeDashoffset={dashOffset}
        style={{ filter: `drop-shadow(0 0 6px ${rgbCss(accent, 0.72)})` }}
      />
      <DialTickLines activeDeg={activeDeg} accent={accent} />
    </svg>
  );
};

const DialMachinedCap = ({
  deg,
  accent,
  opt,
}: {
  deg: number;
  accent: [number, number, number];
  opt: ReasoningEffortOption;
}) => (
  <div className="relative flex size-[104px] items-center justify-center rounded-full border border-solid border-white/15 bg-[conic-gradient(from_210deg,#2a2e3b,#171a23,#323747,#151821,#2a2e3b)] shadow-[0_14px_28px_-10px_rgba(0,0,0,0.8),inset_0_1px_1px_rgba(255,255,255,0.22)]">
    <span
      aria-hidden="true"
      style={{ transform: `rotate(${deg.toFixed(2)}deg)` }}
      className="pointer-events-none absolute inset-1.5 rounded-full"
    >
      <span
        style={{
          backgroundColor: rgbCss(accent),
          boxShadow: `0 0 10px ${rgbCss(accent, 0.9)}`,
        }}
        className="absolute top-1 left-1/2 h-3 w-1 -translate-x-1/2 rounded-full"
      />
    </span>
    <div className="flex size-[66px] flex-col items-center justify-center rounded-full border border-solid border-white/10 bg-[#0b0d13] shadow-[inset_0_2px_8px_rgba(0,0,0,0.85)]">
      <span className="text-xs font-semibold tracking-tight text-white">{opt.label}</span>
      <span className="font-mono text-[10px] text-[#c3c8da] tabular-nums">
        {opt.tokenBudget ?? opt.latency}
      </span>
    </div>
  </div>
);

interface DialDetentsProps {
  options: ReasoningEffortOption[];
  current: ReasoningEffortLevel;
  accent: [number, number, number];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const DialDetentPills = ({ options, current, accent, disabled, onSelect }: DialDetentsProps) => (
  <div className="inline-flex items-center gap-1 rounded-full border border-solid border-white/10 bg-[#12141c] p-1 shadow-[0_10px_24px_-12px_rgba(15,23,42,0.45)]">
    {options.map((item) => {
      const active = item.value === current;
      return (
        <button
          key={item.value}
          type="button"
          aria-pressed={active}
          disabled={disabled}
          onClick={() => onSelect(item.value)}
          style={active ? { boxShadow: `inset 0 0 0 1px ${rgbCss(accent, 0.55)}` } : undefined}
          className={cn(
            `inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 px-3 font-sans text-[11px] font-medium transition-colors duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
            active ? "bg-white/14 text-white" : "bg-transparent text-[#b8bfd4] hover:text-white",
          )}
        >
          <span>{item.label}</span>
        </button>
      );
    })}
  </div>
);

export interface ReasoningDialProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const DialHiddenRange = ({
  opt,
  activeIdx,
  options,
  disabled,
  onSelect,
}: {
  opt: ReasoningEffortOption;
  activeIdx: number;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => (
  <input
    type="range"
    aria-label={useEffortLabels().dial}
    aria-valuetext={`${opt.label} ${opt.tokenBudget ?? ""}`.trim()}
    min={0}
    max={Math.max(0, options.length - 1)}
    step={1}
    value={activeIdx}
    disabled={disabled}
    onChange={(e) => {
      const next = options[Number(e.target.value)]?.value;
      if (next) onSelect(next);
    }}
    className="pointer-events-none absolute inset-0 m-0 size-full appearance-none rounded-full opacity-0"
  />
);

interface DialSurfaceProps extends ReasoningDialProps {
  activeIdx: number;
  springPos: number;
  opt: ReasoningEffortOption;
  deg: number;
  accent: [number, number, number];
  dragPos: number | null;
  setDragPos: (next: number | null) => void;
}

const DialWheelSurface = (p: DialSurfaceProps) => {
  const updatePointer = (e: ReactPointerEvent<HTMLDivElement>) => {
    const nextPos = dialPosFromPointer(
      e.currentTarget.getBoundingClientRect(),
      e.clientX,
      e.clientY,
      p.options.length,
    );
    p.setDragPos(nextPos);
    const snapped = p.options[Math.round(nextPos)]?.value;
    if (snapped && snapped !== p.current) p.onSelect(snapped);
  };

  return (
    <div
      onPointerDown={(e) => {
        if (p.disabled) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        updatePointer(e);
      }}
      onPointerMove={(e) => p.dragPos !== null && updatePointer(e)}
      onPointerUp={() => p.setDragPos(null)}
      onPointerCancel={() => p.setDragPos(null)}
      className={cn(
        "relative flex size-[172px] touch-none items-center justify-center rounded-full border border-solid border-white/12 bg-[radial-gradient(circle_at_35%_25%,#222634,#0e1017_72%)] shadow-[0_22px_48px_-18px_rgba(15,23,42,0.55),inset_0_1px_1px_rgba(255,255,255,0.14)] select-none focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
        p.disabled
          ? "cursor-not-allowed opacity-50"
          : p.dragPos !== null
            ? "cursor-grabbing"
            : "cursor-grab",
      )}
    >
      <DialGaugeRing pos={p.springPos} count={p.options.length} accent={p.accent} />
      <DialMachinedCap deg={p.deg} accent={p.accent} opt={p.opt} />
      <DialHiddenRange
        opt={p.opt}
        activeIdx={p.activeIdx}
        options={p.options}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};

export const ReasoningEffortDial = (p: ReasoningDialProps) => {
  const [dragPos, setDragPos] = useState<number | null>(null);
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const springPos = useDialSpring(activeIdx, dragPos);
  const clampedIdx = Math.max(0, Math.min(p.options.length - 1, Math.round(springPos)));
  const opt = p.options[clampedIdx] ?? p.options[0]!;
  const ratio =
    p.options.length <= 1 ? 0 : Math.max(0, Math.min(1, springPos / (p.options.length - 1)));
  const deg = DIAL_MIN_DEG + ratio * DIAL_SPAN_DEG;
  const accent = sampleEffortRgb(springPos, p.options.length);

  return (
    <div className="flex flex-col items-center gap-4">
      <DialWheelSurface
        {...p}
        activeIdx={activeIdx}
        springPos={springPos}
        opt={opt}
        deg={deg}
        accent={accent}
        dragPos={dragPos}
        setDragPos={setDragPos}
      />
      <DialDetentPills
        options={p.options}
        current={p.current}
        accent={accent}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};
