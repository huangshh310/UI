"use client";

import {
  DataState,
  resolveDataStatus,
  useAdaptedData,
  type DataStatus,
} from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import { X } from "lucide-react";
import { useMemo, useState } from "react";
import { FindingFeed } from "./agent-findings.feed.js";
import { FindingCounts, FindingHeader } from "./agent-findings.header.js";
import {
  DEFAULT_AGENT_FINDINGS_LABELS,
  emptyCounts,
  latestFindings,
  summarize,
  type Counts,
} from "./agent-findings.model.js";
import type {
  AgentFindingsBaseProps,
  AgentFindingsData,
  AgentFindingsLabels,
  AgentFindingsProps,
  FindingAgent,
  FindingAgentStatus,
} from "./agent-findings.types.js";
import { agentFindingsVariants, findingButton, findingStyles } from "./agent-findings.variants.js";

function FindingProgress({ agent, status }: { agent: FindingAgent; status: FindingAgentStatus }) {
  const fraction = agent.total > 0 ? Math.min(1, Math.max(0, agent.done / agent.total)) : 0;
  return (
    <>
      <span
        aria-hidden="true"
        className="relative h-1.5 w-1/5 max-w-32 shrink-0 overflow-hidden rounded-full bg-foreground/[0.06]"
      >
        <span
          data-finding-progress={status}
          className={cn(
            "relative block h-full overflow-hidden rounded-full",
            status === "failed" && "bg-destructive/50",
            status === "paused" && "bg-warning/40",
            status === "done" && "bg-foreground/5",
          )}
          style={{ width: `${fraction * 100}%` }}
        />
      </span>
      <span className="sr-only text-right text-xs leading-4 text-muted-foreground @min-[480px]/findings:not-sr-only @min-[480px]/findings:min-w-[41px]">
        {agent.done}/{agent.total}
      </span>
    </>
  );
}

interface FindingRowProps {
  agent: FindingAgent;
  counts: Counts;
  filter: string | undefined;
  select: (id: string | null) => void;
  labels: AgentFindingsLabels;
}
function FindingRow({ agent, counts, filter, select, labels }: FindingRowProps) {
  const status = agent.status ?? (agent.done >= agent.total ? "done" : "running");
  const step = status === "running" && agent.step ? agent.step : labels.status[status];
  const selected = filter === agent.id;
  return (
    <li>
      <button
        type="button"
        title={agent.model ? `${agent.name} · ${agent.model}` : agent.name}
        aria-pressed={selected}
        onClick={() => select(selected ? null : agent.id)}
        className={cn(
          findingButton,
          "group flex h-12 w-full items-center gap-2 px-2.5 @min-[480px]/findings:gap-3 aria-pressed:bg-foreground/5",
          filter !== undefined && !selected && "text-muted-foreground",
        )}
      >
        <span
          aria-hidden="true"
          className="grid size-6 shrink-0 place-items-center overflow-hidden rounded-md bg-card text-[10px] font-medium shadow-xs ring-1 ring-border"
        >
          {agent.avatar ?? agent.name.slice(0, 1)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[13px] leading-[18px] font-medium">
            {agent.name}
          </span>
          <span
            key={step}
            data-finding-step=""
            className="block truncate text-xs leading-4 text-muted-foreground"
          >
            {step}
          </span>
        </span>
        <FindingProgress agent={agent} status={status} />
        <FindingCounts counts={counts} summary={false} labels={labels} />
      </button>
    </li>
  );
}

function FindingFilter({
  active,
  select,
  labels,
}: {
  active: FindingAgent | undefined;
  select: FindingRowProps["select"];
  labels: AgentFindingsLabels;
}) {
  return (
    <div className="mt-1 flex h-10 items-center gap-2 border-0 border-t border-solid border-border px-4 text-muted-foreground">
      <span className="shrink-0 text-[11px] font-medium tracking-wide">{labels.latest}</span>
      {active && (
        <button
          type="button"
          aria-label={labels.clearFilter(active.name)}
          className={cn(
            findingButton,
            "inline-flex h-6 min-w-0 items-center gap-1 rounded-md bg-muted px-1.5 text-xs text-foreground hover:bg-accent",
          )}
          onClick={() => select(null)}
        >
          <span className="truncate">{active.name}</span>
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

const EMPTY: AgentFindingsData = { agents: [], findings: [] };

function useFilter({ filter, defaultFilter, onFilterChange }: AgentFindingsBaseProps) {
  const [inner, setInner] = useState(defaultFilter ?? null);
  const select = (next: string | null) => {
    if (filter === undefined) setInner(next);
    onFilterChange?.(next);
  };
  return [filter === undefined ? inner : filter, select] as const;
}

interface BodyProps {
  data: AgentFindingsData;
  props: AgentFindingsBaseProps;
  labels: AgentFindingsLabels;
  counts: Map<string, Counts>;
}

function FindingsBody({ data, props, labels, counts }: BodyProps) {
  const { agents, findings } = data;
  const rows = props.rows ?? 4;
  const [filter, select] = useFilter(props);
  const active = agents.find((agent) => agent.id === filter);
  const visible = useMemo(
    () => latestFindings(findings, active?.id, rows),
    [findings, active?.id, rows],
  );
  return (
    <>
      <ul
        className="m-0 list-none p-0"
        aria-label={labels.agentList}
        data-slot="agent-findings-agents"
      >
        {agents.map((agent) => (
          <FindingRow
            key={agent.id}
            agent={agent}
            counts={counts.get(agent.id) ?? emptyCounts}
            filter={active?.id}
            select={select}
            labels={labels}
          />
        ))}
      </ul>
      <FindingFilter active={active} select={select} labels={labels} />
      <FindingFeed
        findings={visible}
        agents={agents}
        now={props.now}
        onOpen={props.onOpen}
        labels={labels}
      />
    </>
  );
}

const FindingsState = ({
  status,
  props,
  labels,
}: {
  status: DataStatus;
  props: AgentFindingsBaseProps;
  labels: AgentFindingsLabels;
}) => (
  <DataState
    className="p-4"
    status={status}
    error={props.error}
    onRetry={props.onRetry}
    loadingState={props.loadingState}
    emptyState={props.emptyState}
    errorState={props.errorState}
    labels={labels}
  />
);

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AgentFindingsProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    rows: _rows,
    now: _now,
    filter: _filter,
    defaultFilter: _defaultFilter,
    onFilterChange: _onFilterChange,
    labels: _labels,
    onOpen: _onOpen,
    className: _className,
    ...rest
  } = props;
  return rest;
}

/**
 * AgentFindings：并行检查面板。数据由使用者提供（data，可经 adapter 转换），
 * 组件负责进度、按智能体筛选、最新发现滚动、加载 / 空 / 错误状态与打开回调。
 */
export function AgentFindings<TSource = AgentFindingsData>(props: AgentFindingsProps<TSource>) {
  const data = useAdaptedData(props) ?? EMPTY;
  const status = resolveDataStatus(props.status, data.agents.length === 0);
  const { labels: custom } = props;
  const labels = useMemo(() => ({ ...DEFAULT_AGENT_FINDINGS_LABELS, ...custom }), [custom]);
  const { counts, total } = useMemo(() => summarize(data.findings), [data.findings]);
  return (
    <div
      {...nativeDivProps(props)}
      data-slot="agent-findings"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(agentFindingsVariants, props.className)}
    >
      <style>{findingStyles}</style>
      <FindingHeader
        title={props.title ?? labels.title}
        agents={data.agents}
        counts={total}
        labels={labels}
      />
      {status === "success" ? (
        <FindingsBody data={data} props={props} labels={labels} counts={counts} />
      ) : (
        <FindingsState status={status} props={props} labels={labels} />
      )}
    </div>
  );
}
