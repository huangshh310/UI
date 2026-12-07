"use client";

/**
 * ReasoningEffort 硬件拨片与 OLED 点阵形态：
 * - rack：阳极氧化铝航空拨片控制台，玻璃宝石 LED + 错峰弹簧倾翻拨片 + 精密铆钉丝印
 * - matrix：黑曜石 20×5 OLED 流光点阵屏，60fps Canvas 扫掠波形与横向擦洗操控
 */
import { cn } from "@matt-ui/utils";
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { paintMatrixCanvas } from "./reasoning-effort-canvas.js";
import {
  createEffortSpring,
  observeCanvasBox,
  prefersReducedMotion,
  rgbCss,
  sampleEffortRgb,
  setupHidpiCanvas,
  stepSpring,
} from "./reasoning-effort-core-spring.js";
import type { ReasoningEffortLevel, ReasoningEffortOption } from "./reasoning-effort.types.js";
import { REASONING_EFFORT_FOCUS_RING } from "./reasoning-effort.variants.js";

const RACK_NUMERALS = ["I", "II", "III", "IV"] as const;

const RackRockerHardware = ({
  engaged,
  delayMs,
  ledRgb,
}: {
  engaged: boolean;
  delayMs: number;
  ledRgb: [number, number, number];
}) => (
  <>
    <span
      aria-hidden="true"
      style={
        engaged
          ? {
              backgroundColor: rgbCss(ledRgb),
              boxShadow: `0 0 10px ${rgbCss(ledRgb, 0.9)}, inset 0 1px 1px rgba(255,255,255,0.65)`,
              transitionDelay: `${delayMs}ms`,
            }
          : { transitionDelay: `${delayMs}ms` }
      }
      className="size-2.5 rounded-full bg-black/20 transition-[background-color,box-shadow] duration-200 dark:bg-white/15"
    />
    <span
      aria-hidden="true"
      className="relative flex h-12 w-9 items-center justify-center rounded-lg border border-solid border-black/15 bg-[#12141c] p-1 shadow-[inset_0_3px_6px_rgba(0,0,0,0.65)] dark:border-white/10 dark:bg-[#090b10]"
    >
      <span
        style={{ transitionDelay: `${delayMs}ms` }}
        className={cn(
          "flex h-6 w-full flex-col items-center justify-center gap-0.5 rounded-[5px] border border-solid transition-transform duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none",
          engaged
            ? "-translate-y-2 border-white/60 bg-[linear-gradient(180deg,#ffffff_0%,#d8dce6_100%)] shadow-[0_6px_10px_-3px_rgba(0,0,0,0.65)] dark:border-white/35 dark:bg-[linear-gradient(180deg,#444a5e_0%,#252936_100%)]"
            : "translate-y-2 border-white/15 bg-[linear-gradient(180deg,#2d313e_0%,#1c1f29_100%)] opacity-85",
        )}
      >
        <span className="h-[1px] w-3.5 rounded-full bg-black/30 dark:bg-white/40" />
        <span className="h-[1px] w-3.5 rounded-full bg-black/30 dark:bg-white/40" />
      </span>
    </span>
  </>
);

const RackBevelToggle = ({
  opt,
  idx,
  count,
  activeIdx,
  disabled,
  onSelect,
}: {
  opt: ReasoningEffortOption;
  idx: number;
  count: number;
  activeIdx: number;
  disabled: boolean;
  onSelect: () => void;
}) => {
  const active = idx === activeIdx;
  const engaged = idx <= activeIdx;
  const ledRgb = sampleEffortRgb(idx, count);
  const delayMs = engaged ? idx * 32 : Math.max(0, count - 1 - idx) * 24;

  return (
    <button
      type="button"
      aria-label={`阶段 ${RACK_NUMERALS[idx] ?? idx + 1}：${opt.label}`}
      aria-pressed={active}
      data-engaged={engaged ? "true" : "false"}
      disabled={disabled}
      onClick={onSelect}
      className={cn(
        `group/toggle flex cursor-pointer flex-col items-center gap-2 rounded-xl border border-solid px-2 py-2.5 font-sans transition-colors duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
        "border-black/[0.08] bg-black/[0.03] hover:bg-black/[0.06] dark:border-white/[0.08] dark:bg-white/[0.03] dark:hover:bg-white/[0.06]",
      )}
    >
      <RackRockerHardware engaged={engaged} delayMs={delayMs} ledRgb={ledRgb} />
      <span className="flex flex-col items-center gap-0.5">
        <span className="font-mono text-[10px] font-semibold text-muted-foreground">
          {RACK_NUMERALS[idx] ?? idx + 1}
        </span>
        <span className="text-[11px] font-semibold text-foreground">{opt.label}</span>
      </span>
    </button>
  );
};

export interface ReasoningTactileProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

export const ReasoningEffortRack = (p: ReasoningTactileProps) => {
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const opt = p.options[activeIdx] ?? p.options[0]!;
  const rgb = sampleEffortRgb(activeIdx, p.options.length);

  return (
    <div className="flex w-full max-w-[356px] flex-col gap-3 rounded-2xl border border-solid border-black/12 bg-[linear-gradient(180deg,#f7f8fb_0%,#e7eaf1_100%)] p-3.5 shadow-[0_18px_40px_-18px_rgba(15,23,42,0.28),inset_0_1px_0_rgba(255,255,255,0.95)] dark:border-white/12 dark:bg-[linear-gradient(180deg,#232631_0%,#151720_100%)] dark:shadow-[0_22px_48px_-18px_rgba(0,0,0,0.8),inset_0_1px_0_rgba(255,255,255,0.12)]">
      <div className="flex items-center justify-between px-1 font-mono text-[10.5px] tabular-nums">
        <span className="inline-flex items-center gap-1.5 font-semibold text-foreground">
          <span
            aria-hidden="true"
            style={{ backgroundColor: rgbCss(rgb), boxShadow: `0 0 8px ${rgbCss(rgb, 0.8)}` }}
            className="size-1.5 rounded-full"
          />
          STAGE 0{activeIdx + 1}/0{p.options.length}
        </span>
        <span className="text-muted-foreground">
          {opt.label} · {opt.tokenBudget ?? "—"} · {opt.latency}
        </span>
      </div>
      <div className="grid grid-cols-4 gap-2">
        {p.options.map((item, idx) => (
          <RackBevelToggle
            key={item.value}
            opt={item}
            idx={idx}
            count={p.options.length}
            activeIdx={activeIdx}
            disabled={p.disabled}
            onSelect={() => p.onSelect(item.value)}
          />
        ))}
      </div>
    </div>
  );
};

const useMatrixLoop = (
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
    const box = observeCanvasBox(canvas, 344, 78);
    let raf = 0;
    let last = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      stepSpring(springRef.current, dt, 240, 22, reduced);
      const { w, h } = box.get();
      const ctx = setupHidpiCanvas(canvas, w, h);
      if (ctx) paintMatrixCanvas(ctx, w, h, springRef.current.value, count, now / 1000, reduced);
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

const MatrixZoneStrip = ({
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
  <div className="grid grid-cols-4 border-t border-solid border-white/[0.08] bg-[#10131c]">
    {options.map((item, idx) => {
      const active = idx === activeIdx;
      return (
        <button
          key={item.value}
          type="button"
          aria-label={`${item.label} ${item.tokenBudget ?? item.latency}`}
          aria-pressed={active}
          data-engaged={idx <= activeIdx ? "true" : "false"}
          disabled={disabled}
          onClick={() => onSelect(item.value)}
          className={cn(
            `flex cursor-pointer flex-col items-center gap-0.5 border-0 border-r border-solid border-white/[0.06] bg-transparent px-2 py-2 font-mono transition-colors last:border-r-0 disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
            active
              ? "bg-white/[0.09] text-white"
              : "text-[#b6bdd2] hover:bg-white/[0.04] hover:text-white",
          )}
        >
          <span className="text-[11px] font-medium">{item.label}</span>
          <span className="text-[9.5px] text-[#a5adc4] tabular-nums">
            {item.tokenBudget ?? item.latency}
          </span>
        </button>
      );
    })}
  </div>
);

const MatrixTickerBar = ({
  activeIdx,
  opt,
  rgb,
}: {
  activeIdx: number;
  opt: ReasoningEffortOption;
  rgb: [number, number, number];
}) => (
  <div className="flex items-center justify-between border-b border-solid border-white/[0.08] px-4 py-2.5 font-mono text-[10.5px] tabular-nums">
    <span className="inline-flex items-center gap-2 font-medium text-white">
      <span
        aria-hidden="true"
        style={{ backgroundColor: rgbCss(rgb), boxShadow: `0 0 8px ${rgbCss(rgb, 0.9)}` }}
        className="size-1.5 rounded-full"
      />
      EFFORT // 0{activeIdx + 1} {opt.label}
    </span>
    <span className="text-[#b8bfd4]">
      {opt.tokenBudget ?? "—"} · {opt.latency}
    </span>
  </div>
);

const MatrixScrubCanvas = (p: ReasoningTactileProps & { activeIdx: number }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrubbing, setScrubbing] = useState(false);
  useMatrixLoop(canvasRef, p.activeIdx, p.options.length);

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
        "relative h-[80px] w-full touch-none bg-[radial-gradient(circle_at_50%_100%,rgba(124,94,228,0.12),transparent_70%)] select-none",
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

export const ReasoningEffortMatrix = (p: ReasoningTactileProps) => {
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const opt = p.options[activeIdx] ?? p.options[0]!;

  return (
    <div className="w-full max-w-[376px] overflow-hidden rounded-2xl border border-solid border-white/12 bg-[#0b0d13] shadow-[0_22px_48px_-18px_rgba(15,23,42,0.58),inset_0_1px_0_rgba(255,255,255,0.12)]">
      <MatrixTickerBar
        activeIdx={activeIdx}
        opt={opt}
        rgb={sampleEffortRgb(activeIdx, p.options.length)}
      />
      <MatrixScrubCanvas {...p} activeIdx={activeIdx} />
      <MatrixZoneStrip
        options={p.options}
        activeIdx={activeIdx}
        disabled={p.disabled}
        onSelect={p.onSelect}
      />
    </div>
  );
};
