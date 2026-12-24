"use client";

import { cn } from "@matt-ui/utils";
import { ChevronDown, FileText, MessageSquarePlus, RefreshCw } from "lucide-react";
import { formatDeltaPercent } from "./client-context.a-model.js";
import { ClientContextSparkline } from "./client-context.c-kpis.js";
import type {
  ClientContextKpi,
  ClientContextLabels,
  ClientContextReport,
  ClientContextSettingKey,
  ClientContextSettings,
  ClientContextStyleVariant,
} from "./client-context.types.js";
import {
  clientContextActionBtnClass,
  clientContextDeltaBadgeClass,
  clientContextSwitchThumbClass,
  clientContextSwitchTrackClass,
} from "./client-context.variants.js";

const ReportExpandedBody = ({
  summary,
  regenerated,
  labels,
  onMention,
  onRegenerate,
}: {
  summary: string;
  regenerated: boolean;
  labels: ClientContextLabels;
  onMention: () => void;
  onRegenerate: () => void;
}) => (
  <div className="mt-2 rounded-xl bg-secondary/40 p-3">
    <p className="m-0 text-xs leading-relaxed text-foreground">{summary}</p>
    <div className="mt-2.5 flex flex-wrap items-center gap-2">
      <button type="button" onClick={onMention} className={clientContextActionBtnClass}>
        <MessageSquarePlus className="size-3" aria-hidden="true" />
        {labels.mentionInContextAction}
      </button>
      <button type="button" onClick={onRegenerate} className={clientContextActionBtnClass}>
        <RefreshCw className="size-3" aria-hidden="true" />
        {regenerated ? labels.regeneratedHint : labels.regenerateAction}
      </button>
    </div>
  </div>
);

const ReportDisclosureRow = ({
  report,
  expanded,
  regenerated,
  labels,
  onToggle,
  onMention,
  onRegenerate,
}: {
  report: ClientContextReport;
  expanded: boolean;
  regenerated: boolean;
  labels: ClientContextLabels;
  onToggle: () => void;
  onMention: () => void;
  onRegenerate: () => void;
}) => (
  <div className="py-2.5">
    <button
      type="button"
      aria-expanded={expanded}
      onClick={onToggle}
      className="box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 bg-transparent px-1 py-1 text-left outline-none hover:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className="flex min-w-0 items-center gap-2">
        <FileText className="size-3.5 shrink-0 text-info" aria-hidden="true" />
        <span className="truncate text-[13px] font-medium text-foreground">{report.title}</span>
        <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {report.updatedAt}
        </span>
      </span>
      <ChevronDown
        className={cn(
          "size-3.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
          expanded && "rotate-180",
        )}
        aria-hidden="true"
      />
    </button>
    {expanded && (
      <ReportExpandedBody
        summary={report.summary}
        regenerated={regenerated}
        labels={labels}
        onMention={onMention}
        onRegenerate={onRegenerate}
      />
    )}
  </div>
);

export const ClientContextReportsPanel = ({
  reports,
  expandedReportId,
  regeneratedId,
  labels,
  onToggleReport,
  onMentionReport,
  onRegenerateReport,
}: {
  reports: readonly ClientContextReport[];
  expandedReportId: string | null;
  regeneratedId: string | null;
  labels: ClientContextLabels;
  onToggleReport: (reportId: string) => void;
  onMentionReport: (title: string) => void;
  onRegenerateReport: (reportId: string) => void;
}) => {
  if (reports.length === 0) {
    return (
      <p className="m-0 px-4 py-8 text-center text-xs text-muted-foreground">
        {labels.emptyReportsHint}
      </p>
    );
  }

  return (
    <div data-slot="client-context-reports" className="divide-y divide-border/50 px-4 py-1">
      {reports.map((report) => (
        <ReportDisclosureRow
          key={report.id}
          report={report}
          expanded={expandedReportId === report.id}
          regenerated={regeneratedId === report.id}
          labels={labels}
          onToggle={() => onToggleReport(report.id)}
          onMention={() => onMentionReport(report.title)}
          onRegenerate={() => onRegenerateReport(report.id)}
        />
      ))}
    </div>
  );
};

const FinancialMetricRow = ({
  kpi,
  variant,
  focused,
  labels,
  onToggle,
}: {
  kpi: ClientContextKpi;
  variant: ClientContextStyleVariant;
  focused: boolean;
  labels: ClientContextLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-pressed={focused}
    onClick={onToggle}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-center justify-between gap-3 rounded-lg border-0 px-2 py-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
      focused ? "bg-signal/[0.06]" : "bg-transparent hover:bg-secondary/35",
    )}
  >
    <span className="flex min-w-0 flex-col gap-0.5">
      <span className="text-[13px] font-medium text-foreground">{kpi.label}</span>
      {kpi.previousLabel && (
        <span className="text-xs text-muted-foreground tabular-nums">
          {kpi.previousLabel.startsWith(labels.previousPeriodPrefix)
            ? kpi.previousLabel
            : `${labels.previousPeriodPrefix} ${kpi.previousLabel}`}
        </span>
      )}
    </span>
    <span className="flex shrink-0 items-center gap-3">
      <span className="hidden @[480px]:inline-flex">
        <ClientContextSparkline kpi={kpi} variant={variant} width={52} height={18} />
      </span>
      <span className="font-mono text-sm font-semibold text-foreground tabular-nums">
        {kpi.value}
      </span>
      {kpi.deltaPercent !== undefined && (
        <span className={clientContextDeltaBadgeClass(kpi.deltaPercent)}>
          {formatDeltaPercent(kpi.deltaPercent)}
        </span>
      )}
    </span>
  </button>
);

export const ClientContextFinancialsPanel = ({
  kpis,
  variant,
  focusedKpiId,
  labels,
  onToggleFocus,
}: {
  kpis: readonly ClientContextKpi[];
  variant: ClientContextStyleVariant;
  focusedKpiId: string | null;
  labels: ClientContextLabels;
  onToggleFocus: (kpiId: string) => void;
}) => (
  <div data-slot="client-context-financials" className="divide-y divide-border/50 px-4 py-1">
    {kpis.map((kpi) => (
      <FinancialMetricRow
        key={kpi.id}
        kpi={kpi}
        variant={variant}
        focused={focusedKpiId === kpi.id}
        labels={labels}
        onToggle={() => onToggleFocus(kpi.id)}
      />
    ))}
  </div>
);

const SettingsSwitchRow = ({
  title,
  desc,
  checked,
  onToggle,
}: {
  title: string;
  desc: string;
  checked: boolean;
  onToggle: () => void;
}) => (
  <div className="flex items-center justify-between gap-4 py-3">
    <div className="min-w-0">
      <p className="m-0 text-[13px] font-medium text-foreground">{title}</p>
      <p className="m-0 mt-0.5 text-xs text-muted-foreground">{desc}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-label={title}
      aria-checked={checked}
      onClick={onToggle}
      className={clientContextSwitchTrackClass(checked)}
    >
      <span className={clientContextSwitchThumbClass(checked)} aria-hidden="true" />
    </button>
  </div>
);

const IntegrationRow = ({
  settings,
  labels,
  onToggle,
}: {
  settings: Required<ClientContextSettings>;
  labels: ClientContextLabels;
  onToggle: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-between gap-3 py-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span
        aria-hidden="true"
        className="inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-(--ui-palette-purple) text-xs font-semibold text-white"
      >
        {settings.integrationApp.charAt(0).toUpperCase()}
      </span>
      <div className="min-w-0">
        <p className="m-0 text-[13px] font-medium text-foreground">{settings.integrationApp}</p>
        <p className="m-0 text-xs text-muted-foreground">{settings.integrationDescription}</p>
      </div>
    </div>
    <button type="button" onClick={onToggle} className={clientContextActionBtnClass}>
      {settings.integrationConnected ? labels.disconnectAction : labels.reconnectAction}
    </button>
  </div>
);

export const ClientContextSettingsPanel = ({
  settings,
  labels,
  onToggle,
}: {
  settings: Required<ClientContextSettings>;
  labels: ClientContextLabels;
  onToggle: (key: ClientContextSettingKey, value: boolean) => void;
}) => (
  <div data-slot="client-context-settings" className="divide-y divide-border/50 px-4 py-1">
    <IntegrationRow
      settings={settings}
      labels={labels}
      onToggle={() => onToggle("integrationConnected", !settings.integrationConnected)}
    />
    <SettingsSwitchRow
      title={labels.settingAiAnswersTitle}
      desc={labels.settingAiAnswersDesc}
      checked={settings.useInAiAnswers}
      onToggle={() => onToggle("useInAiAnswers", !settings.useInAiAnswers)}
    />
    <SettingsSwitchRow
      title={labels.settingDailyDigestTitle}
      desc={labels.settingDailyDigestDesc}
      checked={settings.dailyDigest}
      onToggle={() => onToggle("dailyDigest", !settings.dailyDigest)}
    />
    <SettingsSwitchRow
      title={labels.settingShareReportsTitle}
      desc={labels.settingShareReportsDesc}
      checked={settings.shareReports}
      onToggle={() => onToggle("shareReports", !settings.shareReports)}
    />
  </div>
);
