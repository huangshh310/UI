import { cn } from "@matt-ui/utils";
import { CheckCircle2, FileSearch, GitFork, LucideSparkles, UserRound } from "lucide-react";
import type { PipeView, Stage } from "./decision-pipeline.model.js";

const icons = new Map([
  [
    "extract",
    <FileSearch key="extract" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "check",
    <CheckCircle2 key="check" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "route",
    <GitFork key="route" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
  [
    "review",
    <UserRound key="review" className="shrink-0 text-muted-foreground" size={15} aria-hidden />,
  ],
]);

export function StageText({ node, view }: { node: Stage; view: PipeView }) {
  const outcome = node.kind === "review" || node.kind === "action";
  const ready = node.status === "done";
  return (
    <>
      <StageHead node={node} ready={ready} outcome={outcome} view={view} />
      <StageBody node={node} ready={ready} outcome={outcome} view={view} />
      <span className="flex h-6 items-center gap-2 px-2 text-[11px] text-muted-foreground tabular-nums">
        {ready && node.result ? (
          <>
            {view.formatDuration(node.result.ms)} · {view.formatCost(node.result.cost)}
            <span className="ml-auto">{node.result.score?.toFixed(2)}</span>
          </>
        ) : (
          "–"
        )}
      </span>
    </>
  );
}
interface StageLabelProps {
  node: Stage;
  ready: boolean;
  outcome: boolean;
  view: PipeView;
}
function StageHead({ node, outcome, ready, view }: StageLabelProps) {
  const { labels } = view;
  const icon = icons.get(node.kind) ?? (
    <LucideSparkles className="shrink-0" size={15} aria-hidden />
  );
  return (
    <span className="flex items-center gap-2 p-2">
      <span className="grid size-6 shrink-0 place-items-center rounded-md bg-card shadow-sm ring-1 ring-border/50">
        {node.logo ?? icon}
      </span>
      <span className="min-w-0 flex-1">
        <strong className="block truncate text-[13px] font-medium">{node.label}</strong>
        <span className="block truncate text-[11px] text-muted-foreground">
          {outcome
            ? node.question
            : Object.hasOwn(labels.kinds, node.kind)
              ? labels.kinds[node.kind]
              : node.kind}
        </span>
      </span>
      <span
        className={cn(
          "size-2 rounded-full",
          ready
            ? "bg-success/70"
            : node.status === "working"
              ? "bg-trail motion-safe:animate-pulse"
              : "bg-border",
        )}
      />
      <span className="sr-only">{labels.statuses[node.status]}</span>
    </span>
  );
}
function StageBody({ node, outcome, ready, view }: StageLabelProps) {
  const { labels } = view;
  return (
    <span className="grid gap-1.5 rounded-md bg-muted/40 p-2.5">
      <span className="grid grid-cols-[48px_1fr] gap-1">
        <span className="text-muted-foreground">{outcome ? labels.result : labels.asks}</span>
        <span className="truncate" title={node.question}>
          {outcome ? (ready ? node.value : "–") : node.question}
        </span>
      </span>
      <span className="grid grid-cols-[48px_1fr] gap-1">
        <span className="text-muted-foreground">{outcome ? labels.calls : labels.answer}</span>
        <strong className="truncate font-medium" title={ready ? node.value : undefined}>
          {ready
            ? outcome
              ? node.wire
              : node.value
            : node.status === "working"
              ? labels.working
              : "–"}{" "}
        </strong>
      </span>
    </span>
  );
}
