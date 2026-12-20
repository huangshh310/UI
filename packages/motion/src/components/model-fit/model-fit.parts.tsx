"use client";

import { Cpu, Layers } from "lucide-react";
import { animate, motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useEffect } from "react";
import { FREE_LINE_PCT, type EvaluatedFitModel } from "./model-fit.model.js";
import type { ModelFitLabels, ModelFitTier } from "./model-fit.types.js";
import { mfitFooter, TIER_COLOR_VAR } from "./model-fit.variants.js";

/** 渲染所需的文案、格式化与动效偏好 */
export interface FitView {
  labels: ModelFitLabels;
  /** 模型内存占用格式化 */
  formatSize: (gb: number) => string;
  /** 机器内存容量格式化 */
  formatCapacity: (gb: number) => string;
  reducedMotion: boolean;
}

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

/** 数值补间只驱动 MotionValue，不在每帧 setState */
function useTweenText(
  target: number,
  reducedMotion: boolean,
  format: (value: number) => string,
): MotionValue<string> {
  const value = useMotionValue(target);
  useEffect(() => {
    if (reducedMotion) {
      value.set(target);
      return;
    }
    const ctrl = animate(value, target, { duration: 0.45, ease: [0.22, 1, 0.36, 1] });
    return () => ctrl.stop();
  }, [value, target, reducedMotion]);
  return useTransform(value, format);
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
  view,
}: {
  item: EvaluatedFitModel;
  freeGb: number;
  view: FitView;
}) => {
  const { reducedMotion, labels } = view;
  const shownGb = useTweenText(item.sizeGb, reducedMotion, view.formatSize);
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
          <span className="sr-only">{labels.tiers[item.tier]}</span>
        </div>
        <span className="shrink-0 text-xs tabular-nums">
          <motion.strong className="font-semibold text-foreground">{shownGb}</motion.strong>
          <span className="text-muted-foreground">
            {labels.ofFree(view.formatCapacity(freeGb))}
          </span>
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
  view,
}: {
  fitCount: number;
  totalCount: number;
  quantLabel: string;
  freeGb: number;
  view: FitView;
}) => (
  <div data-slot="model-fit-summary" className={mfitFooter}>
    <span className="inline-flex items-center gap-1.5 text-foreground">
      <Layers className="size-3.5 text-muted-foreground" aria-hidden="true" />
      <span>{view.labels.summary(quantLabel, fitCount, totalCount)}</span>
    </span>
    <span className="inline-flex items-center gap-1.5 tabular-nums">
      <Cpu className="size-3.5" aria-hidden="true" />
      <span>{view.labels.available(view.formatCapacity(freeGb))}</span>
    </span>
  </div>
);
