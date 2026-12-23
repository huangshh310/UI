"use client";

import { Activity, FolderKanban, GitBranch, Search, ShieldAlert, X } from "lucide-react";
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
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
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
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  </div>
);

const HqFilterSearchField = ({
  value,
  onChange,
}: {
  value: string;
  onChange: (next: string) => void;
}) => (
  <div className="box-border flex h-7 w-full max-w-[240px] shrink-0 items-center gap-1.5 rounded-md bg-card px-2 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)]">
    <Search className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
    <input
      type="search"
      value={value}
      onChange={(event) => onChange(event.target.value)}
      placeholder="筛选智能体、项目或产出..."
      aria-label="筛选智能体、项目或产出"
      className="box-border min-w-0 flex-1 border-0 bg-transparent text-xs text-foreground outline-none placeholder:text-muted-foreground"
    />
    {value.length > 0 && (
      <button
        type="button"
        aria-label="清空筛选"
        onClick={() => onChange("")}
        className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X className="size-3" aria-hidden="true" />
      </button>
    )}
  </div>
);

const HqLinkageFilterBar = ({
  linkage,
  labels,
  formatValue,
  searchQuery,
  onSearchQueryChange,
}: {
  linkage: HqLinkageSnapshot;
  labels: AgentHqScreenLabels;
  formatValue?: (value: number) => string;
  searchQuery: string;
  onSearchQueryChange: (query: string) => void;
}) => {
  const active = linkage.activeAgent;
  return (
    <div
      data-slot="agent-hq-linkage-bar"
      data-active-agent={active ? active.id : undefined}
      className="flex min-h-9 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5 text-xs"
    >
      <div className="flex min-w-0 flex-1 items-center gap-2">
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
      <HqFilterSearchField value={searchQuery} onChange={onSearchQueryChange} />
    </div>
  );
};

const HqMetricsGrid = (props: HqHeaderBarProps) => (
  <div className="border-b border-border/60 bg-card px-4 py-2.5">
    <div className="grid grid-cols-1 gap-2.5 @[520px]:grid-cols-3">
      <HqMetricCard
        icon={<Activity className="size-3.5 shrink-0 text-info" aria-hidden="true" />}
        label={props.labels.runningMetricLabel}
        value={formatHqNumber(props.runningAgents, props.formatValue)}
        tone="primary"
      />
      <HqMetricCard
        icon={
          <FolderKanban className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        }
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
  </div>
);

export const HqHeaderBar = (props: HqHeaderBarProps) => (
  <header data-slot="agent-hq-header" className="shrink-0 bg-card">
    <div className="flex min-h-10 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex min-w-0 items-baseline gap-2.5">
        <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
          {props.title || props.labels.defaultTitle}
        </h2>
        {props.subtitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{props.subtitle}</p>
        )}
      </div>
      {props.pendingSignOffs > 0 && (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-[5px] bg-warning/15 px-1.5 py-0.5 font-mono text-[11px] font-medium text-warning tabular-nums">
          {props.labels.pendingSignOffMetricLabel}{" "}
          {formatHqNumber(props.pendingSignOffs, props.formatValue)}
        </span>
      )}
    </div>
    <HqMetricsGrid {...props} />
    <HqLinkageFilterBar
      linkage={props.linkage}
      labels={props.labels}
      formatValue={props.formatValue}
      searchQuery={props.searchQuery}
      onSearchQueryChange={props.onSearchQueryChange}
    />
  </header>
);
