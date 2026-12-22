"use client";

import { Activity, FolderKanban, GitBranch, ShieldAlert } from "lucide-react";
import type { ReactNode } from "react";
import { formatHqNumber, type HqLinkageSnapshot } from "./agent-hq-screen.a-model.js";
import type { AgentHqScreenLabels } from "./agent-hq-screen.types.js";
import { agentHqMetricCardVariants } from "./agent-hq-screen.variants.js";

export interface HqHeaderBarProps {
  title: string;
  subtitle?: string;
  runningAgents: number;
  projectCount: number;
  pendingSignOffs: number;
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
}

const SPARKLINE_PATHS: Readonly<Record<"primary" | "neutral" | "warning", string>> = {
  primary: "M1 16 L10 13 L19 14 L28 8 L37 10 L46 4 L55 6 L63 2",
  neutral: "M1 14 L11 12 L21 12 L31 9 L41 11 L51 7 L63 8",
  warning: "M1 11 L11 15 L21 9 L31 12 L41 6 L51 9 L63 4",
};

const SPARKLINE_STROKE: Readonly<Record<"primary" | "neutral" | "warning", string>> = {
  primary: "stroke-signal",
  neutral: "stroke-muted-foreground",
  warning: "stroke-warning",
};

const HqMetricCard = ({
  icon,
  label,
  value,
  tone,
}: {
  icon: ReactNode;
  label: string;
  value: string;
  tone: "primary" | "neutral" | "warning";
}) => (
  <div className={agentHqMetricCardVariants({ tone })}>
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
        {icon}
        <span className="truncate">{label}</span>
      </div>
      <div className="mt-1 font-mono text-lg font-semibold tracking-tight text-foreground tabular-nums">
        {value}
      </div>
    </div>
    <svg
      width="64"
      height="20"
      viewBox="0 0 64 20"
      fill="none"
      aria-hidden="true"
      className="shrink-0 overflow-visible"
    >
      <path
        d={SPARKLINE_PATHS[tone]}
        className={SPARKLINE_STROKE[tone]}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

const HqLinkageStatusBar = ({
  linkage,
  labels,
  formatValue,
}: {
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const active = linkage.activeAgent;
  return (
    <div
      data-slot="agent-hq-linkage-bar"
      data-active-agent={active ? active.id : undefined}
      className="flex items-center gap-2 border-t border-border bg-secondary/50 px-4 py-1.5 text-xs"
    >
      <GitBranch
        className={
          active ? "size-3.5 shrink-0 text-info" : "size-3.5 shrink-0 text-muted-foreground"
        }
        aria-hidden="true"
      />
      {active ? (
        <span className="truncate font-medium text-info">
          {labels.linkageActiveSummary(
            active.name,
            formatHqNumber(linkage.linkedProjectIds.size, formatValue),
            formatHqNumber(linkage.linkedDeliverableIds.size, formatValue),
          )}
        </span>
      ) : (
        <span className="truncate text-muted-foreground">{labels.linkageIdleHint}</span>
      )}
    </div>
  );
};

const HqMetricsGrid = (props: HqHeaderBarProps) => (
  <div className="grid grid-cols-1 gap-2 @[520px]:grid-cols-3">
    <HqMetricCard
      icon={<Activity className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
      label={props.labels.runningMetricLabel}
      value={formatHqNumber(props.runningAgents, props.formatValue)}
      tone="primary"
    />
    <HqMetricCard
      icon={<FolderKanban className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />}
      label={props.labels.projectsMetricLabel}
      value={formatHqNumber(props.projectCount, props.formatValue)}
      tone="neutral"
    />
    <HqMetricCard
      icon={
        <ShieldAlert
          className={
            props.pendingSignOffs > 0
              ? "size-3.5 shrink-0 text-warning"
              : "size-3.5 shrink-0 text-muted-foreground"
          }
          aria-hidden="true"
        />
      }
      label={props.labels.pendingSignOffMetricLabel}
      value={formatHqNumber(props.pendingSignOffs, props.formatValue)}
      tone={props.pendingSignOffs > 0 ? "warning" : "neutral"}
    />
  </div>
);

export const HqHeaderBar = (props: HqHeaderBarProps) => (
  <header data-slot="agent-hq-header" className="shrink-0 border-b border-border bg-card">
    <div className="flex flex-col gap-3 px-4 py-3">
      <div className="min-w-0">
        <h2 className="m-0 text-sm font-semibold tracking-[-0.01em] text-foreground">
          {props.title || props.labels.defaultTitle}
        </h2>
        {props.subtitle && (
          <p className="mt-0.5 mb-0 text-xs text-muted-foreground">{props.subtitle}</p>
        )}
      </div>
      <HqMetricsGrid {...props} />
    </div>
    <HqLinkageStatusBar
      linkage={props.linkage}
      labels={props.labels}
      formatValue={props.formatValue}
    />
  </header>
);
