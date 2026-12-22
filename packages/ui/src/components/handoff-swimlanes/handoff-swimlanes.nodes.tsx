import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { AlertCircle, Check, Clock, X } from "lucide-react";
import { SwimTaskPopoverCard } from "./handoff-swimlanes.cards.js";
import { getNodeCenter, type SwimCanvasMetrics } from "./handoff-swimlanes.edges.js";
import { SwimLaneMark } from "./handoff-swimlanes.glyph.js";
import type {
  PositionedSwimTask,
  ResolvedSwimLane,
  SwimGraphModel,
} from "./handoff-swimlanes.model.js";
import type { SwimTask, SwimTaskStatus, SwimlanesSurface } from "./handoff-swimlanes.types.js";
import { swimSurfaceStyles, swimToneStyles, type SwimView } from "./handoff-swimlanes.variants.js";

const GATE_RING_CLASS: Record<SwimTaskStatus, string> = {
  waiting: "bg-context-tools/15 text-warning ring-context-tools/70",
  done: "bg-kept/12 text-success ring-kept/45",
  failed: "bg-destructive/12 text-destructive ring-destructive/55",
  queued: "text-muted-foreground ring-border",
  active: "bg-trail/12 text-trail-strong ring-trail/55",
  skipped: "text-muted-foreground ring-border",
};

function StartEndGlyph({ kind, done }: { kind: "start" | "end"; done: boolean }) {
  return (
    <span
      className={cn(
        "inline-block size-4 rounded-full bg-card transition-colors duration-(--ui-duration-fast)",
        kind === "end" && done
          ? "ring-[2.5px] ring-foreground"
          : "ring-[1.5px] ring-muted-foreground/55",
      )}
    />
  );
}

function GateDiamondGlyph({ node }: { node: PositionedSwimTask }) {
  const waiting = node.status === "waiting";
  return (
    <span className="flex flex-col items-center gap-1">
      <span
        data-slot="swim-gate-diamond"
        data-waiting={waiting ? "true" : undefined}
        className={cn(
          "inline-flex size-6 rotate-45 items-center justify-center rounded-[4px] bg-card ring-1 transition-colors duration-(--ui-duration-fast)",
          GATE_RING_CLASS[node.status],
        )}
      >
        <span className="-rotate-45 inline-flex items-center justify-center">
          {waiting && <Clock aria-hidden="true" className="size-3" />}
          {node.status === "done" && <Check aria-hidden="true" className="size-3 stroke-[2.5]" />}
          {node.status === "failed" && <X aria-hidden="true" className="size-3 stroke-[2.5]" />}
        </span>
      </span>
      <span
        className={cn(
          "max-w-[92px] truncate rounded px-1.5 py-px text-[10.5px] leading-3.5 font-medium",
          waiting ? "bg-context-tools/18 text-warning" : "bg-muted/80 text-muted-foreground",
        )}
      >
        {node.task.title}
      </span>
    </span>
  );
}

function TaskStatusPrefix({
  node,
  laneInfo,
}: {
  node: PositionedSwimTask;
  laneInfo: ResolvedSwimLane;
}) {
  if (node.status === "done") {
    return (
      <Check
        aria-hidden="true"
        className={cn("mt-0.5 size-3 shrink-0 stroke-[2.5]", swimToneStyles[laneInfo.tone].text)}
      />
    );
  }
  if (node.status === "active") {
    return (
      <span className="mt-0.5 shrink-0">
        <SwimLaneMark laneInfo={laneInfo} active size="sm" />
      </span>
    );
  }
  if (node.status === "failed") {
    return <AlertCircle aria-hidden="true" className="mt-0.5 size-3 shrink-0 text-destructive" />;
  }
  return null;
}

function TaskBoxGlyph({
  node,
  laneInfo,
  surface,
  width,
}: {
  node: PositionedSwimTask;
  laneInfo: ResolvedSwimLane;
  surface: SwimlanesSurface;
  width: number;
}) {
  const tone = swimToneStyles[laneInfo.tone];
  const cardTone =
    node.status === "active"
      ? tone.activeCard
      : node.status === "done"
        ? tone.doneCard
        : node.status === "failed"
          ? "bg-destructive/10 ring-destructive/50 text-foreground"
          : "bg-card/85 ring-border text-muted-foreground opacity-75";

  return (
    <span
      style={{ width }}
      className={cn(
        "relative flex min-h-[38px] items-start gap-1.5 overflow-hidden px-2.5 py-1.5 text-left ring-1 ring-inset transition-all duration-(--ui-duration-fast)",
        swimSurfaceStyles[surface].nodeRadius,
        cardTone,
      )}
    >
      {node.status === "active" && (
        <span
          data-slot="swim-node-shimmer"
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 w-10 bg-gradient-to-r from-transparent via-white/45 to-transparent dark:via-white/15"
        />
      )}
      <TaskStatusPrefix node={node} laneInfo={laneInfo} />
      <span className="line-clamp-2 text-[11.5px] leading-4 font-medium">{node.task.title}</span>
    </span>
  );
}

function SwimNodeFace({
  node,
  laneInfo,
  model,
  metrics,
  surface,
}: {
  node: PositionedSwimTask;
  laneInfo: ResolvedSwimLane;
  model: SwimGraphModel;
  metrics: SwimCanvasMetrics;
  surface: SwimlanesSurface;
}) {
  if (node.kind === "start" || node.kind === "end") {
    return <StartEndGlyph kind={node.kind} done={model.runStatus === "done"} />;
  }
  if (node.kind === "gate") return <GateDiamondGlyph node={node} />;
  return (
    <TaskBoxGlyph node={node} laneInfo={laneInfo} surface={surface} width={metrics.nodeWidth} />
  );
}

interface SwimNodeButtonProps {
  node: PositionedSwimTask;
  model: SwimGraphModel;
  metrics: SwimCanvasMetrics;
  surface: SwimlanesSurface;
  view: SwimView;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApprove?: (task: SwimTask) => void;
  onReject?: (task: SwimTask) => void;
}

export function SwimNodeButton(p: SwimNodeButtonProps) {
  const { node, model, metrics, surface, view, open, onOpenChange } = p;
  const laneInfo = model.laneById.get(node.task.lane)!;
  const center = getNodeCenter(node.column, node.laneIndex, metrics);
  const ariaLabel = `${node.task.title}，${laneInfo.lane.name}，${view.labels.taskStatus[node.status]}`;

  return (
    <BasePopover.Root open={open} onOpenChange={onOpenChange}>
      <BasePopover.Trigger
        aria-label={ariaLabel}
        data-slot="swim-node"
        data-kind={node.kind}
        data-status={node.status}
        style={{ left: center.x, top: center.y }}
        className="m-0 absolute -translate-x-1/2 -translate-y-1/2 cursor-pointer appearance-none rounded-lg border-0 bg-transparent p-0 font-sans outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-card"
      >
        <SwimNodeFace
          node={node}
          laneInfo={laneInfo}
          model={model}
          metrics={metrics}
          surface={surface}
        />
      </BasePopover.Trigger>
      <SwimTaskPopoverCard
        node={node}
        model={model}
        surface={surface}
        view={view}
        onApprove={p.onApprove}
        onReject={p.onReject}
      />
    </BasePopover.Root>
  );
}
