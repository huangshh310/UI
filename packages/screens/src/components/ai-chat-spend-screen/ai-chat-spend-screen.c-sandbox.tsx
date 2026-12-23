"use client";

/**
 * AiChatSpendScreen 内嵌三杠杆成本优化沙盘卡片。
 */
import { cn } from "@matt-ui/utils";
import { Check, RotateCcw } from "lucide-react";
import { useId } from "react";
import type {
  AiChatSpendScreenLabels,
  SpendOptimizationLevers,
  SpendSimulationResult,
} from "./ai-chat-spend-screen.types.js";
import {
  spendHairlineCardClass,
  spendPrimaryButtonClass,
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

const SpendLeverSliderRow = (p: SliderControlRowProps) => (
  <div className="flex flex-col gap-2 px-4 py-3">
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <label htmlFor={p.id} className="block text-[12.5px] font-medium text-foreground">
          {p.label}
        </label>
        <span className="block text-[11px] text-muted-foreground">{p.hint}</span>
      </div>
      <span className="shrink-0 text-[12px] font-semibold text-success tabular-nums">
        {p.savingText}
      </span>
    </div>
    <div className="flex items-center gap-3">
      <input
        id={p.id}
        type="range"
        min={p.min}
        max={p.max}
        step={p.step ?? 5}
        value={p.value}
        disabled={p.disabled}
        aria-valuetext={`${p.value}%`}
        onChange={(event) => p.onChange(Number(event.target.value))}
        className={spendSliderClass}
      />
      <span className="w-9 shrink-0 text-right text-[11.5px] font-medium text-muted-foreground tabular-nums">
        {p.value}%
      </span>
    </div>
  </div>
);

interface BatchDiscountSectionProps {
  batchId: string;
  levers: SpendOptimizationLevers;
  savingText: string;
  labels: AiChatSpendScreenLabels;
  onUpdateLevers: (patch: Partial<SpendOptimizationLevers>) => void;
}

const BatchSwitchButton = ({
  checked,
  label,
  onToggle,
}: {
  checked: boolean;
  label: string;
  onToggle: () => void;
}) => (
  <button
    type="button"
    role="switch"
    aria-checked={checked}
    aria-label={label}
    onClick={onToggle}
    className={spendSwitchTrackVariants({ checked })}
  >
    <span
      aria-hidden="true"
      className={cn(
        "size-4 rounded-full bg-card shadow-2xs transition-transform duration-(--ui-duration-fast)",
        checked ? "translate-x-4" : "translate-x-0",
      )}
    />
  </button>
);

const BatchDiscountSection = (p: BatchDiscountSectionProps) => (
  <div className="flex flex-col gap-2.5 px-4 py-3">
    <div className="flex items-center justify-between gap-2">
      <div className="min-w-0">
        <label htmlFor={p.batchId} className="block text-[12.5px] font-medium text-foreground">
          {p.labels.batchSwitchLabel}
        </label>
        <span className="block text-[11px] text-muted-foreground">{p.labels.batchLeverHint}</span>
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <span className="text-[12px] font-semibold text-success tabular-nums">{p.savingText}</span>
        <BatchSwitchButton
          checked={p.levers.batchEnabled}
          label={p.labels.batchSwitchLabel}
          onToggle={() => p.onUpdateLevers({ batchEnabled: !p.levers.batchEnabled })}
        />
      </div>
    </div>
    <div className="flex items-center gap-3">
      <span className="shrink-0 text-[11px] text-muted-foreground">{p.labels.batchLeverLabel}</span>
      <input
        id={p.batchId}
        type="range"
        min={0}
        max={60}
        step={5}
        value={p.levers.batchRatio}
        disabled={!p.levers.batchEnabled}
        aria-label={p.labels.batchLeverLabel}
        aria-valuetext={`${p.levers.batchRatio}%`}
        onChange={(event) => p.onUpdateLevers({ batchRatio: Number(event.target.value) })}
        className={spendSliderClass}
      />
      <span className="w-9 shrink-0 text-right text-[11.5px] font-medium text-muted-foreground tabular-nums">
        {p.levers.batchRatio}%
      </span>
    </div>
  </div>
);

const SpendSandboxFooter = ({
  result,
  applied,
  labels,
  formatValue,
  onReset,
  onApply,
}: Pick<
  SpendSandboxPanelProps,
  "result" | "applied" | "labels" | "formatValue" | "onReset" | "onApply"
>) => (
  <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
    <div className="flex items-center gap-2 text-[12px] text-muted-foreground tabular-nums">
      <span>
        {labels.projectedMetric}{" "}
        <strong className="font-semibold text-foreground">
          {formatValue(result.projectedMonthly)}
        </strong>{" "}
        / {formatValue(result.baselineMonthly)}
      </span>
      {applied && (
        <span className="inline-flex items-center gap-1 rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success">
          <Check aria-hidden="true" className="size-3" />
          {labels.appliedBadge}
        </span>
      )}
    </div>
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={onReset} className={spendSecondaryButtonClass}>
        <RotateCcw aria-hidden="true" className="size-3 text-muted-foreground" />
        <span>{labels.resetAction}</span>
      </button>
      <button type="button" onClick={onApply} className={spendPrimaryButtonClass}>
        <span>{labels.applyPlanAction}</span>
      </button>
    </div>
  </div>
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

const SandboxLeversCard = (p: SpendSandboxPanelProps) => {
  const routingId = useId();
  const cacheId = useId();
  const batchId = useId();
  return (
    <div className={`${spendHairlineCardClass} divide-y divide-border/60 overflow-hidden`}>
      <fieldset className="m-0 divide-y divide-border/60 border-0 p-0">
        <legend className="sr-only">{p.labels.sandboxHeading}</legend>
        <SpendLeverSliderRow
          id={routingId}
          label={p.labels.routingLeverLabel}
          hint={p.labels.routingLeverHint}
          value={p.levers.routingRatio}
          min={0}
          max={80}
          savingText={`-${p.formatValue(p.result.leverSavings.routing)}`}
          onChange={(routingRatio) => p.onUpdateLevers({ routingRatio })}
        />
        <SpendLeverSliderRow
          id={cacheId}
          label={p.labels.cacheLeverLabel}
          hint={p.labels.cacheLeverHint}
          value={p.levers.cacheHitRate}
          min={0}
          max={90}
          savingText={`-${p.formatValue(p.result.leverSavings.cache)}`}
          onChange={(cacheHitRate) => p.onUpdateLevers({ cacheHitRate })}
        />
        <BatchDiscountSection
          batchId={batchId}
          levers={p.levers}
          savingText={`-${p.formatValue(p.result.leverSavings.batch)}`}
          labels={p.labels}
          onUpdateLevers={p.onUpdateLevers}
        />
      </fieldset>
    </div>
  );
};

export const SpendSandboxPanel = (p: SpendSandboxPanelProps) => (
  <section
    aria-label={`${p.labels.sandboxRegion} (${p.uid})`}
    data-slot="spend-sandbox-panel"
    className="flex flex-col gap-3"
  >
    <SandboxLeversCard {...p} />
    <SpendSandboxFooter
      result={p.result}
      applied={p.applied}
      labels={p.labels}
      formatValue={p.formatValue}
      onReset={p.onReset}
      onApply={p.onApply}
    />
  </section>
);
