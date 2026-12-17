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
  swimLaneKindLabel,
  swimSurfaceStyles,
  swimTaskStatusStyle,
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

const KIND_LABELS: Record<PositionedSwimTask["kind"], string> = {
  task: "任务",
  gate: "审批",
  start: "起点",
  end: "终点",
};

function SwimTaskCardHeader({
  node,
  surface,
}: {
  node: PositionedSwimTask;
  surface: SwimlanesSurface;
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
          {KIND_LABELS[node.kind]}
        </span>
        <span
          className={cn(
            "inline-flex items-center px-1.5 py-0.5 text-[11px] leading-4 font-medium ring-1 ring-inset",
            radius,
            statusInfo.cls,
          )}
        >
          {statusInfo.label}
        </span>
        {node.task.duration && (
          <span className="text-[11.5px] text-muted-foreground tabular-nums">
            {node.task.duration}
          </span>
        )}
      </div>
      <BasePopover.Close
        aria-label="关闭详情"
        className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
      >
        <X aria-hidden="true" className="size-3.5" />
      </BasePopover.Close>
    </div>
  );
}

function SwimGateActions({
  task,
  surface,
  onApprove,
  onReject,
}: {
  task: SwimTask;
  surface: SwimlanesSurface;
  onApprove?: (task: SwimTask) => void;
  onReject?: (task: SwimTask) => void;
}) {
  if (!onApprove && !onReject) return null;
  const styles = swimSurfaceStyles[surface];
  return (
    <div className="flex items-center justify-end gap-2 pt-1">
      {onReject && (
        <BasePopover.Close onClick={() => onReject(task)} className={styles.rejectBtn}>
          拒绝
        </BasePopover.Close>
      )}
      {onApprove && (
        <BasePopover.Close onClick={() => onApprove(task)} className={styles.approveBtn}>
          批准
        </BasePopover.Close>
      )}
    </div>
  );
}

interface SwimTaskCardProps {
  node: PositionedSwimTask;
  model: SwimGraphModel;
  surface: SwimlanesSurface;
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
  const { node, model, surface } = p;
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
          <SwimTaskCardHeader node={node} surface={surface} />
          <SwimTaskCardBody node={node} laneInfo={laneInfo} />
          {(fromPeers.length > 0 || toPeers.length > 0) && (
            <div className="flex flex-col gap-1 border-t border-border/80 pt-2">
              <SwimPeerRow label="来自" peers={fromPeers} />
              <SwimPeerRow label="移交" peers={toPeers} withArrow />
            </div>
          )}
          {node.kind === "gate" && node.status === "waiting" && (
            <SwimGateActions
              task={node.task}
              surface={surface}
              onApprove={p.onApprove}
              onReject={p.onReject}
            />
          )}
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

function SwimLaneCardTags({ laneInfo, radius }: { laneInfo: ResolvedSwimLane; radius: string }) {
  return (
    <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
      <span className={cn("bg-muted px-1.5 py-0.5 font-medium text-muted-foreground", radius)}>
        {swimLaneKindLabel[laneInfo.kind]}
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
        {laneInfo.isActive ? "活跃" : "空闲"}
      </span>
    </div>
  );
}

function SwimLaneStatsGrid({ laneInfo }: { laneInfo: ResolvedSwimLane }) {
  const stats = [
    { label: "任务数", value: laneInfo.totalTasks },
    { label: "已完成", value: laneInfo.doneTasks },
    { label: "转入交接", value: laneInfo.handedIn },
    { label: "转出交接", value: laneInfo.handedOut },
  ];
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-2 border-t border-border/80 pt-2.5 tabular-nums">
      {stats.map((item) => (
        <div key={item.label} className="flex flex-col">
          <span className="text-[11px] text-muted-foreground">{item.label}</span>
          <span className="text-[13px] font-semibold text-foreground">{item.value}</span>
        </div>
      ))}
    </div>
  );
}

export function SwimLanePopoverCard({
  laneInfo,
  surface,
}: {
  laneInfo: ResolvedSwimLane;
  surface: SwimlanesSurface;
}) {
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
              aria-label="关闭泳道详情"
              className="m-0 inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X aria-hidden="true" className="size-3.5" />
            </BasePopover.Close>
          </div>
          <SwimLaneCardTags laneInfo={laneInfo} radius={swimSurfaceStyles[surface].badgeRadius} />
          {laneInfo.lane.description && (
            <p className="m-0 text-[12px] leading-4.5 text-muted-foreground">
              {laneInfo.lane.description}
            </p>
          )}
          <SwimLaneStatsGrid laneInfo={laneInfo} />
        </BasePopover.Popup>
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}
