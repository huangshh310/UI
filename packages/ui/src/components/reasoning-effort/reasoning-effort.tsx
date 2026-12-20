"use client";

/**
 * ReasoningEffort：精密触感推理深度选择器。
 * 支持液态肩峰步进滑块（stepped）、滑动胶囊分段器（segmented）、输入栏下拉（popover）、
 * 极简图标循环钮（icon）、思考预算遥测卡（budget）、四档对比卡片（cards），
 * 以及精密旋钮（dial）、共振频谱（spectrum）、星轨跃迁（orbit）、航空拨片（rack）与点阵脉冲（matrix）。
 */
import { cn } from "@matt-ui/utils";
import { Check } from "lucide-react";
import { type ReactNode, useMemo, useRef, useState } from "react";
import { handleRadioArrowKey } from "./reasoning-effort-core-spring.js";
import { ReasoningEffortDial } from "./reasoning-effort-dial.js";
import { ReasoningEffortOrbit, ReasoningEffortSpectrum } from "./reasoning-effort-expressive.js";
import { ReasoningEffortPopover, ReasoningSignalBars } from "./reasoning-effort-popover.js";
import {
  ReasoningEffortBudget,
  ReasoningEffortIcon,
  ReasoningEffortSegmented,
} from "./reasoning-effort-pro.js";
import { ReasoningEffortStepped } from "./reasoning-effort-stepped.js";
import { ReasoningEffortMatrix, ReasoningEffortRack } from "./reasoning-effort-tactile.js";
import type {
  ReasoningEffortLevel,
  ReasoningEffortOption,
  ReasoningEffortProps,
  ReasoningEffortVariant,
} from "./reasoning-effort.types.js";
import {
  DEFAULT_REASONING_EFFORT_LABELS,
  ReasoningEffortLabelsContext,
  useEffortLabels,
} from "./reasoning-effort.labels.js";
import {
  DEFAULT_REASONING_OPTIONS,
  REASONING_EFFORT_FOCUS_RING,
  reasoningEffortItemVariants,
} from "./reasoning-effort.variants.js";

const CardOptionContent = ({ opt, active }: { opt: ReasoningEffortOption; active: boolean }) => (
  <>
    <div className="flex w-full items-center justify-between gap-2">
      <ReasoningSignalBars bars={opt.bars} active={active} />
      <span className="inline-flex items-center gap-1.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        <span>{opt.latency}</span>
        {opt.tokenBudget && <span>· {opt.tokenBudget}</span>}
      </span>
    </div>
    <div className="flex w-full items-center justify-between gap-1.5">
      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-foreground">
        <span>{opt.label}</span>
        {opt.badge && (
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-normal text-muted-foreground">
            {opt.badge}
          </span>
        )}
      </span>
      {active && <Check aria-hidden="true" className="size-3.5 shrink-0 text-foreground" />}
    </div>
    <span className="text-[11px] leading-snug text-muted-foreground">{opt.description}</span>
    <span
      aria-hidden="true"
      className="mt-auto h-1 w-full overflow-hidden rounded-full bg-foreground/[0.07] dark:bg-white/[0.08]"
    >
      <span
        className={cn(
          "block h-full rounded-full transition-colors",
          active ? "bg-foreground" : "bg-muted-foreground/35",
        )}
        style={{ width: `${opt.bars * 25}%` }}
      />
    </span>
  </>
);

const CardsGrid = ({
  options,
  current,
  disabled,
  onSelect,
}: {
  options: ReasoningEffortOption[];
  current: ReasoningEffortLevel;
  disabled: boolean;
  onSelect: (value: ReasoningEffortLevel) => void;
}) => {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  const labels = useEffortLabels();
  return (
    <div
      role="radiogroup"
      aria-label={labels.cards}
      className="grid w-full grid-cols-2 gap-2.5 sm:grid-cols-4"
    >
      {options.map((opt, idx) => {
        const active = opt.value === current;
        return (
          <button
            key={opt.value}
            ref={(el) => {
              refs.current[idx] = el;
            }}
            type="button"
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="radio"
            aria-checked={active}
            tabIndex={active ? 0 : -1}
            disabled={disabled}
            onClick={() => onSelect(opt.value)}
            onKeyDown={(e) => handleRadioArrowKey(e, idx, options, disabled, onSelect, refs)}
            className={cn(reasoningEffortItemVariants({ active }), REASONING_EFFORT_FOCUS_RING)}
          >
            <CardOptionContent opt={opt} active={active} />
          </button>
        );
      })}
    </div>
  );
};

const FIELDSET_LAYOUT: Record<ReasoningEffortVariant, string> = {
  stepped: "inline-flex",
  segmented: "inline-flex",
  popover: "inline-flex",
  icon: "inline-flex",
  budget: "flex w-full justify-center",
  cards: "flex w-full",
  dial: "flex w-full justify-center",
  spectrum: "flex w-full justify-center",
  orbit: "flex w-full justify-center",
  rack: "flex w-full justify-center",
  matrix: "flex w-full justify-center",
};

const extractEffortOpts = (props: ReasoningEffortProps) => {
  const {
    value,
    defaultValue = "medium",
    variant = "segmented",
    modelLabel = "4.7",
    showMeta = false,
    disabled = false,
    options = DEFAULT_REASONING_OPTIONS,
    onValueChange,
    labels,
    className,
    ...rest
  } = props;
  return {
    value,
    defaultValue,
    variant,
    modelLabel,
    showMeta,
    disabled,
    options,
    onValueChange,
    labels,
    className,
    rest,
  };
};

type ExtractedOpts = ReturnType<typeof extractEffortOpts>;

type VariantBase = {
  current: ReasoningEffortLevel;
  options: ReasoningEffortOption[];
  disabled: boolean;
  onSelect: (next: ReasoningEffortLevel) => void;
};

const renderVariantBody = (
  o: ExtractedOpts,
  current: ReasoningEffortLevel,
  select: (next: ReasoningEffortLevel) => void,
) => {
  const base: VariantBase = { current, options: o.options, disabled: o.disabled, onSelect: select };
  const map: Record<ReasoningEffortVariant, () => ReactNode> = {
    stepped: () => <ReasoningEffortStepped {...base} modelLabel={o.modelLabel} />,
    segmented: () => <ReasoningEffortSegmented {...base} showMeta={o.showMeta} />,
    popover: () => <ReasoningEffortPopover {...base} showMeta={o.showMeta} />,
    icon: () => <ReasoningEffortIcon {...base} />,
    budget: () => <ReasoningEffortBudget {...base} />,
    cards: () => <CardsGrid {...base} />,
    dial: () => <ReasoningEffortDial {...base} />,
    spectrum: () => <ReasoningEffortSpectrum {...base} />,
    orbit: () => <ReasoningEffortOrbit {...base} />,
    rack: () => <ReasoningEffortRack {...base} />,
    matrix: () => <ReasoningEffortMatrix {...base} />,
  };
  return map[o.variant]();
};

export const ReasoningEffortPicker = (props: ReasoningEffortProps) => {
  const o = extractEffortOpts(props);
  const [internal, setInternal] = useState<ReasoningEffortLevel>(o.defaultValue);
  const current = o.value ?? internal;
  const labels = useMemo(() => ({ ...DEFAULT_REASONING_EFFORT_LABELS, ...o.labels }), [o.labels]);

  const select = (next: ReasoningEffortLevel) => {
    if (o.disabled) return;
    if (o.value === undefined) setInternal(next);
    o.onValueChange?.(next);
  };

  return (
    <fieldset
      aria-label={labels.group}
      data-slot="reasoning-effort"
      data-variant={o.variant}
      data-value={current}
      className={cn("m-0 min-w-0 border-0 p-0", FIELDSET_LAYOUT[o.variant], o.className)}
      {...o.rest}
    >
      <ReasoningEffortLabelsContext value={labels}>
        {renderVariantBody(o, current, select)}
      </ReasoningEffortLabelsContext>
    </fieldset>
  );
};
