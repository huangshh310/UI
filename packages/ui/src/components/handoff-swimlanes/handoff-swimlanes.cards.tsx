import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { ArrowRight, X } from "lucide-react";
import { SwimLaneMark } from "./handoff-swimlanes.glyph.js";
import type {
  PositionedSwimTask,
  ResolvedSwimLane,
  SwimGraphModel,
} from "./handoff-swimlanes.model.js";
import type { SwimTask, SwimlanesSurface } from "./handoff-swimlanes.types.js";
import {
  swimSurfaceStyles,
  swimTaskStatusStyle,
  type SwimView,
} from "./handoff-swimlanes.variants.js";

function SwimPeerRow({
  label,
  peers,
  withArrow = false,
}: {
  label: string;
  peers: readonly ResolvedSwimLane[];
  withArrow?: boolean;
}) {
  if (peers.length === 0) return null;
  return (
    <div className="flex items-center gap-2 text-[12px] leading-4.5">
      <span className="inline-flex w-11 shrink-0 items-center gap-1 text-muted-foreground">
        <span>{label}</span>
        {withArrow && <ArrowRight aria-hidden="true" className="size-3" />}
      </span>
      <div className="flex min-w-0 flex-wrap items-center gap-2">
        {peers.map((peer) => (
          <span
            key={peer.lane.id}
            className="inline-flex items-center gap-1 font-medium text-foreground"
          >
            <SwimLaneMark laneInfo={peer} size="sm" />
            <span>{peer.lane.name}</span>
          </span>
        ))}
      </div>
    </div>
  );
}

function collectUniquePeers(taskIds: readonly string[], model: SwimGraphModel): ResolvedSwimLane[] {
  const seen = new Set<string>();
  const list: ResolvedSwimLane[] = [];
  for (const tid of taskIds) {
    const node = model.taskById.get(tid);
    const laneInfo = node ? model.laneById.get(node.task.lane) : undefined;
    if (!laneInfo || seen.has(laneInfo.lane.id)) continue;
    seen.add(laneInfo.lane.id);
    list.push(laneInfo);
  }
  return list;
}

function SwimTaskCardHeader({
  node,
  surface,
  view,
}: {
  node: PositionedSwimTask;
  surface: SwimlanesSurface;
  view: SwimView;
}) {
  const statusInfo = swimTaskStatusStyle[node.status];
  const radius = swimSurfaceStyles[surface].badgeRadius;

  return (
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5">
        <span
          className={cn(
            "inline-flex items-center bg-muted px-1.5 py-0.5 text-[11px] leading-4 font-medium text-muted-foreground ring-1 ring-border ring-inset",
            radius,
          )}
        >
          {view.labels.taskKind[node.kind]}
        </span>
        <span
          className={cn(
            "inline-flex items-center px-1.5 py-0.5 text-[11px] leading-4 font-medium ring-1 ring-inset",
            radius,
            statusInfo.cls,
          )}
        >
          {view.labels.taskStatus[node.status]}
        </span>
        {node.task.duration && (
          <span className="text-[11.5px] text-muted-foreground tabular-nums">
            {node.task.duration}
          </span>
        )}
      </div>
      <BasePopover.Close
        aria-label={view.labels.closeTaskCard}
        className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-3.5" />
      </BasePopover.Close>
    </div>
  );
}

function SwimGateActions({
  task,
  surface,
  view,
  onApprove,
  onReject,
}: {
  task: SwimTask;
  surface: SwimlanesSurface;
  view: SwimView;
  onApprove?: (task: SwimTask) => void;
  onReject?: (task: SwimTask) => void;
}) {
  if (!onApprove && !onReject) return null;
  const styles = swimSurfaceStyles[surface];
  return (
    <div className="flex items-center justify-end gap-2 pt-1">
      {onReject && (
        <BasePopover.Close onClick={() => onReject(task)} className={styles.rejectBtn}>
          {view.labels.reject}
        </BasePopover.Close>
      )}
      {onApprove && (
        <BasePopover.Close onClick={() => onApprove(task)} className={styles.approveBtn}>
          {view.labels.approve}
        </BasePopover.Close>
      )}
    </div>
  );
}

interface SwimTaskCardProps {
  node: PositionedSwimTask;
  model: SwimGraphModel;
  surface: SwimlanesSurface;
  view: SwimView;
  onApprove?: (task: SwimTask) => void;
  onReject?: (task: SwimTask) => void;
}

function SwimTaskCardBody({
  node,
  laneInfo,
}: {
  node: PositionedSwimTask;
  laneInfo: ResolvedSwimLane;
}) {
  return (
    <div className="flex flex-col gap-1">
      <h3 className="m-0 text-[14px] leading-5 font-semibold text-foreground">{node.task.title}</h3>
      <div className="flex items-center gap-1.5 text-[12px] text-muted-foreground">
        <SwimLaneMark laneInfo={laneInfo} size="sm" />
        <span className="font-medium text-foreground">{laneInfo.lane.name}</span>
        {laneInfo.lane.role && <span>{laneInfo.lane.role}</span>}
      </div>
      {node.task.detail && (
        <p className="m-0 pt-1 text-[12px] leading-4.5 text-muted-foreground">{node.task.detail}</p>
      )}
    </div>
  );
}

export function SwimTaskPopoverCard(p: SwimTaskCardProps) {
  const { node, model, surface, view } = p;
  const laneInfo = model.laneById.get(node.task.lane)!;
  const fromPeers = collectUniquePeers(node.incomingIds, model);
  const toPeers = collectUniquePeers(node.outgoingIds, model);

  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side="bottom"
        sideOffset={8}
        collisionPadding={12}
        className="z-(--ui-z-popover)"
      >
        <BasePopover.Popup
          data-slot="swim-task-card"
          className="box-border flex w-[280px] max-w-[calc(100vw-24px)] flex-col gap-2.5 rounded-2xl bg-popover p-3.5 font-sans text-[13px] leading-5 text-popover-foreground shadow-lg ring-1 ring-border outline-none [&_*]:box-border"
        >
          <SwimTaskCardHeader node={node} surface={surface} view={view} />
          <SwimTaskCardBody node={node} laneInfo={laneInfo} />
          {(fromPeers.length > 0 || toPeers.length > 0) && (
            <div className="flex flex-col gap-1 border-t border-border/80 pt-2">
              <SwimPeerRow label={view.labels.from} peers={fromPeers} />
              <SwimPeerRow label={view.labels.to} peers={toPeers} withArrow />
            </div>
          )}
          {node.kind === "gate" && node.status === "waiting" && (
            <SwimGateActions
              task={node.task}
              surface={surface}
              view={view}
              onApprove={p.onApprove}
              onReject={p.onReject}
            />
          )}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

function SwimLaneCardTags({
  laneInfo,
  radius,
  view,
}: {
  laneInfo: ResolvedSwimLane;
  radius: string;
  view: SwimView;
}) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
      <span className={cn("bg-muted px-1.5 py-0.5 font-medium text-muted-foreground", radius)}>
        {view.labels.laneKind[laneInfo.kind]}
      </span>
      {laneInfo.lane.role && (
        <span className={cn("bg-muted px-1.5 py-0.5 text-muted-foreground", radius)}>
          {laneInfo.lane.role}
        </span>
      )}
      <span
        className={cn(
          "px-1.5 py-0.5 font-medium",
          radius,
          laneInfo.isActive ? "bg-trail/14 text-trail-strong" : "bg-muted text-muted-foreground",
        )}
      >
        {laneInfo.isActive ? view.labels.laneActive : view.labels.laneIdle}
      </span>
    </div>
  );
}

function SwimLaneStatsGrid({ laneInfo, view }: { laneInfo: ResolvedSwimLane; view: SwimView }) {
  const { labels, formatValue } = view;
  const stats = [
    [labels.statTasks, laneInfo.totalTasks],
    [labels.statDone, laneInfo.doneTasks],
    [labels.statHandedIn, laneInfo.handedIn],
    [labels.statHandedOut, laneInfo.handedOut],
  ] as const;
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border/80 pt-2.5 tabular-nums">
      {stats.map(([label, value]) => (
        <div key={label} className="flex flex-col">
          <span className="text-[11px] text-muted-foreground">{label}</span>
          <span className="text-[13px] font-semibold text-foreground">{formatValue(value)}</span>
        </div>
      ))}
    </div>
  );
}

interface SwimLanePopoverCardProps {
  laneInfo: ResolvedSwimLane;
  surface: SwimlanesSurface;
  view: SwimView;
}

export function SwimLanePopoverCard({ laneInfo, surface, view }: SwimLanePopoverCardProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner
        side="bottom"
        align="start"
        sideOffset={6}
        collisionPadding={12}
        className="z-(--ui-z-popover)"
      >
        <BasePopover.Popup
          data-slot="swim-lane-card"
          className="box-border flex w-[264px] max-w-[calc(100vw-24px)] flex-col gap-2.5 rounded-2xl bg-popover p-3.5 font-sans text-[13px] leading-5 text-popover-foreground shadow-lg ring-1 ring-border outline-none [&_*]:box-border"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex min-w-0 items-center gap-2">
              <SwimLaneMark laneInfo={laneInfo} active={laneInfo.isActive} />
              <span className="truncate text-[14px] font-semibold text-foreground">
                {laneInfo.lane.name}
              </span>
            </div>
            <BasePopover.Close
              aria-label={view.labels.closeLaneCard}
              className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <X aria-hidden="true" className="size-3.5" />
            </BasePopover.Close>
          </div>
          <SwimLaneCardTags
            laneInfo={laneInfo}
            radius={swimSurfaceStyles[surface].badgeRadius}
            view={view}
          />
          {laneInfo.lane.description && (
            <p className="m-0 text-[12px] leading-4.5 text-muted-foreground">
              {laneInfo.lane.description}
            </p>
          )}
          <SwimLaneStatsGrid laneInfo={laneInfo} view={view} />
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
