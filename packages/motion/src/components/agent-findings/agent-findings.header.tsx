import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { FindingMark } from "./agent-findings.feed.js";
import type { Counts } from "./agent-findings.model.js";
import type { AgentFindingsLabels, FindingAgent } from "./agent-findings.types.js";
import { findingColors } from "./agent-findings.variants.js";

export function FindingCounts({
  counts,
  summary,
  labels,
}: {
  counts: Counts;
  summary: boolean;
  labels: AgentFindingsLabels;
}) {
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
          <span className={summary ? undefined : "sr-only"}>{labels.severity[kind]}</span>
        </span>
      ))}
    </span>
  );
}

export function FindingHeader({
  agents,
  title,
  counts,
  labels,
}: {
  agents: readonly FindingAgent[];
  title: ReactNode;
  counts: Counts;
  labels: AgentFindingsLabels;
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
        {labels.checks(done, total)}
      </span>
      <span className="flex-1" />
      <FindingCounts counts={counts} summary labels={labels} />
    </div>
  );
}
