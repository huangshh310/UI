import { cn } from "@matt-ui/utils";
import { MessageSquare } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useId } from "react";
import type { PipeView, Stage } from "./decision-pipeline.model.js";
import { StageText } from "./decision-pipeline.stage.js";
import type { DecisionPipelineLabels, PipeRun } from "./decision-pipeline.types.js";
import { pipeButton, pipeCard } from "./decision-pipeline.variants.js";
interface StageProps {
  node: Stage;
  incoming: string;
  open: boolean;
  toggle: () => void;
  view: PipeView;
}
export function StageButton({ node, incoming, open, toggle, view }: StageProps) {
  const { labels } = view;
  const id = useId();
  const complete = node.status === "done";
  return (
    <>
      <button
        type="button"
        className={cn(
          pipeButton,
          pipeCard,
          "focus-visible:ring-ring",
          node.status === "working" && "bg-linear-to-l from-trail/10 to-card ring-trail/30",
          open && "ring-info",
        )}
        data-slot="decision-pipeline-stage"
        data-status={node.status}
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={toggle}
        onBlur={() => {
          if (open) toggle();
        }}
      >
        <StageText node={node} view={view} />
      </button>
      {open && (
        <div
          id={id}
          className="relative z-(--ui-z-popover) mt-2 grid gap-1 rounded-lg bg-popover p-3 break-words text-popover-foreground shadow-lg ring-1 ring-border @min-[720px]/pipeline:absolute @min-[720px]/pipeline:inset-x-0"
        >
          <span className="text-muted-foreground">{labels.received}</span>
          {node.status === "waiting" ? labels.statuses.waiting : incoming}
          <span className="mt-1 text-muted-foreground">{labels.passedOn}</span>
          {complete ? node.wire : labels.statuses[node.status]}
        </div>
      )}
    </>
  );
}
export function PipeWire({ turn, label }: { turn: boolean; label?: string }) {
  const reduce = useReducedMotion();
  return (
    <div
      aria-hidden
      className={cn(
        "pointer-events-none absolute top-full left-1/2 flex h-12 w-px items-center justify-center bg-trail/30",
        turn
          ? "@min-[720px]/pipeline:right-1/2 @min-[720px]/pipeline:left-auto @min-[720px]/pipeline:h-[76px] @min-[720px]/pipeline:w-[calc(200%+168px)] @min-[720px]/pipeline:bg-transparent"
          : "@min-[720px]/pipeline:top-1/2 @min-[720px]/pipeline:left-full @min-[720px]/pipeline:h-px @min-[720px]/pipeline:w-[84px]",
      )}
    >
      {turn && (
        <svg
          viewBox="0 0 600 76"
          preserveAspectRatio="none"
          className="absolute inset-0 hidden size-full overflow-visible text-trail/35 @min-[720px]/pipeline:block"
        >
          <path
            vectorEffect="non-scaling-stroke"
            d="M600 0 V26 Q600 38 588 38 H12 Q0 38 0 50 V76"
            fill="none"
            stroke="currentColor"
          />
          <circle cy="76" r="3" fill="var(--ui-card)" stroke="currentColor" />
          <circle cx="600" r="3" fill="var(--ui-card)" stroke="currentColor" />
        </svg>
      )}
      {!turn && (
        <span className="absolute inset-x-0 hidden justify-between @min-[720px]/pipeline:flex">
          <i className="-ml-0.5 size-1.5 rounded-full bg-card ring-1 ring-trail/50" />
          <i className="-mr-0.5 size-1.5 rounded-full bg-card ring-1 ring-trail/50" />
        </span>
      )}
      {label && (
        <motion.span
          key={label}
          initial={false}
          animate={{ x: reduce ? 0 : [turn ? 32 : -22, 0] }}
          className="absolute max-w-[84px] -translate-y-3 truncate rounded-sm bg-card px-1.5 py-0.5 font-mono text-[11px] text-trail-strong shadow-sm"
        >
          {label}
        </motion.span>
      )}
    </div>
  );
}
export function PipeRequest({ run, labels }: { run: PipeRun; labels: DecisionPipelineLabels }) {
  return (
    <div className={pipeCard} data-slot="decision-pipeline-request">
      <div className="flex items-center gap-2 p-2">
        <span className="grid size-6 place-items-center rounded-md bg-trail/10 text-trail-strong">
          {run.source?.logo ?? <MessageSquare size={14} aria-hidden />}
        </span>
        <span>
          <strong className="block font-medium">{run.source?.name ?? labels.request}</strong>
          <span className="block text-muted-foreground">{labels.input}</span>
        </span>
      </div>
      <div className="flex-1 rounded-md bg-muted/40 p-2.5">
        <strong className="mb-1 block truncate text-[13px] font-medium" title={run.title}>
          {run.title}
        </strong>
        <span className="line-clamp-3 text-muted-foreground">{run.text}</span>
      </div>
    </div>
  );
}
