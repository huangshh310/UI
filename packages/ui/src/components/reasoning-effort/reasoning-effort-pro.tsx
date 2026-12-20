"use client";

/**
 * ReasoningEffort 高质感扩展形态：
 * - segmented：带实测滑块胶囊的精密分段器
 * - icon：极简圆钮点击循环切换 + 悬浮读数微胶囊
 * - budget：思考预算遥测卡（内置步进滑块 + 实时思考量与等待时长读数）
 */
import { cn } from "@matt-ui/utils";
import { type KeyboardEvent as ReactKeyboardEvent, useEffect, useRef, useState } from "react";
import { handleRadioArrowKey } from "./reasoning-effort-core-spring.js";
import { ReasoningSignalBars } from "./reasoning-effort-popover.js";
import type { ReasoningEffortLevel, ReasoningEffortOption } from "./reasoning-effort.types.js";
import { useEffortLabels } from "./reasoning-effort.labels.js";
import { REASONING_EFFORT_FOCUS_RING } from "./reasoning-effort.variants.js";

interface SegmentedProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  showMeta: boolean;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

const SegmentedButton = ({
  opt,
  active,
  showMeta,
  disabled,
  buttonRef,
  onSelect,
  onKeyDown,
}: {
  opt: ReasoningEffortOption;
  active: boolean;
  showMeta: boolean;
  disabled: boolean;
  buttonRef: (node: HTMLButtonElement | null) => void;
  onSelect: () => void;
  onKeyDown: (e: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) => (
  <button
    ref={buttonRef}
    type="button"
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
    role="radio"
    aria-checked={active}
    tabIndex={active ? 0 : -1}
    disabled={disabled}
    onClick={onSelect}
    onKeyDown={onKeyDown}
    className={cn(
      `relative z-10 inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-3 font-sans text-xs font-medium transition-colors duration-(--ui-duration-normal) disabled:cursor-not-allowed disabled:opacity-45 ${REASONING_EFFORT_FOCUS_RING}`,
      active ? "text-foreground" : "text-muted-foreground hover:text-foreground",
    )}
  >
    <ReasoningSignalBars bars={opt.bars} active={active} />
    <span>{opt.label}</span>
    {showMeta && (
      <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
        {opt.latency}
      </span>
    )}
  </button>
);

const useSegmentedPill = (
  trackRef: React.RefObject<HTMLDivElement | null>,
  refs: React.RefObject<(HTMLButtonElement | null)[]>,
  activeIdx: number,
) => {
  const [pill, setPill] = useState({ left: 0, width: 0, ready: false });
  useEffect(() => {
    const sync = () => {
      const el = refs.current[activeIdx];
      if (el) setPill({ left: el.offsetLeft, width: el.offsetWidth, ready: true });
    };
    sync();
    if (typeof ResizeObserver !== "function") return;
    const ro = new ResizeObserver(sync);
    if (trackRef.current) ro.observe(trackRef.current);
    const activeEl = refs.current[activeIdx];
    if (activeEl) ro.observe(activeEl);
    return () => ro.disconnect();
  }, [trackRef, refs, activeIdx]);
  return pill;
};

export const ReasoningEffortSegmented = (p: SegmentedProps) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const activeIdx = Math.max(
    0,
    p.options.findIndex((o) => o.value === p.current),
  );
  const pill = useSegmentedPill(trackRef, refs, activeIdx);
  const labels = useEffortLabels();

  return (
    <div
      ref={trackRef}
      role="radiogroup"
      aria-label={labels.segmented}
      className="relative inline-flex items-center rounded-full border border-solid border-border/90 bg-muted/75 p-1 shadow-[inset_0_1px_2px_rgba(15,23,42,0.05)] dark:border-white/10 dark:bg-white/[0.05]"
    >
      {pill.ready && (
        <span
          aria-hidden="true"
          style={{ width: pill.width, transform: `translateX(${pill.left - 4}px)` }}
          className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-full border border-solid border-black/[0.06] bg-card shadow-[0_1px_3px_rgba(15,23,42,0.12)] transition-[transform,width] duration-(--ui-duration-normal) ease-[cubic-bezier(0.22,1,0.36,1)] dark:border-white/14 dark:bg-white/[0.12] dark:shadow-[0_2px_6px_rgba(0,0,0,0.45)]"
        />
      )}
      {p.options.map((opt, idx) => (
        <SegmentedButton
          key={opt.value}
          opt={opt}
          active={opt.value === p.current}
          showMeta={p.showMeta}
          disabled={p.disabled}
          buttonRef={(node) => {
            refs.current[idx] = node;
          }}
          onSelect={() => p.onSelect(opt.value)}
          onKeyDown={(e) => handleRadioArrowKey(e, idx, p.options, p.disabled, p.onSelect, refs)}
        />
      ))}
    </div>
  );
};

const IconFloatingTip = ({ opt, open }: { opt: ReasoningEffortOption; open: boolean }) => (
  <div
    role="tooltip"
    aria-hidden={!open}
    className={cn(
      "pointer-events-none absolute bottom-full mb-2 rounded-full border border-solid border-border/90 bg-popover px-2.5 py-1 font-sans text-[11px] font-medium whitespace-nowrap text-popover-foreground shadow-md transition-[opacity,transform] duration-(--ui-duration-fast) dark:border-white/12",
      open ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0",
    )}
  >
    {opt.label}
    {opt.tokenBudget ? ` · ${opt.tokenBudget}` : ""}
  </div>
);

export const ReasoningEffortIcon = ({
  current,
  options,
  disabled,
  onSelect,
}: {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const [tipOpen, setTipOpen] = useState(false);
  const labels = useEffortLabels();
  const idx = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );
  const opt = options[idx] ?? options[0]!;

  return (
    <div className="relative inline-flex items-center justify-center">
      <IconFloatingTip opt={opt} open={tipOpen} />
      <button
        type="button"
        disabled={disabled}
        aria-label={labels.iconTrigger(opt.label)}
        onClick={() => {
          const next = options[(idx + 1) % options.length];
          if (next) onSelect(next.value);
          setTipOpen(true);
        }}
        onMouseEnter={() => setTipOpen(true)}
        onMouseLeave={() => setTipOpen(false)}
        onFocus={() => setTipOpen(true)}
        onBlur={() => setTipOpen(false)}
        className={cn(
          `inline-flex size-9 cursor-pointer items-center justify-center rounded-full border border-solid border-border/90 bg-card text-foreground shadow-[0_1px_2px_rgba(15,23,42,0.08)] transition-[background-color,border-color,transform] duration-(--ui-duration-fast) hover:border-foreground/25 hover:bg-secondary/60 active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/12 dark:hover:bg-white/[0.08] ${REASONING_EFFORT_FOCUS_RING}`,
        )}
      >
        <ReasoningSignalBars bars={opt.bars} active />
      </button>
    </div>
  );
};

const BUDGET_TICKS = [4, 5.5, 7, 8.5] as const;

const BudgetTicks = ({
  options,
  activeIdx,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
}) => (
  <>
    {options.map((opt, idx) => {
      const stopRatio = options.length <= 1 ? 0 : idx / (options.length - 1);
      const h = BUDGET_TICKS[idx] ?? 6;
      return (
        <span
          key={opt.value}
          aria-hidden="true"
          style={{ left: `calc((100% - 20px) * ${stopRatio} + 10px)`, height: h }}
          className={cn(
            "pointer-events-none absolute top-1/2 z-10 w-[1.5px] -translate-x-1/2 -translate-y-1/2 rounded-full",
            idx === activeIdx
              ? "bg-black/45"
              : idx < activeIdx
                ? "bg-white/50"
                : "bg-black/20 dark:bg-white/25",
          )}
        />
      );
    })}
  </>
);

const BudgetTrack = ({
  options,
  activeIdx,
  activeLabel,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  activeIdx: number;
  activeLabel: string;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const ratio = options.length <= 1 ? 0 : activeIdx / (options.length - 1);
  const labels = useEffortLabels();

  return (
    <div className="relative h-5 w-full rounded-full bg-foreground/[0.08] shadow-[inset_0_1px_1px_rgba(15,23,42,0.06)] focus-within:ring-2 focus-within:ring-[#006aff]/70 dark:bg-white/[0.1]">
      <span
        aria-hidden="true"
        style={{ width: `calc((100% - 20px) * ${ratio} + 20px)` }}
        className="pointer-events-none absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-[#006aff] to-[#0059d4] shadow-[inset_0_1px_1px_rgba(255,255,255,0.22)] transition-[width] duration-(--ui-duration-normal) ease-out"
      />
      <BudgetTicks options={options} activeIdx={activeIdx} />
      <span
        aria-hidden="true"
        style={{ left: `calc((100% - 20px) * ${ratio} + 2px)` }}
        className="pointer-events-none absolute top-0.5 size-4 rounded-full bg-gradient-to-b from-white to-[#f3f4f6] shadow-[0_1px_2px_rgba(0,0,0,0.2)] transition-[left] duration-(--ui-duration-normal) ease-out"
      />
      <input
        type="range"
        aria-label={labels.budgetTrack}
        aria-valuetext={activeLabel}
        min={0}
        max={Math.max(0, options.length - 1)}
        step={1}
        value={activeIdx}
        disabled={disabled}
        onChange={(e) => {
          const next = options[Number(e.target.value)]?.value;
          if (next) onSelect(next);
        }}
        className="absolute inset-0 z-20 m-0 size-full cursor-pointer appearance-none opacity-0 disabled:cursor-not-allowed"
      />
    </div>
  );
};

export const ReasoningEffortBudget = ({
  current,
  options,
  disabled,
  onSelect,
}: {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const activeIdx = Math.max(
    0,
    options.findIndex((o) => o.value === current),
  );
  const opt = options[activeIdx] ?? options[0]!;
  const labels = useEffortLabels();

  return (
    <div className="flex w-full max-w-[320px] flex-col gap-3.5 rounded-2xl border border-solid border-border/90 bg-card p-4 shadow-[0_8px_28px_-14px_rgba(15,23,42,0.14)] dark:border-white/12 dark:shadow-[0_16px_38px_-14px_rgba(0,0,0,0.72)]">
      <div className="flex items-center justify-between gap-2">
        <span className="text-xs font-medium text-muted-foreground">{labels.budgetTitle}</span>
        <span className="rounded-md bg-secondary/85 px-2 py-0.5 text-xs font-medium text-foreground dark:bg-white/10">
          {opt.label}
        </span>
      </div>
      <BudgetTrack
        options={options}
        activeIdx={activeIdx}
        activeLabel={opt.label}
        disabled={disabled}
        onSelect={onSelect}
      />
      <div className="flex flex-col gap-1.5 border-t border-solid border-border/75 pt-3 text-xs dark:border-white/10">
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">{labels.budgetTokens}</span>
          <span className="font-mono font-medium text-foreground tabular-nums">
            {opt.tokenBudget ? labels.budgetTokensValue(opt.tokenBudget) : "—"}
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-muted-foreground">{labels.budgetLatency}</span>
          <span className="font-mono font-medium text-foreground tabular-nums">{opt.latency}</span>
        </div>
      </div>
    </div>
  );
};
