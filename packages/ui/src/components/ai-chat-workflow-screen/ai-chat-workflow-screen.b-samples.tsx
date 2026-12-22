"use client";

/**
 * AiChatWorkflowScreen 样例数据行测试结果分区部件。
 */
import { CheckCircle2, CircleDashed, XCircle } from "lucide-react";
import {
  formatWorkflowNumber,
  getWorkflowStatusLabel,
  type ResolvedWorkflowSampleRow,
  type WorkflowDerivedState,
} from "./ai-chat-workflow-screen.a-model.js";
import type {
  AiChatWorkflowLabels,
  AiWorkflowSampleStatus,
} from "./ai-chat-workflow-screen.types.js";
import {
  aiChatWorkflowStatusVariants,
  workflowSampleRowClass,
} from "./ai-chat-workflow-screen.variants.js";

const SampleStatusIcon = ({ status }: { status: AiWorkflowSampleStatus }) => {
  if (status === "passed") {
    return <CheckCircle2 className="size-4 shrink-0 text-success" aria-hidden="true" />;
  }
  if (status === "failed") {
    return <XCircle className="size-4 shrink-0 text-destructive" aria-hidden="true" />;
  }
  return <CircleDashed className="size-4 shrink-0 text-muted-foreground" aria-hidden="true" />;
};

interface SampleRowItemProps {
  row: ResolvedWorkflowSampleRow;
  selected: boolean;
  labels: AiChatWorkflowLabels;
  onSelect: (id: string) => void;
}

const SampleRowItem = ({ row, selected, labels, onSelect }: SampleRowItemProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="workflow-sample-row"
    data-row-id={row.id}
    data-status={row.effectiveStatus}
    onClick={() => onSelect(row.id)}
    className={workflowSampleRowClass}
  >
    <div className="flex w-full items-center justify-between gap-2">
      <span className="flex min-w-0 items-center gap-2">
        <SampleStatusIcon status={row.effectiveStatus} />
        <span className="truncate text-xs font-semibold text-foreground">{row.label}</span>
      </span>
      <span
        className={aiChatWorkflowStatusVariants({
          tone: row.needsRetest ? "warning" : row.effectiveStatus,
        })}
      >
        {row.needsRetest
          ? labels.retestNeeded
          : getWorkflowStatusLabel(row.effectiveStatus, labels)}
      </span>
    </div>
    <p className="m-0 font-mono text-[11px] text-muted-foreground">{row.inputSummary}</p>
    {row.effectiveStatus === "failed" && row.errorMessage ? (
      <p className="m-0 text-xs text-destructive">{row.errorMessage}</p>
    ) : (
      row.outputSummary && <p className="m-0 text-xs text-muted-foreground">{row.outputSummary}</p>
    )}
  </button>
);

export interface WorkflowSamplesSectionProps {
  derived: WorkflowDerivedState;
  selectedSampleRowId: string;
  labels: AiChatWorkflowLabels;
  formatValue?: (value: number) => string;
  onSelectSampleRow: (rowId: string) => void;
}

export const WorkflowSamplesSection = ({
  derived,
  selectedSampleRowId,
  labels,
  formatValue,
  onSelectSampleRow,
}: WorkflowSamplesSectionProps) => {
  const passedText = formatWorkflowNumber(derived.passedCount, formatValue);
  const totalText = formatWorkflowNumber(derived.sampleRows.length, formatValue);

  return (
    <div className="space-y-2.5 border-t border-border pt-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="m-0 text-xs font-semibold text-foreground">{labels.sampleSectionTitle}</h2>
        <span
          className={aiChatWorkflowStatusVariants({
            tone: derived.canApproveProduction ? "passed" : "warning",
          })}
        >
          {labels.sampleSummary(passedText, totalText)}
        </span>
      </div>
      <div className="space-y-2">
        {derived.sampleRows.map((row) => (
          <SampleRowItem
            key={row.id}
            row={row}
            selected={selectedSampleRowId === row.id}
            labels={labels}
            onSelect={onSelectSampleRow}
          />
        ))}
      </div>
    </div>
  );
};
