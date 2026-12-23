"use client";

import { cn } from "@matt-ui/utils";
import { Coins } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { buildBudgetPresets, formatAgentUsageCurrency } from "./agent-usage-screen.a-model.js";
import type { AgentUsageScreenLabels } from "./agent-usage-screen.types.js";
import {
  agentUsageDialogBackdropClass,
  agentUsageDialogClass,
  agentUsageInputClass,
  agentUsagePrimaryBtnClass,
  agentUsageSecondaryBtnClass,
} from "./agent-usage-screen.variants.js";

const AgentUsageBudgetPresets = ({
  presets,
  currencySymbol,
  label,
  formatValue,
  onPick,
}: {
  presets: readonly number[];
  currencySymbol: string;
  label: string;
  formatValue?: (val: number) => string;
  onPick: (val: string) => void;
}) => (
  <div className="flex flex-col gap-1.5">
    <span className="text-[11px] font-medium text-muted-foreground">{label}</span>
    <div className="flex flex-wrap gap-1.5">
      {presets.map((preset) => (
        <button
          key={preset}
          type="button"
          onClick={() => onPick(String(preset))}
          className={cn(agentUsageSecondaryBtnClass, "font-mono tabular-nums")}
        >
          {formatAgentUsageCurrency(preset, currencySymbol, formatValue)}
        </button>
      ))}
    </div>
  </div>
);

const AgentUsageBudgetInput = ({
  label,
  currencySymbol,
  value,
  onChange,
}: {
  label: string;
  currencySymbol: string;
  value: string;
  onChange: (val: string) => void;
}) => {
  const inputId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={inputId} className="text-xs font-medium text-foreground">
        {label} ({currencySymbol})
      </label>
      <input
        id={inputId}
        type="number"
        min={1}
        step={1}
        required
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={agentUsageInputClass}
      />
    </div>
  );
};

export interface AgentUsageBudgetDialogProps {
  open: boolean;
  currentLimit: number;
  currencySymbol: string;
  labels: AgentUsageScreenLabels;
  formatValue?: (val: number) => string;
  onClose: () => void;
  onConfirm: (nextLimit: number) => void;
}

const AgentUsageBudgetDialogHead = ({
  titleId,
  labels,
}: {
  titleId: string;
  labels: AgentUsageScreenLabels;
}) => (
  <div className="flex items-start gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary/75 text-foreground">
      <Coins className="size-4" aria-hidden="true" />
    </span>
    <div className="flex flex-col gap-0.5">
      <h2 id={titleId} className="m-0 text-base font-semibold text-foreground">
        {labels.budgetDialogTitle}
      </h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.budgetDialogSubtitle}</p>
    </div>
  </div>
);

export const AgentUsageBudgetDialog = (props: AgentUsageBudgetDialogProps) => {
  const titleId = useId();
  const [draftValue, setDraftValue] = useState(() => String(props.currentLimit));
  if (!props.open) return null;

  const parsed = Number(draftValue);
  const valid = Number.isFinite(parsed) && parsed > 0;
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!valid) return;
    props.onConfirm(parsed);
    props.onClose();
  };

  return (
    <div className={agentUsageDialogBackdropClass}>
      <dialog open aria-labelledby={titleId} className={agentUsageDialogClass}>
        <AgentUsageBudgetDialogHead titleId={titleId} labels={props.labels} />
        <form onSubmit={handleSubmit} className="flex flex-col gap-3.5">
          <AgentUsageBudgetInput
            label={props.labels.budgetInputLabel}
            currencySymbol={props.currencySymbol}
            value={draftValue}
            onChange={setDraftValue}
          />
          <AgentUsageBudgetPresets
            presets={buildBudgetPresets(props.currentLimit)}
            currencySymbol={props.currencySymbol}
            label={props.labels.budgetPresetsLabel}
            formatValue={props.formatValue}
            onPick={setDraftValue}
          />
          <div className="flex items-center justify-end gap-2 pt-1">
            <button type="button" onClick={props.onClose} className={agentUsageSecondaryBtnClass}>
              {props.labels.budgetCancel}
            </button>
            <button type="submit" disabled={!valid} className={agentUsagePrimaryBtnClass}>
              {props.labels.budgetSave}
            </button>
          </div>
        </form>
      </dialog>
    </div>
  );
};
