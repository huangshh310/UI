"use client";

/**
 * ReasoningEffort 60fps 仪器表现形态：
 * - spectrum：黑曜石声学共振频谱台（24 段 60fps Canvas 谐波能量柱 + 峰值浮标 + 横向擦洗交互）
 * - orbit：深空星轨引力仪（60fps 持续公转拖尾卫星 + 弹簧能级星环 + 垂直磁吸轨）
 */
import { cn } from "@matt-ui/utils";
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { paintOrbitCanvas, paintSpectrumCanvas } from "./reasoning-effort-canvas.js";
import {
  createEffortSpring,
  observeCanvasBox,
  orbitIndexFromPointer,
  prefersReducedMotion,
  rgbCss,
  sampleEffortRgb,
  setupHidpiCanvas,
  stepSpring,
} from "./reasoning-effort-core-spring.js";
import type { ReasoningEffortLevel, ReasoningEffortOption } from "./reasoning-effort.types.js";
import { REASONING_EFFORT_FOCUS_RING } from "./reasoning-effort.variants.js";

const useSpectrumLoop = (
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  targetIdx: number,
  count: number,
) => {
  const springRef = useRef(createEffortSpring(targetIdx));

  useEffect(() => {
    springRef.current.target = targetIdx;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = prefersReducedMotion();
    const box = observeCanvasBox(canvas, 340, 86);
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stepSpring(springRef.current, dt, 240, 21, reduced);
      const { w, h } = box.get();
      const ctx = setupHidpiCanvas(canvas, w, h);
      if (ctx) paintSpectrumCanvas(ctx, w, h, springRef.current.value, count, now / 1000, reduced);
      if (!reduced) raf = window.requestAnimationFrame(tick);
    };

    tick(last);
    if (!reduced) raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      box.disconnect();
    };
  }, [canvasRef, targetIdx, count]);
};

export interface ReasoningExpressiveProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

interface SpectrumStripProps {
  options: ReasoningEffortOption[];
  activeIdx: number;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const SpectrumTouchStrip = ({ options, activeIdx, disabled, onSelect }: SpectrumStripProps) => {
  const accent = sampleEffortRgb(activeIdx, options.length);
  return (
    <div className="relative grid grid-cols-4 border-t border-solid border-white/10 bg-[#0c0e14]">
      <span
        aria-hidden="true"
        style={{
          width: `${100 / Math.max(1, options.length)}%`,
          transform: `translateX(${activeIdx * 100}%)`,
          backgroundColor: rgbCss(accent),
          boxShadow: `0 0 12px ${rgbCss(accent, 0.85)}`,
        }}
        className="pointer-events-none absolute top-0 left-0 h-[2px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none"
      />
      {options.map((opt, idx) => {
        const active = idx === activeIdx;
        return (
          <button
            key={opt.value}
            type="button"
            aria-label={`${opt.label} ${opt.tokenBudget ?? opt.latency}`}
            aria-pressed={active}
            data-engaged={idx <= activeIdx ? "true" : "false"}
            disabled={disabled}
            onClick={() => onSelect(opt.value)}
            className={cn(
              `flex cursor-pointer flex-col items-center gap-0.5 border-0 border-r border-solid border-white/[0.06] bg-transparent px-2 py-2.5 font-sans transition-colors last:border-r-0 disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
              active
                ? "bg-white/[0.06] text-white"
                : "text-[#b6bdd2] hover:bg-white/[0.03] hover:text-white",
            )}
          >
            <span className="text-[11.5px] font-medium">{opt.label}</span>
            <span className="font-mono text-[10px] text-[#a5adc4] tabular-nums">
              {opt.tokenBudget ?? opt.latency}
            </span>
          </button>
        );
      })}
    </div>
  );
};

const SpectrumScrubCanvas = (p: ReasoningExpressiveProps & { activeIdx: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrubbing, setScrubbing] = useState(false);
  useSpectrumLoop(canvasRef, p.activeIdx, p.options.length);

  const pickByX = (e: ReactPointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const ratio = Math.min(0.999, Math.max(0, (e.clientX - rect.left) / Math.max(1, rect.width)));
    const next = p.options[Math.floor(ratio * p.options.length)]?.value;
    if (next && next !== p.current) p.onSelect(next);
  };

  return (
    <div
      onPointerDown={(e) => {
        if (p.disabled) return;
        e.currentTarget.setPointerCapture?.(e.pointerId);
        setScrubbing(true);
        pickByX(e);
      }}
      onPointerMove={(e) => scrubbing && pickByX(e)}
      onPointerUp={() => setScrubbing(false)}
      onPointerCancel={() => setScrubbing(false)}
      className={cn(
        "relative h-[88px] w-full touch-none select-none",
        p.disabled
          ? "cursor-not-allowed opacity-50"
          : scrubbing
            ? "cursor-grabbing"
            : "cursor-ew-resize",
      )}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="block size-full" />
    </div>
  );
};

export const ReasoningEffortSpectrum = (p: ReasoningExpressiveProps) => {
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const opt = p.options[activeIdx] ?? p.options[0]!;

  return (
    <div className="w-full max-w-[376px] overflow-hidden rounded-2xl border border-solid border-white/12 bg-[linear-gradient(180deg,#161923_0%,#0f1118_100%)] shadow-[0_22px_48px_-18px_rgba(15,23,42,0.55),inset_0_1px_0_rgba(255,255,255,0.12)]">
      <div className="flex items-center justify-between px-4 pt-3 pb-1 text-[11px]">
        <span className="font-mono tracking-wider text-[#b6bdd2] uppercase">RESONANCE EQ</span>
        <span className="font-mono text-white tabular-nums">
          {opt.label} · {opt.tokenBudget ?? "—"} · {opt.latency}
        </span>
      </div>
      <SpectrumScrubCanvas {...p} activeIdx={activeIdx} />
      <SpectrumTouchStrip
        options={p.options}
        activeIdx={activeIdx}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};

const useOrbitLoop = (canvasRef: React.RefObject<HTMLCanvasElement | null>, targetIdx: number) => {
  const springRef = useRef(createEffortSpring(targetIdx));

  useEffect(() => {
    springRef.current.target = targetIdx;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const reduced = prefersReducedMotion();
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stepSpring(springRef.current, dt, 220, 20, reduced);
      const ctx = setupHidpiCanvas(canvas, 156, 156);
      if (ctx) paintOrbitCanvas(ctx, 156, springRef.current.value, now / 1000, reduced);
      if (!reduced) raf = window.requestAnimationFrame(tick);
    };

    tick(last);
    if (!reduced) raf = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(raf);
  }, [canvasRef, targetIdx]);
};

const OrbitNotchRail = ({
  options,
  activeIdx,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => (
  <div className="flex w-full min-w-0 flex-1 flex-col gap-1">
    {options.map((opt, idx) => {
      const active = idx === activeIdx;
      const rgb = sampleEffortRgb(idx, options.length);
      return (
        <button
          key={opt.value}
          type="button"
          aria-pressed={active}
          disabled={disabled}
          onClick={() => onSelect(opt.value)}
          className={cn(
            `relative flex w-full cursor-pointer items-center justify-between gap-2 overflow-hidden rounded-xl border border-solid px-3 py-2 text-left font-sans transition-[background-color,border-color] duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
            active
              ? "border-white/18 bg-white/[0.09] text-white"
              : "border-transparent bg-transparent text-[#b6bdd2] hover:bg-white/[0.04] hover:text-white",
          )}
        >
          <span
            aria-hidden="true"
            style={{
              backgroundColor: active ? rgbCss(rgb) : "rgba(255,255,255,0.16)",
              boxShadow: active ? `0 0 10px ${rgbCss(rgb, 0.9)}` : undefined,
            }}
            className="h-4 w-1 shrink-0 rounded-full transition-colors"
          />
          <span className="inline-flex min-w-0 flex-1 items-center gap-2">
            <span className="font-mono text-[10px] text-[#b6bdd2] tabular-nums">0{idx + 1}</span>
            <span className="text-xs font-medium text-white">{opt.label}</span>
          </span>
          <span className="font-mono text-[10.5px] text-[#c2c8dc] tabular-nums">
            {opt.tokenBudget ?? "—"} · {opt.latency}
          </span>
        </button>
      );
    })}
  </div>
);

export const ReasoningEffortOrbit = (p: ReasoningExpressiveProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  useOrbitLoop(canvasRef, activeIdx);

  const pickOrbit = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (p.disabled) return;
    const idx = orbitIndexFromPointer(
      e.currentTarget.getBoundingClientRect(),
      e.clientX,
      e.clientY,
      p.options.length,
    );
    const next = p.options[idx]?.value;
    if (next && next !== p.current) p.onSelect(next);
  };

  return (
    <div className="flex w-full max-w-[404px] flex-col items-center gap-4 rounded-2xl border border-solid border-white/12 bg-[radial-gradient(circle_at_24%_50%,#191d2b_0%,#0c0e15_70%)] p-4 shadow-[0_22px_48px_-18px_rgba(15,23,42,0.58),inset_0_1px_0_rgba(255,255,255,0.12)] sm:flex-row">
      <div className="flex flex-col items-center gap-1">
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          onPointerDown={pickOrbit}
          className={cn(
            "block size-[156px] shrink-0",
            p.disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer",
          )}
        />
        <span className="font-mono text-[10px] tracking-widest text-[#b6bdd2] uppercase tabular-nums">
          ORBIT 0{activeIdx + 1} / 0{p.options.length}
        </span>
      </div>
      <OrbitNotchRail
        options={p.options}
        activeIdx={activeIdx}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};
