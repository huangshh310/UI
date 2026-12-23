"use client";

/**
 * AiChatConnectionScreen 右侧居中连接器诊断工作台：连接器概览、Settings 配置分组、统一 Checks 清单与底部门禁操作行。
 */
import { cn } from "@matt-ui/utils";
import {
  AlertTriangle,
  Globe,
  KeyRound,
  PlugZap,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  Terminal,
} from "lucide-react";
import {
  formatConnectionNumber,
  type ConnectionDerivedState,
} from "./ai-chat-connection-screen.a-model.js";
import { ConnectionCheckCard } from "./ai-chat-connection-screen.b-check-card.js";
import type {
  AiChatConnectionData,
  AiChatConnectionLabels,
} from "./ai-chat-connection-screen.types.js";
import {
  aiChatConnectionStatusVariants,
  connectionPrimaryButtonClass,
  connectionScrollAreaClass,
  connectionSecondaryButtonClass,
} from "./ai-chat-connection-screen.variants.js";

export interface ConnectionChecksPaneProps {
  regionLabel: string;
  model: AiChatConnectionData;
  derived: ConnectionDerivedState;
  chatReferencedRepairIds: ReadonlySet<string>;
  selectedCheckId: string;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSelectCheck: (checkId: string) => void;
  onRetestCheck: (checkId: string) => void;
  onRetestAll: () => void;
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

const ConnectorIdentityHeader = (p: {
  model: AiChatConnectionData;
  derived: ConnectionDerivedState;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
}) => {
  const remainingText = formatConnectionNumber(p.derived.remainingCount, p.formatValue);
  const subtitleParts = [
    p.model.connectorType,
    p.model.lastCheckedAt ? p.labels.lastCheckedPrefix(p.model.lastCheckedAt) : undefined,
  ].filter(Boolean);

  return (
    <header data-slot="connection-header" className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]">
          <PlugZap className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="m-0 truncate text-[14px] font-semibold text-foreground">
            {p.model.connectionName}
          </h2>
          {subtitleParts.length > 0 && (
            <p className="m-0 mt-0.5 truncate text-[11.5px] text-muted-foreground">
              {subtitleParts.join(" · ")}
            </p>
          )}
        </div>
      </div>
      <span
        className={aiChatConnectionStatusVariants({
          tone: p.derived.canSave ? "passed" : "failed",
        })}
      >
        {!p.derived.canSave && <AlertTriangle className="size-3" aria-hidden="true" />}
        {p.derived.canSave ? p.labels.readyBadge : p.labels.pendingCountBadge(remainingText)}
      </span>
    </header>
  );
};

const buildSettingRows = (model: AiChatConnectionData) => [
  ...(model.connectorType
    ? [{ icon: KeyRound, label: "认证方式", value: model.connectorType, mono: false }]
    : []),
  ...(model.endpoint
    ? [{ icon: Globe, label: "接入端点", value: model.endpoint, mono: true }]
    : []),
  ...(model.diagnosisSummary
    ? [{ icon: Terminal, label: "诊断说明", value: model.diagnosisSummary, mono: false }]
    : []),
];

const ConnectorSettingsCard = ({ model }: { model: AiChatConnectionData }) => {
  const rows = buildSettingRows(model);
  if (rows.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="m-0 text-[11.5px] font-medium text-muted-foreground">连接参数</p>
      <dl className="m-0 divide-y divide-border/60 rounded-xl bg-secondary/55">
        {rows.map(({ icon: Icon, label, value, mono }) => (
          <div
            key={label}
            className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 px-3.5 py-2.5"
          >
            <dt className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
              <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{label}</span>
            </dt>
            <dd
              className={cn(
                "m-0 truncate text-[12px] text-foreground",
                mono && "font-mono text-[11.5px]",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

const ConnectionGateActionRow = (p: {
  derived: ConnectionDerivedState;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onRetestAll: () => void;
  onSaveConnection: () => void;
}) => (
  <footer
    data-slot="connection-save-footer"
    data-pending-count={p.derived.remainingCount}
    className="flex flex-wrap items-center justify-between gap-3 pt-1"
  >
    <div className="flex min-w-0 items-center gap-1.5 text-[11.5px]">
      {p.derived.canSave ? (
        <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      ) : (
        <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
      )}
      <p
        className={cn(
          "m-0",
          p.derived.canSave ? "font-medium text-success" : "text-muted-foreground",
        )}
      >
        {resolveGateNotice(p.derived, p.labels, p.formatValue)}
      </p>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <button type="button" onClick={p.onRetestAll} className={connectionSecondaryButtonClass}>
        <RefreshCw className="size-3.5" aria-hidden="true" />
        {p.labels.retestAll}
      </button>
      <button
        type="button"
        disabled={!p.derived.canSave || p.derived.isSaved}
        onClick={p.onSaveConnection}
        className={connectionPrimaryButtonClass}
      >
        <Save className="size-3.5" aria-hidden="true" />
        {p.derived.isSaved ? p.labels.connectionSaved : p.labels.saveConnection}
      </button>
    </div>
  </footer>
);

const ConnectionChecksList = (p: ConnectionChecksPaneProps) => {
  const passedText = formatConnectionNumber(p.derived.passedCount, p.formatValue);
  const totalText = formatConnectionNumber(p.derived.checks.length, p.formatValue);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-[11.5px] font-medium text-muted-foreground">
          {p.labels.checklistTitle}
        </h3>
        <span className="text-[11.5px] text-muted-foreground tabular-nums">
          {p.labels.checklistSummary(passedText, totalText)}
        </span>
      </div>
      <ol className="m-0 list-none divide-y divide-border/60 overflow-hidden rounded-xl bg-card p-0 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]">
        {p.derived.checks.map((check) => (
          <ConnectionCheckCard
            key={check.id}
            check={check}
            selected={p.selectedCheckId === check.id}
            inlineRepairs={check.linkedRepairs.filter((r) => !p.chatReferencedRepairIds.has(r.id))}
            appliedRepairSet={p.derived.appliedRepairSet}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelectCheck={p.onSelectCheck}
            onApplyRepair={p.onApplyRepair}
            onRetestCheck={p.onRetestCheck}
          />
        ))}
      </ol>
    </div>
  );
};

export const ConnectionChecksPane = (p: ConnectionChecksPaneProps) => (
  <section
    aria-label={p.regionLabel}
    data-slot="connection-checks-pane"
    className="flex min-h-0 flex-col bg-card"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(connectionScrollAreaClass, "px-6 py-7")}
    >
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-5">
        <ConnectorIdentityHeader
          model={p.model}
          derived={p.derived}
          labels={p.labels}
          formatValue={p.formatValue}
        />
        <ConnectorSettingsCard model={p.model} />
        <ConnectionChecksList {...p} />
        <ConnectionGateActionRow
          derived={p.derived}
          labels={p.labels}
          formatValue={p.formatValue}
          onRetestAll={p.onRetestAll}
          onSaveConnection={p.onSaveConnection}
        />
      </div>
    </div>
  </section>
);
