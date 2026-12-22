import { cn } from "@matt-ui/utils";
import { CircleDot, GitBranch, GitMerge, GitPullRequest, Users } from "lucide-react";
import { issuePriorityLabel } from "./agent-issue-stack.model.js";
import type { AgentIssue, AgentIssueStackLabels } from "./agent-issue-stack.types.js";
import { issueLevelBars } from "./agent-issue-stack.variants.js";

const issueRefs = { pr: GitPullRequest, merged: GitMerge, branch: GitBranch };

export interface IssueViewConfig {
  labels: AgentIssueStackLabels;
  formatValue: (value: number) => string;
}

function IssueTile({ issue }: { issue: AgentIssue }) {
  return (
    <span
      aria-hidden
      className="inline-flex size-6 shrink-0 items-center justify-center rounded-md text-palette-blue [&_svg]:size-3.5"
      style={{
        color: issue.color,
        backgroundColor: "color-mix(in srgb,currentColor 12%,transparent)",
      }}
    >
      {issue.icon ?? <CircleDot />}
    </span>
  );
}

function IssueReference({ item }: { item: NonNullable<AgentIssue["ref"]> }) {
  const Icon = issueRefs[item.kind];
  return (
    <span data-issue-ref="" title={item.label} className="inline-flex min-w-0 items-center gap-1">
      <Icon aria-hidden size={12} className="shrink-0" />
      <span className="truncate">{item.label}</span>
    </span>
  );
}

function IssuePriority({
  priority,
  labels,
}: {
  priority: NonNullable<AgentIssue["priority"]>;
  labels: AgentIssueStackLabels;
}) {
  const text = issuePriorityLabel(priority, labels);
  const bars = issueLevelBars[priority];
  return (
    <span className="inline-flex items-center gap-1.5" title={labels.priorityTitle(text)}>
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="currentColor"
        className={priority === "urgent" ? "text-destructive" : undefined}
      >
        {[4, 8, 12].map((h, i) => (
          <rect
            key={h}
            x={i * 4.5 + 1}
            y={13 - h}
            width={3.4}
            height={h}
            rx={1}
            opacity={i < bars ? 1 : 0.2}
          />
        ))}
      </svg>
      <span className="sr-only">{labels.priorityLabel}</span>
      {text}
    </span>
  );
}

function IssueImpact({ issue, view }: { issue: AgentIssue; view: IssueViewConfig }) {
  if (issue.users !== undefined) {
    const formatted = view.formatValue(issue.users);
    return (
      <span
        className="inline-flex items-center gap-1"
        title={view.labels.impactUsersTitle(formatted)}
      >
        <Users size={13} aria-hidden />
        <span className="sr-only">{view.labels.impactUsersPrefix}</span>
        {formatted}
      </span>
    );
  }
  if (!issue.diff) return null;
  const addText = view.formatValue(issue.diff.add);
  const delText = view.formatValue(issue.diff.del);
  return (
    <span className="tabular-nums" title={view.labels.diffTitle(addText, delText)}>
      <span className="sr-only">{view.labels.diffPrefix}</span>+{addText} −{delText}
    </span>
  );
}

function IssueOwner({
  owner,
  labels,
}: {
  owner: NonNullable<AgentIssue["owner"]>;
  labels: AgentIssueStackLabels;
}) {
  let seed = 5381;
  for (let i = 0; i < owner.id.length; i++) seed = (seed * 33) ^ owner.id.charCodeAt(i);
  const label = owner.working ? labels.ownerWorking(owner.name) : owner.name;
  return (
    <span title={label} className="ml-auto flex min-w-0 items-center gap-1.5">
      <span className="truncate">{label}</span>
      <svg
        aria-hidden
        width="14"
        height="14"
        viewBox="0 0 15 15"
        className="shrink-0 fill-current text-palette-blue"
        style={{ color: owner.color }}
      >
        {Array.from({ length: 9 }, (_, i) => (
          <rect
            key={i}
            x={(i % 3) * 5 + 1}
            y={Math.floor(i / 3) * 5 + 1}
            width="3.5"
            height="3.5"
            rx="0.5"
            opacity={(seed >> i) & 1 ? 1 : 0.25}
            className={cn(
              owner.working &&
                i === Math.abs(seed % 9) &&
                "animate-pulse motion-reduce:animate-none",
            )}
          />
        ))}
      </svg>
    </span>
  );
}

export function IssueStrip({ issue }: { issue: AgentIssue }) {
  return (
    <div data-issue-strip="" className="flex h-11 w-full items-center gap-2 px-2.5">
      <IssueTile issue={issue} />
      <span className="min-w-0 flex-1 truncate font-medium text-card-foreground">
        {issue.title}
      </span>
      {issue.ref && (
        <span className="hidden max-w-[32%] min-w-0 @min-[320px]/issue:inline-flex">
          <IssueReference item={issue.ref} />
        </span>
      )}
    </div>
  );
}

export function IssueCard({ issue, view }: { issue: AgentIssue; view: IssueViewConfig }) {
  return (
    <div data-slot="agent-issue-stack-card" className="flex h-[164px] w-full flex-col px-4 py-3.5">
      <div className="flex items-center gap-2">
        <IssueTile issue={issue} />
        {issue.ref && <IssueReference item={issue.ref} />}
        {issue.time && <span className="ml-auto max-w-[45%] shrink-0 truncate">{issue.time}</span>}
      </div>
      <div
        className="mt-2.5 truncate text-sm leading-5 font-medium text-card-foreground"
        title={issue.title}
      >
        {issue.title}
      </div>
      <div className="mt-1 line-clamp-2 text-[13px] leading-5 wrap-anywhere" title={issue.text}>
        {issue.text}
      </div>
      <div className="mt-auto flex items-center gap-2.5 whitespace-nowrap">
        <IssuePriority priority={issue.priority ?? "medium"} labels={view.labels} />
        <IssueImpact issue={issue} view={view} />
        {issue.owner && <IssueOwner owner={issue.owner} labels={view.labels} />}
      </div>
    </div>
  );
}
