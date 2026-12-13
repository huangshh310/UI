"use client";

import { cn } from "@matt-ui/utils";
import { Sparkles, X } from "lucide-react";
import { useMemo, useState } from "react";
import { FindingFeed, FindingMark, severityNames } from "./agent-findings.feed.js";
import type { AgentFindingsProps, Finding, FindingAgent } from "./agent-findings.types.js";
import {
  agentFindingsVariants,
  findingButton,
  findingColors,
  findingStyles,
} from "./agent-findings.variants.js";

const statusNames = { running: "检查中", done: "已完成", paused: "已暂停", failed: "检查失败" };
type Counts = { critical: number; warning: number };
const emptyCounts: Counts = { critical: 0, warning: 0 };

function summarize(findings: readonly Finding[]) {
  const total = { ...emptyCounts };
  const counts = new Map<string, Counts>();
  for (const { agentId, severity } of findings) {
    if (severity === "note") continue;
    const current = counts.get(agentId) ?? { ...emptyCounts };
    current[severity]++;
    total[severity]++;
    counts.set(agentId, current);
  }
  return { total, counts };
}

function latestFindings(findings: readonly Finding[], filter: string | undefined, rows: number) {
  const recent: Finding[] = [];
  const limit = Math.max(1, Math.floor(rows));
  for (const item of findings) {
    if (filter !== undefined && item.agentId !== filter) continue;
    if (recent.length === limit && recent[limit - 1]!.at >= item.at) continue;
    const index = recent.findIndex((other) => other.at < item.at);
    if (index < 0) recent.push(item);
    else recent.splice(index, 0, item);
    if (recent.length > limit) recent.pop();
  }
  return recent;
}

function FindingCounts({ counts, summary }: { counts: Counts; summary: boolean }) {
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center whitespace-nowrap text-xs leading-4",
        summary ? "gap-3" : "min-w-[60px] justify-end gap-2.5",
      )}
    >
      {(["critical", "warning"] as const).map((kind) => (
        <span
          key={kind}
          className={cn(
            "inline-flex items-center",
            summary ? "gap-1.5" : "gap-1",
            counts[kind] ? findingColors[kind] : "text-muted-foreground",
          )}
        >
          <span className={cn("inline-flex", !counts[kind] && "opacity-30")}>
            {summary ? (
              <span className="size-1.5 rounded-full bg-current" />
            ) : (
              <FindingMark severity={kind} />
            )}
          </span>
          <span>{counts[kind]}</span>
          <span className={summary ? undefined : "sr-only"}>{severityNames[kind]}</span>
        </span>
      ))}
    </span>
  );
}

function FindingHeader({
  agents,
  title,
  counts,
}: {
  agents: readonly FindingAgent[];
  title: string;
  counts: Counts;
}) {
  let done = 0;
  let total = 0;
  for (const agent of agents) {
    done += agent.done;
    total += agent.total;
  }
  return (
    <div className="flex h-12 items-center gap-2.5 border-0 border-b border-solid border-border px-4">
      <Sparkles size={15} className="shrink-0 text-(--finding-blue)" aria-hidden="true" />
      <span className="truncate text-sm font-medium">{title}</span>
      <span className="hidden shrink-0 text-muted-foreground @min-[480px]/findings:inline">
        {done}/{total} 项检查
      </span>
      <span className="flex-1" />
      <FindingCounts counts={counts} summary />
    </div>
  );
}

function FindingProgress({
  agent,
  status,
}: {
  agent: FindingAgent;
  status: keyof typeof statusNames;
}) {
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
  select: (id: string | undefined) => void;
}
function FindingRow({ agent, counts, filter, select }: FindingRowProps) {
  const status = agent.status ?? (agent.done >= agent.total ? "done" : "running");
  const step = status === "running" && agent.step ? agent.step : statusNames[status];
  const selected = filter === agent.id;
  return (
    <li>
      <button
        type="button"
        title={agent.model ? `${agent.name} · ${agent.model}` : agent.name}
        aria-pressed={selected}
        onClick={() => select(selected ? undefined : agent.id)}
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
        <FindingCounts counts={counts} summary={false} />
      </button>
    </li>
  );
}

function FindingFilter({
  active,
  select,
}: {
  active: FindingAgent | undefined;
  select: FindingRowProps["select"];
}) {
  return (
    <div className="mt-1 flex h-10 items-center gap-2 border-0 border-t border-solid border-border px-4 text-muted-foreground">
      <span className="shrink-0 text-[11px] font-medium tracking-wide">最新发现</span>
      {active && (
        <button
          type="button"
          aria-label={`清除筛选，当前仅显示${active.name}`}
          className={cn(
            findingButton,
            "inline-flex h-6 min-w-0 items-center gap-1 rounded-md bg-muted px-1.5 text-xs text-foreground hover:bg-accent",
          )}
          onClick={() => select(undefined)}
        >
          <span className="truncate">{active.name}</span>
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

export function AgentFindings({
  agents,
  findings,
  title = "并行检查",
  rows = 4,
  now,
  onOpen,
  className,
  ...props
}: AgentFindingsProps) {
  const [filter, select] = useState<string>();
  const active = agents.find((agent) => agent.id === filter);
  const { counts, total } = useMemo(() => summarize(findings), [findings]);
  const visible = useMemo(
    () => latestFindings(findings, active?.id, rows),
    [findings, active?.id, rows],
  );
  return (
    <div {...props} data-slot="agent-findings" className={cn(agentFindingsVariants, className)}>
      <style>{findingStyles}</style>
      <FindingHeader title={title} agents={agents} counts={total} />
      <ul className="m-0 list-none p-0" aria-label="智能体检查进度">
        {agents.map((agent) => (
          <FindingRow
            key={agent.id}
            agent={agent}
            counts={counts.get(agent.id) ?? emptyCounts}
            filter={active?.id}
            select={select}
          />
        ))}
      </ul>
      <FindingFilter active={active} select={select} />
      <FindingFeed findings={visible} agents={agents} now={now} onOpen={onOpen} />
    </div>
  );
}
