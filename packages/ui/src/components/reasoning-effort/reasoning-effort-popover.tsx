"use client";

/**
 * ReasoningEffort 的信号深度柱与输入栏紧凑 Popover 变体（基于 @base-ui/react Popover）。
 */
import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Check, ChevronDown } from "lucide-react";
import { type ComponentProps, useState } from "react";
import type { ReasoningEffortLevel, ReasoningEffortOption } from "./reasoning-effort.types.js";
import { useEffortLabels } from "./reasoning-effort.labels.js";
import { REASONING_EFFORT_FOCUS_RING } from "./reasoning-effort.variants.js";

const BAR_HEIGHTS = ["h-1.5", "h-2", "h-2.5", "h-3"] as const;

export const ReasoningSignalBars = ({ bars, active }: { bars: number; active: boolean }) => (
  <span aria-hidden="true" className="inline-flex h-3 items-end gap-[2px]">
    {BAR_HEIGHTS.map((height, idx) => {
      const lit = idx < bars;
      return (
        <span
          key={height}
          className={cn(
            "w-[2.5px] rounded-full transition-colors",
            height,
            lit
              ? active
                ? "bg-foreground"
                : "bg-muted-foreground/75"
              : "bg-foreground/15 dark:bg-white/14",
          )}
        />
      );
    })}
  </span>
);

const PopoverOptionRow = ({
  opt,
  active,
  onPick,
}: {
  opt: ReasoningEffortOption;
  active: boolean;
  onPick: () => void;
}) => (
  <button
    type="button"
    aria-label={`${opt.label} ${opt.latency}${opt.tokenBudget ? ` ${opt.tokenBudget}` : ""}`}
    aria-pressed={active}
    onClick={onPick}
    className={cn(
      "flex w-full cursor-pointer items-start justify-between gap-3 rounded-lg border-0 px-2.5 py-2 text-left font-sans transition-colors",
      active
        ? "bg-secondary/90 text-foreground"
        : "bg-transparent text-foreground hover:bg-secondary/55",
      REASONING_EFFORT_FOCUS_RING,
    )}
  >
    <span className="flex min-w-0 items-start gap-2.5">
      <span className="mt-0.5 shrink-0">
        <ReasoningSignalBars bars={opt.bars} active={active} />
      </span>
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
          <span>{opt.label}</span>
          {opt.badge && (
            <span className="rounded bg-background/90 px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground ring-1 ring-inset ring-border/80 dark:bg-white/8 dark:ring-white/10">
              {opt.badge}
            </span>
          )}
        </span>
        <span className="text-[11px] leading-snug text-muted-foreground">{opt.description}</span>
      </span>
    </span>
    <span className="flex shrink-0 items-center gap-2 pt-0.5">
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {opt.latency}
        {opt.tokenBudget ? ` · ${opt.tokenBudget}` : ""}
      </span>
      <span aria-hidden="true" className="inline-flex size-3.5 items-center justify-center">
        {active && <Check className="size-3.5 text-foreground" />}
      </span>
    </span>
  </button>
);

const PopoverTriggerButton = ({
  activeOpt,
  showMeta,
  disabled,
  className,
  ...props
}: ComponentProps<"button"> & {
  activeOpt: ReasoningEffortOption;
  showMeta: boolean;
}) => (
  <button
    type="button"
    disabled={disabled}
    aria-label={useEffortLabels().popoverTrigger(activeOpt.label)}
    className={cn(
      "inline-flex h-8 cursor-pointer items-center gap-2 rounded-full border border-solid border-border/90 bg-card px-3 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/65 disabled:cursor-not-allowed disabled:opacity-45 dark:border-white/12 dark:hover:bg-white/[0.06]",
      REASONING_EFFORT_FOCUS_RING,
      className,
    )}
    {...props}
  >
    <ReasoningSignalBars bars={activeOpt.bars} active />
    <span>{activeOpt.label}</span>
    {showMeta && (
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        {activeOpt.latency}
      </span>
    )}
    <ChevronDown aria-hidden="true" className="size-3 text-muted-foreground" />
  </button>
);

export interface ReasoningPopoverProps {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  showMeta: boolean;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}

export const ReasoningEffortPopover = (p: ReasoningPopoverProps) => {
  const labels = useEffortLabels();
  const [open, setOpen] = useState(false);
  const activeOpt = p.options.find((item) => item.value === p.current) ?? p.options[0]!;

  return (
    <BasePopover.Root open={open} onOpenChange={setOpen}>
      <BasePopover.Trigger
        render={
          <PopoverTriggerButton activeOpt={activeOpt} showMeta={p.showMeta} disabled={p.disabled} />
        }
      />
      <BasePopover.Portal>
        <BasePopover.Positioner
          side="bottom"
          align="start"
          sideOffset={8}
          collisionPadding={12}
          className="z-(--ui-z-popover)"
        >
          <BasePopover.Popup
            data-slot="reasoning-effort-popover"
            className="w-72 overflow-hidden rounded-xl border border-solid border-border/90 bg-popover/98 p-1.5 text-popover-foreground shadow-[0_14px_36px_-12px_rgba(15,23,42,0.24)] backdrop-blur-xl outline-none dark:border-white/12 dark:shadow-[0_18px_42px_-12px_rgba(0,0,0,0.82)]"
          >
            <div className="flex items-center justify-between px-2.5 pt-1 pb-1.5">
              <span className="text-[11px] font-medium text-muted-foreground">
                {labels.popoverTitle}
              </span>
              <span className="font-mono text-[10px] text-muted-foreground">
                {labels.popoverScale}
              </span>
            </div>
            <div className="flex flex-col gap-0.5">
              {p.options.map((opt) => (
                <PopoverOptionRow
                  key={opt.value}
                  opt={opt}
                  active={opt.value === p.current}
                  onPick={() => {
                    p.onSelect(opt.value);
                    setOpen(false);
                  }}
                />
              ))}
            </div>
          </BasePopover.Popup>
        </BasePopover.Positioner>
      </BasePopover.Portal>
    </BasePopover.Root>
  );
};
