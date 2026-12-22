"use client";

/**
 * AiChatConnectionScreen 右侧逐步诊断检查清单与保存连接门禁底栏。
 */
import { cn } from "@matt-ui/utils";
import { Save, ShieldAlert, ShieldCheck } from "lucide-react";
import {
  formatConnectionNumber,
  type ConnectionDerivedState,
} from "./ai-chat-connection-screen.a-model.js";
import { ConnectionCheckCard } from "./ai-chat-connection-screen.b-check-card.js";
import type { AiChatConnectionLabels } from "./ai-chat-connection-screen.types.js";
import {
  aiChatConnectionStatusVariants,
  connectionPrimaryButtonClass,
  connectionScrollAreaClass,
} from "./ai-chat-connection-screen.variants.js";

export interface ConnectionChecksPaneProps {
  regionLabel: string;
  derived: ConnectionDerivedState;
  chatReferencedRepairIds: ReadonlySet<string>;
  selectedCheckId: string;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSelectCheck: (checkId: string) => void;
  onRetestCheck: (checkId: string) => void;
  onApplyRepair: (repairId: string) => void;
  onSaveConnection: () => void;
}

const resolveGateNotice = (
  derived: ConnectionDerivedState,
  labels: AiChatConnectionLabels,
  formatValue?: (value: number) => string,
): string => {
  if (derived.checks.length === 0) return labels.gateEmptyNotice;
  if (derived.isSaved) return labels.gateSavedNotice;
  if (derived.canSave) {
    return labels.gateReadyNotice(formatConnectionNumber(derived.checks.length, formatValue));
  }
  return labels.gateBlockedNotice(formatConnectionNumber(derived.remainingCount, formatValue));
};

interface ConnectionSaveGateFooterProps {
  derived: ConnectionDerivedState;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSaveConnection: () => void;
}

const ConnectionSaveGateFooter = ({
  derived,
  labels,
  formatValue,
  onSaveConnection,
}: ConnectionSaveGateFooterProps) => (
  <footer
    data-slot="connection-save-footer"
    data-pending-count={derived.remainingCount}
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-background px-4 py-3"
  >
    <div className="flex min-w-0 items-center gap-2 text-xs">
      {derived.canSave ? (
        <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
      ) : (
        <ShieldAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />
      )}
      <p className={cn("m-0 font-medium", derived.canSave ? "text-success" : "text-foreground")}>
        {resolveGateNotice(derived, labels, formatValue)}
      </p>
    </div>
    <button
      type="button"
      disabled={!derived.canSave || derived.isSaved}
      onClick={onSaveConnection}
      className={connectionPrimaryButtonClass}
    >
      <Save className="size-3.5" aria-hidden="true" />
      {derived.isSaved ? labels.connectionSaved : labels.saveConnection}
    </button>
  </footer>
);

const ConnectionChecklistHeader = ({
  derived,
  labels,
  formatValue,
}: Pick<ConnectionChecksPaneProps, "derived" | "labels" | "formatValue">) => {
  const passedText = formatConnectionNumber(derived.passedCount, formatValue);
  const totalText = formatConnectionNumber(derived.checks.length, formatValue);

  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
      <h2 className="m-0 text-xs font-semibold text-foreground">{labels.checklistTitle}</h2>
      <span
        className={aiChatConnectionStatusVariants({
          tone: derived.canSave ? "passed" : "warning",
        })}
      >
        {labels.checklistSummary(passedText, totalText)}
      </span>
    </div>
  );
};

export const ConnectionChecksPane = ({
  regionLabel,
  derived,
  chatReferencedRepairIds,
  selectedCheckId,
  labels,
  formatValue,
  onSelectCheck,
  onRetestCheck,
  onApplyRepair,
  onSaveConnection,
}: ConnectionChecksPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="connection-checks-pane"
    className="flex min-h-0 flex-col bg-card"
  >
    <ConnectionChecklistHeader derived={derived} labels={labels} formatValue={formatValue} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(connectionScrollAreaClass, "p-4")}
    >
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {derived.checks.map((check) => (
          <ConnectionCheckCard
            key={check.id}
            check={check}
            selected={selectedCheckId === check.id}
            inlineRepairs={check.linkedRepairs.filter((r) => !chatReferencedRepairIds.has(r.id))}
            appliedRepairSet={derived.appliedRepairSet}
            labels={labels}
            formatValue={formatValue}
            onSelectCheck={onSelectCheck}
            onApplyRepair={onApplyRepair}
            onRetestCheck={onRetestCheck}
          />
        ))}
      </ol>
    </div>
    <ConnectionSaveGateFooter
      derived={derived}
      labels={labels}
      formatValue={formatValue}
      onSaveConnection={onSaveConnection}
    />
  </section>
);
