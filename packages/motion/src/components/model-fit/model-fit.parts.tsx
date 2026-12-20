"use client";

import { Cpu, Layers, Laptop } from "lucide-react";
import { animate, motion } from "motion/react";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { formatGbValue, FREE_LINE_PCT, type EvaluatedFitModel } from "./model-fit.model.js";
import type { FitMachine, FitQuant, ModelFitTier } from "./model-fit.types.js";
import {
  mfitFooter,
  mfitIconBox,
  mfitSwitchBtn,
  mfitSwitchWrap,
  TIER_COLOR_VAR,
} from "./model-fit.variants.js";

export const SignalMeter = ({ bars, tier }: { bars: number; tier: ModelFitTier }) => {
  const heights = [4, 6, 8, 10];
  return (
    <span className="inline-flex shrink-0 items-end gap-[2px]" aria-hidden="true">
      {heights.map((height, idx) => (
        <span
          key={height}
          style={{
            height: `${height}px`,
            backgroundColor: idx < bars ? TIER_COLOR_VAR[tier] : "var(--ui-border)",
          }}
          className="w-[2.5px] rounded-full transition-colors duration-(--ui-duration-fast)"
        />
      ))}
    </span>
  );
};

function nextQuantIndex(key: string, index: number, total: number): number {
  if (key === "ArrowRight") return (index + 1) % total;
  if (key === "ArrowLeft") return (index - 1 + total) % total;
  if (key === "Home") return 0;
  if (key === "End") return total - 1;
  return -1;
}

export const QuantSwitcher = (props: {
  quants: readonly FitQuant[];
  activeId: string;
  onSelect: (id: string) => void;
  layoutId: string;
  reducedMotion: boolean;
}) => {
  const { quants, activeId, onSelect, layoutId, reducedMotion } = props;
  const spring = reducedMotion
    ? { duration: 0 }
    : { type: "spring" as const, stiffness: 520, damping: 36 };
  const handleKeyDown = (event: KeyboardEvent, index: number) => {
    const next = nextQuantIndex(event.key, index, quants.length);
    if (next < 0) return;
    event.preventDefault();
    const target = quants[next];
    if (target) onSelect(target.id);
  };

  return (
    <fieldset aria-label="量化精度" className={`m-0 border-0 ${mfitSwitchWrap}`}>
      {quants.map((item, index) => {
        const active = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            aria-pressed={active}
            data-active={active}
            onClick={() => onSelect(item.id)}
            onKeyDown={(e) => handleKeyDown(e, index)}
            className={mfitSwitchBtn}
          >
            {active && (
              <motion.span
                layoutId={reducedMotion ? undefined : layoutId}
                transition={spring}
                className="absolute inset-0 rounded-md bg-card shadow-2xs group-data-[surface=classic]/mfit:rounded-full"
              />
            )}
            <span className="relative z-10">{item.label}</span>
          </button>
        );
      })}
    </fieldset>
  );
};

export const FitMachineHeader = ({
  machine,
  quants,
  activeId,
  onSelect,
  layoutId,
  reducedMotion,
}: {
  machine: FitMachine;
  quants: readonly FitQuant[];
  activeId: string;
  onSelect: (id: string) => void;
  layoutId: string;
  reducedMotion: boolean;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-2.5">
    <div className="flex min-w-0 items-center gap-2.5">
      <div className={mfitIconBox} aria-hidden="true">
        {machine.icon ?? <Laptop className="size-4" />}
      </div>
      <div className="min-w-0">
        <p className="truncate font-semibold text-foreground group-data-[surface=clean]/mfit:font-medium">
          {machine.name}
        </p>
        <p className="truncate text-xs text-muted-foreground">
          {machine.detail ?? `${machine.total} GB 内存`}
        </p>
      </div>
    </div>
    <QuantSwitcher
      quants={quants}
      activeId={activeId}
      onSelect={onSelect}
      layoutId={layoutId}
      reducedMotion={reducedMotion}
    />
  </div>
);

function useTweenNumber(target: number, reducedMotion: boolean): number {
  const [val, setVal] = useState(target);
  const prevRef = useRef(target);
  useEffect(() => {
    const from = prevRef.current;
    prevRef.current = target;
    if (reducedMotion || Math.abs(target - from) < 1e-4) {
      setVal(target);
      return;
    }
    const ctrl = animate(from, target, {
      duration: 0.45,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => setVal(latest),
    });
    return () => ctrl.stop();
  }, [target, reducedMotion]);
  return val;
}

const FitProgressTrack = ({
  item,
  reducedMotion,
}: {
  item: EvaluatedFitModel;
  reducedMotion: boolean;
}) => {
  const color = TIER_COLOR_VAR[item.tier];
  const transition = reducedMotion
    ? { duration: 0 }
    : { duration: 0.45, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-muted group-data-[surface=classic]/mfit:h-[7px]">
      <motion.span
        initial={false}
        animate={{ width: `${item.fillPct}%`, backgroundColor: color }}
        transition={transition}
        className="absolute inset-y-0 left-0 rounded-l-full"
      />
      {item.overflowPct > 0 && (
        <motion.span
          initial={false}
          animate={{ width: `${item.overflowPct}%` }}
          transition={transition}
          style={{
            left: `${FREE_LINE_PCT}%`,
            background: `linear-gradient(90deg, ${color}, color-mix(in srgb, ${color} 22%, transparent))`,
          }}
          className="absolute inset-y-0 rounded-r-full"
        />
      )}
      <span
        aria-hidden="true"
        style={{ left: `${FREE_LINE_PCT}%` }}
        className="pointer-events-none absolute -top-0.5 -bottom-0.5 w-px border-l border-dashed border-muted-foreground/60"
      />
    </div>
  );
};

export const FitModelRow = ({
  item,
  freeGb,
  reducedMotion,
}: {
  item: EvaluatedFitModel;
  freeGb: number;
  reducedMotion: boolean;
}) => {
  const shownGb = useTweenNumber(item.sizeGb, reducedMotion);
  return (
    <div
      data-slot="model-fit-item"
      data-tier={item.tier}
      className="grid grid-cols-1 min-w-0 gap-1.5"
    >
      <div className="flex min-w-0 items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="inline-flex size-4 shrink-0 items-center justify-center text-muted-foreground">
            {item.model.icon ?? <Cpu className="size-3.5" aria-hidden="true" />}
          </span>
          <span title={item.model.name} className="truncate font-medium text-foreground">
            {item.model.name}
          </span>
          <SignalMeter bars={item.bars} tier={item.tier} />
        </div>
        <span className="shrink-0 text-xs tabular-nums">
          <strong className="font-semibold text-foreground">{formatGbValue(shownGb)}</strong>
          <span className="text-muted-foreground"> / {freeGb} GB</span>
        </span>
      </div>
      <FitProgressTrack item={item} reducedMotion={reducedMotion} />
    </div>
  );
};

export const FitFooterBar = ({
  fitCount,
  totalCount,
  quantLabel,
  freeGb,
}: {
  fitCount: number;
  totalCount: number;
  quantLabel: string;
  freeGb: number;
}) => (
  <div data-slot="model-fit-summary" className={mfitFooter}>
    <span className="inline-flex items-center gap-1.5 text-foreground">
      <Layers className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <span>
        {quantLabel} 下 {fitCount} / {totalCount} 款可运行
      </span>
    </span>
    <span className="inline-flex items-center gap-1.5 tabular-nums">
      <Cpu className="size-3.5" aria-hidden="true" />
      <span>{freeGb} GB 可用</span>
    </span>
  </div>
);
