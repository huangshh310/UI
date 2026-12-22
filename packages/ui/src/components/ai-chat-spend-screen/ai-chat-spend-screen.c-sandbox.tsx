"use client";

/**
 * AiChatSpendScreen 右侧三杠杆成本优化沙盘面板。
 */
import { cn } from "@matt-ui/utils";
import { Check, RotateCcw, SlidersHorizontal } from "lucide-react";
import { useId } from "react";
import type {
  AiChatSpendScreenLabels,
  SpendOptimizationLevers,
  SpendSimulationResult,
} from "./ai-chat-spend-screen.types.js";
import {
  spendPrimaryButtonClass,
  spendScrollAreaClass,
  spendSecondaryButtonClass,
  spendSliderClass,
  spendSwitchTrackVariants,
} from "./ai-chat-spend-screen.variants.js";

interface SliderControlRowProps {
  id: string;
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  disabled?: boolean;
  savingText: string;
  onChange: (next: number) => void;
}

const SpendLeverSliderRow = ({
  id,
  label,
  hint,
  value,
  min,
  max,
  step = 5,
  disabled,
  savingText,
  onChange,
}: SliderControlRowProps) => (
  <div className="flex flex-col gap-2 rounded-xl border border-border bg-card p-3">
    <div className="flex items-center justify-between gap-2">
      <label htmlFor={id} className="text-xs font-semibold text-foreground">
        {label}
      </label>
      <span className="rounded-md bg-secondary px-2 py-0.5 text-xs font-semibold text-foreground tabular-nums">
        {value}%
      </span>
    </div>
    <input
      id={id}
      type="range"
      min={min}
      max={max}
      step={step}
      value={value}
      disabled={disabled}
      aria-valuetext={`${value}%`}
      onChange={(event) => onChange(Number(event.target.value))}
      className={spendSliderClass}
    />
    <div className="flex items-center justify-between gap-2 text-[11px]">
      <span className="text-muted-foreground">{hint}</span>
      <span className="shrink-0 font-medium text-success tabular-nums">{savingText}</span>
    </div>
  </div>
);

const BatchDiscountSection = ({
  batchId,
  levers,
  savingText,
  labels,
  onUpdateLevers,
}: {
  batchId: string;
  levers: SpendOptimizationLevers;
  savingText: string;
  labels: AiChatSpendScreenLabels;
  onUpdateLevers: (patch: Partial<SpendOptimizationLevers>) => void;
}) => (
  <>
    <div className="flex items-center justify-between gap-2 rounded-xl border border-border bg-card px-3 py-2.5">
      <span className="text-xs font-semibold text-foreground">{labels.batchSwitchLabel}</span>
      <button
        type="button"
        role="switch"
        aria-checked={levers.batchEnabled}
        aria-label={labels.batchSwitchLabel}
        onClick={() => onUpdateLevers({ batchEnabled: !levers.batchEnabled })}
        className={spendSwitchTrackVariants({ checked: levers.batchEnabled })}
      >
        <span
          aria-hidden="true"
          className={cn(
            "size-4 rounded-full bg-card shadow-2xs transition-transform duration-(--ui-duration-fast)",
            levers.batchEnabled ? "translate-x-4" : "translate-x-0",
          )}
        />
      </button>
    </div>
    <SpendLeverSliderRow
      id={batchId}
      label={labels.batchLeverLabel}
      hint={labels.batchLeverHint}
      value={levers.batchRatio}
      min={0}
      max={60}
      disabled={!levers.batchEnabled}
      savingText={savingText}
      onChange={(batchRatio) => onUpdateLevers({ batchRatio })}
    />
  </>
);

export interface SpendSandboxPanelProps {
  uid: string;
  levers: SpendOptimizationLevers;
  result: SpendSimulationResult;
  applied: boolean;
  labels: AiChatSpendScreenLabels;
  formatValue: (v: number) => string;
  onUpdateLevers: (patch: Partial<SpendOptimizationLevers>) => void;
  onReset: () => void;
  onApply: () => void;
}

type SandboxLeversProps = Pick<
  SpendSandboxPanelProps,
  "levers" | "result" | "labels" | "formatValue" | "onUpdateLevers"
>;

const SandboxLeversFieldset = ({
  levers,
  result,
  labels,
  formatValue,
  onUpdateLevers,
}: SandboxLeversProps) => {
  const routingId = useId();
  const cacheId = useId();
  const batchId = useId();

  return (
    <fieldset className="m-0 flex flex-col gap-3 border-0 p-0">
      <legend className="sr-only">{labels.sandboxHeading}</legend>
      <SpendLeverSliderRow
        id={routingId}
        label={labels.routingLeverLabel}
        hint={labels.routingLeverHint}
        value={levers.routingRatio}
        min={0}
        max={80}
        savingText={`${labels.leverSavingsPrefix} ${formatValue(result.leverSavings.routing)}`}
        onChange={(routingRatio) => onUpdateLevers({ routingRatio })}
      />
      <SpendLeverSliderRow
        id={cacheId}
        label={labels.cacheLeverLabel}
        hint={labels.cacheLeverHint}
        value={levers.cacheHitRate}
        min={0}
        max={90}
        savingText={`${labels.leverSavingsPrefix} ${formatValue(result.leverSavings.cache)}`}
        onChange={(cacheHitRate) => onUpdateLevers({ cacheHitRate })}
      />
      <BatchDiscountSection
        batchId={batchId}
        levers={levers}
        savingText={`${labels.leverSavingsPrefix} ${formatValue(result.leverSavings.batch)}`}
        labels={labels}
        onUpdateLevers={onUpdateLevers}
      />
    </fieldset>
  );
};

export const SpendSandboxPanel = (p: SpendSandboxPanelProps) => (
  <aside
    aria-label={`${p.labels.sandboxRegion} (${p.uid})`}
    data-slot="spend-sandbox-panel"
    className="flex min-h-0 flex-col border-t border-border bg-background @[860px]:border-t-0 @[860px]:border-l"
  >
    <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
      <div className="flex items-center gap-2">
        <SlidersHorizontal aria-hidden="true" className="size-4 text-info" />
        <div>
          <h3 className="text-xs font-semibold text-foreground">{p.labels.sandboxHeading}</h3>
          <p className="text-[11px] text-muted-foreground">{p.labels.sandboxSubtitle}</p>
        </div>
      </div>
      {p.applied && (
        <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
          <Check aria-hidden="true" className="size-3" />
          {p.labels.appliedBadge}
        </span>
      )}
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={spendScrollAreaClass}
    >
      <SandboxLeversFieldset
        levers={p.levers}
        result={p.result}
        labels={p.labels}
        formatValue={p.formatValue}
        onUpdateLevers={p.onUpdateLevers}
      />
    </div>
    <div className="flex items-center justify-between gap-2 border-t border-border bg-card px-4 py-3">
      <button type="button" onClick={p.onReset} className={spendSecondaryButtonClass}>
        <RotateCcw aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>{p.labels.resetAction}</span>
      </button>
      <button type="button" onClick={p.onApply} className={spendPrimaryButtonClass}>
        <Check aria-hidden="true" className="size-3.5" />
        <span>{p.labels.applyPlanAction}</span>
      </button>
    </div>
  </aside>
);
