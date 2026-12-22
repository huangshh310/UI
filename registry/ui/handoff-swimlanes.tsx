// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { AlertCircle, ArrowRight, Check, Clock, Cpu, X } from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export interface SwimView {
  labels: HandoffSwimlanesLabels;
  formatValue: (value: number) => string;
}

const defaultSwimFormatter = new Intl.NumberFormat();

export function formatSwimCount(value: number): string {
  return defaultSwimFormatter.format(value);
}

export const DEFAULT_HANDOFF_SWIMLANES_LABELS: HandoffSwimlanesLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "交接泳道",
  runStatus: {
    idle: "待开始",
    running: "运行中",
    waiting: "等待审批",
    done: "已完成",
    failed: "已失败",
  },
  taskStatus: {
    queued: "排队中",
    active: "运行中",
    waiting: "等待审批",
    done: "已完成",
    failed: "已失败",
    skipped: "已跳过",
  },
  laneKind: {
    person: "成员",
    agent: "智能体",
    tool: "工具",
  },
  taskKind: {
    task: "任务",
    gate: "审批",
    start: "起点",
    end: "终点",
  },
  progress: (done, total) => `${done} / ${total}`,
  announceStatus: (statusLabel, done, total) => `${statusLabel}，已完成 ${done} / ${total}`,
  from: "来自",
  to: "移交",
  approve: "批准",
  reject: "拒绝",
  closeTaskCard: "关闭详情",
  closeLaneCard: "关闭泳道详情",
  laneActive: "活跃",
  laneIdle: "空闲",
  statTasks: "任务数",
  statDone: "已完成",
  statHandedIn: "转入交接",
  statHandedOut: "转出交接",
};

export const swimToneStyles: Record<
  SwimLaneTone,
  {
    fill: string;
    text: string;
    activeCard: string;
    doneCard: string;
    strokeVar: string;
  }
> = {
  ink: {
    fill: "fill-foreground",
    text: "text-foreground",
    activeCard: "bg-muted/80 ring-foreground/40 text-foreground",
    doneCard: "bg-card ring-border text-foreground",
    strokeVar: "var(--ui-foreground)",
  },
  blue: {
    fill: "fill-trail-strong",
    text: "text-trail-strong",
    activeCard: "bg-trail/12 ring-trail/55 text-foreground",
    doneCard: "bg-trail/6 ring-trail/22 text-foreground",
    strokeVar: "var(--ui-trail)",
  },
  violet: {
    fill: "fill-info",
    text: "text-info",
    activeCard: "bg-context-file/14 ring-context-file/55 text-foreground",
    doneCard: "bg-context-file/7 ring-context-file/22 text-foreground",
    strokeVar: "var(--ui-context-file)",
  },
  teal: {
    fill: "fill-context-tool",
    text: "text-context-tool",
    activeCard: "bg-context-tool/14 ring-context-tool/55 text-foreground",
    doneCard: "bg-context-tool/7 ring-context-tool/22 text-foreground",
    strokeVar: "var(--ui-context-tool)",
  },
  green: {
    fill: "fill-success",
    text: "text-success",
    activeCard: "bg-kept/14 ring-kept/55 text-foreground",
    doneCard: "bg-kept/7 ring-kept/22 text-foreground",
    strokeVar: "var(--ui-kept)",
  },
  orange: {
    fill: "fill-commit-fix",
    text: "text-commit-fix",
    activeCard: "bg-conflict/14 ring-conflict/55 text-foreground",
    doneCard: "bg-conflict/7 ring-conflict/24 text-foreground",
    strokeVar: "var(--ui-conflict)",
  },
  rose: {
    fill: "fill-commit-release",
    text: "text-commit-release",
    activeCard: "bg-context-user/14 ring-context-user/55 text-foreground",
    doneCard: "bg-context-user/7 ring-context-user/22 text-foreground",
    strokeVar: "var(--ui-context-user)",
  },
};

export const swimRunStatusStyle: Record<
  SwimRunStatus,
  { label: string; cls: string; dot?: boolean }
> = {
  idle: { label: "待开始", cls: "bg-muted text-muted-foreground ring-border" },
  running: { label: "运行中", cls: "bg-trail/14 text-trail-strong ring-trail/28", dot: true },
  waiting: { label: "等待审批", cls: "bg-context-tools/18 text-warning ring-context-tools/32" },
  done: { label: "已完成", cls: "bg-kept/16 text-success ring-kept/30" },
  failed: { label: "已失败", cls: "bg-destructive/14 text-destructive ring-destructive/28" },
};

export const swimTaskStatusStyle: Record<SwimTaskStatus, { label: string; cls: string }> = {
  queued: { label: "排队中", cls: "bg-muted text-muted-foreground ring-border" },
  active: { label: "运行中", cls: "bg-trail/14 text-trail-strong ring-trail/28" },
  waiting: { label: "等待审批", cls: "bg-context-tools/18 text-warning ring-context-tools/32" },
  done: { label: "已完成", cls: "bg-kept/16 text-success ring-kept/30" },
  failed: { label: "已失败", cls: "bg-destructive/14 text-destructive ring-destructive/28" },
  skipped: { label: "已跳过", cls: "bg-muted text-muted-foreground ring-border" },
};

export const swimLaneKindLabel: Record<SwimLaneKind, string> = {
  person: "成员",
  agent: "智能体",
  tool: "工具",
};

export const swimSurfaceStyles: Record<
  SwimlanesSurface,
  {
    shell: string;
    badgeRadius: string;
    nodeRadius: string;
    approveBtn: string;
    rejectBtn: string;
  }
> = {
  clean: {
    shell:
      "relative box-border mx-auto flex w-full min-w-0 flex-col rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [&_*]:box-border",
    badgeRadius: "rounded-md",
    nodeRadius: "rounded-lg",
    approveBtn:
      "m-0 inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card-foreground px-3 font-sans text-[12px] font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-foreground dark:text-background",
    rejectBtn:
      "m-0 inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-card px-3 font-sans text-[12px] font-medium text-card-foreground shadow-2xs ring-1 ring-border outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  },
  classic: {
    shell:
      "relative box-border mx-auto flex w-full min-w-0 flex-col rounded-2xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-input/45 [&_*]:box-border",
    badgeRadius: "rounded-full",
    nodeRadius: "rounded-xl",
    approveBtn:
      "m-0 inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-card-foreground px-3.5 font-sans text-[12px] font-medium text-card outline-none transition-colors duration-(--ui-duration-fast) hover:bg-card-foreground/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring dark:bg-foreground dark:text-background",
    rejectBtn:
      "m-0 inline-flex h-8 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-muted px-3.5 font-sans text-[12px] font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  },
};

export const swimlanesMotion = `@media (prefers-reduced-motion: no-preference) {
  @keyframes matt-swim-flow {
    from { stroke-dashoffset: 36; }
    to { stroke-dashoffset: 0; }
  }
  @keyframes matt-swim-shimmer {
    0% { transform: translateX(-140%) skewX(-18deg); }
    100% { transform: translateX(260%) skewX(-18deg); }
  }
  @keyframes matt-swim-twinkle {
    0%, 100% { opacity: 1; }
    50% { opacity: 0.3; }
  }
  @keyframes matt-swim-gate-pulse {
    0%, 100% { box-shadow: 0 0 0 0 color-mix(in oklab, var(--ui-context-tools) 32%, transparent); }
    50% { box-shadow: 0 0 0 5px color-mix(in oklab, var(--ui-context-tools) 0%, transparent); }
  }
  [data-slot="swim-edge-flow"] {
    animation: matt-swim-flow 1.3s linear infinite;
  }
  [data-slot="swim-node-shimmer"] {
    animation: matt-swim-shimmer 2.2s ease-in-out infinite;
  }
  [data-slot="swim-pixel"][data-active="true"] {
    animation: matt-swim-twinkle 1.6s ease-in-out infinite;
  }
  [data-slot="swim-gate-diamond"][data-waiting="true"] {
    animation: matt-swim-gate-pulse 2s ease-in-out infinite;
  }
}`;
export type SwimLaneKind = "person" | "agent" | "tool";

export type SwimLaneTone = "ink" | "blue" | "violet" | "teal" | "green" | "orange" | "rose";

export type SwimTaskStatus = "queued" | "active" | "waiting" | "done" | "failed" | "skipped";

export type SwimTaskKind = "task" | "gate" | "start" | "end";

export type SwimRunStatus = "idle" | "running" | "waiting" | "done" | "failed";

export type SwimlanesSurface = "clean" | "classic";

export interface SwimLane {
  id: string;
  name: string;
  kind?: SwimLaneKind;
  role?: string;
  logo?: ReactNode;
  tone?: SwimLaneTone;
  description?: string;
}

export interface SwimTask {
  id: string;
  lane: string;
  title: string;
  status?: SwimTaskStatus;
  kind?: SwimTaskKind;
  /** 前驱任务 ID 列表；省略时承接上一项，传 [] 表示独立起点 */
  after?: readonly string[];
  duration?: string;
  detail?: string;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface HandoffSwimlanesData {
  lanes: readonly SwimLane[];
  tasks: readonly SwimTask[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface HandoffSwimlanesLabels extends DataStateLabels {
  title: string;
  runStatus: Record<SwimRunStatus, string>;
  taskStatus: Record<SwimTaskStatus, string>;
  laneKind: Record<SwimLaneKind, string>;
  taskKind: Record<SwimTaskKind, string>;
  progress: (done: string, total: string) => string;
  announceStatus: (statusLabel: string, done: string, total: string) => string;
  from: string;
  to: string;
  approve: string;
  reject: string;
  closeTaskCard: string;
  closeLaneCard: string;
  laneActive: string;
  laneIdle: string;
  statTasks: string;
  statDone: string;
  statHandedIn: string;
  statHandedOut: string;
}

export interface HandoffSwimlanesBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children" | "onSelect">, DataStatusProps {
  title?: ReactNode;
  surface?: SwimlanesSurface;
  /** 单条泳道高度（px），默认 60，最小 48 */
  laneHeight?: number;
  /** 限高模式：提供后超出宽度时锁定左侧泳道栏并允许横向滚动 */
  fitHeight?: number;
  /** 受控的当前展开任务 ID；null 表示无展开 */
  selectedTaskId?: string | null;
  /** 非受控的初始展开任务 ID */
  defaultSelectedTaskId?: string | null;
  /** 展开任务 ID 变化时触发 */
  onSelectedTaskIdChange?: (taskId: string | null) => void;
  /** 覆盖数字格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<HandoffSwimlanesLabels>;
  /** 展开或关闭任务详情时触发 */
  onSelect?: (task: SwimTask | null) => void;
  /** 审批门处于 waiting 态点击批准时触发；未提供时不渲染批准按钮 */
  onApprove?: (task: SwimTask) => void;
  /** 审批门处于 waiting 态点击拒绝时触发；未提供时不渲染拒绝按钮 */
  onReject?: (task: SwimTask) => void;
}

export type HandoffSwimlanesProps<TSource = HandoffSwimlanesData> = HandoffSwimlanesBaseProps &
  DataSourceProps<HandoffSwimlanesData, TSource>;
const useIsomorphicLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

function useBoardWidth() {
  const ref = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState(680);

  useIsomorphicLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measured = el.getBoundingClientRect().width;
    if (measured > 0) setWidth(measured);
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver((entries) => {
      const next = entries[0]?.contentRect.width;
      if (next && next > 0) setWidth(next);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return { ref, width };
}

function computeCanvasLayout(
  availableWidth: number,
  columnCount: number,
  laneCount: number,
  laneHeight: number,
  allowScroll: boolean,
): { metrics: SwimCanvasMetrics; scale: number } {
  const padX = 16;
  const cols = Math.max(1, columnCount);
  const targetWidth = allowScroll
    ? Math.max(availableWidth, cols * 124 + padX * 2)
    : availableWidth;
  const inner = Math.max(180, targetWidth - padX * 2);

  let nodeWidth = Math.min(114, Math.max(82, inner / cols - 20));
  let colStep = cols > 1 ? (inner - nodeWidth) / (cols - 1) : nodeWidth;
  let scale = 1;

  if (!allowScroll && cols > 1 && colStep < nodeWidth + 18) {
    nodeWidth = 86;
    colStep = 108;
    scale = Math.min(1, availableWidth / (padX * 2 + (cols - 1) * colStep + nodeWidth));
  }

  const canvasWidth =
    cols > 1
      ? Math.round(padX * 2 + (cols - 1) * colStep + nodeWidth)
      : Math.round(inner + padX * 2);

  return {
    metrics: {
      canvasWidth,
      canvasHeight: Math.max(1, laneCount) * laneHeight,
      laneHeight,
      colStep,
      nodeWidth,
      padX,
    },
    scale,
  };
}

function SwimLaneButton({
  laneInfo,
  laneHeight,
  compact,
  surface,
  view,
}: {
  laneInfo: ResolvedSwimLane;
  laneHeight: number;
  compact: boolean;
  surface: SwimlanesSurface;
  view: SwimView;
}) {
  const ariaLabel = [laneInfo.lane.name, laneInfo.lane.role].filter(Boolean).join("，");
  return (
    <BasePopover.Root>
      <BasePopover.Trigger
        aria-label={ariaLabel}
        data-slot="swim-lane-trigger"
        style={{ height: laneHeight }}
        className={cn(
          "m-0 flex w-full cursor-pointer appearance-none items-center gap-2 border-0 border-b border-border/75 bg-transparent text-left font-sans outline-none transition-colors duration-(--ui-duration-fast) last:border-b-0 hover:bg-muted/45 focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
          compact ? "justify-center px-1.5" : "px-3",
        )}
      >
        <SwimLaneMark laneInfo={laneInfo} active={laneInfo.isActive} />
        {!compact && (
          <span className="flex min-w-0 flex-col">
            <span className="truncate text-[12.5px] leading-4 font-semibold text-foreground">
              {laneInfo.lane.name}
            </span>
            {laneInfo.lane.role && (
              <span className="truncate text-[11px] leading-3.5 text-muted-foreground">
                {laneInfo.lane.role}
              </span>
            )}
          </span>
        )}
      </BasePopover.Trigger>
      <SwimLanePopoverCard laneInfo={laneInfo} surface={surface} view={view} />
    </BasePopover.Root>
  );
}

interface SwimGraphLayerProps {
  model: SwimGraphModel;
  metrics: SwimCanvasMetrics;
  scale: number;
  allowScroll: boolean;
  surface: SwimlanesSurface;
  view: SwimView;
  selectedTaskId: string | null;
  onTaskOpenChange: (task: SwimTask, open: boolean) => void;
  onApprove?: (task: SwimTask) => void;
  onReject?: (task: SwimTask) => void;
}

function SwimGraphLayer(p: SwimGraphLayerProps) {
  const { model, metrics, scale, allowScroll, surface, view, selectedTaskId } = p;
  return (
    <div
      className={cn("relative min-w-0 flex-1", allowScroll ? "overflow-x-auto" : "overflow-hidden")}
      style={{ height: Math.round(metrics.canvasHeight * scale) }}
    >
      <div
        style={{
          width: metrics.canvasWidth,
          height: metrics.canvasHeight,
          transform: scale < 1 ? `scale(${scale})` : undefined,
          transformOrigin: "top left",
        }}
        className="relative"
      >
        {model.lanes.map((l) => (
          <div
            key={l.lane.id}
            aria-hidden="true"
            style={{ height: metrics.laneHeight }}
            className="border-b border-border/75 last:border-b-0"
          />
        ))}
        <SwimEdgesSvg model={model} metrics={metrics} />
        {model.tasks.map((node) => (
          <SwimNodeButton
            key={node.task.id}
            node={node}
            model={model}
            metrics={metrics}
            surface={surface}
            view={view}
            open={selectedTaskId === node.task.id}
            onOpenChange={(open) => p.onTaskOpenChange(node.task, open)}
            onApprove={p.onApprove}
            onReject={p.onReject}
          />
        ))}
      </div>
    </div>
  );
}

interface SwimlanesBoardProps {
  model: SwimGraphModel;
  surface: SwimlanesSurface;
  view: SwimView;
  laneHeight: number;
  fitHeight?: number;
  selectedTaskId: string | null;
  onTaskOpenChange: (task: SwimTask, open: boolean) => void;
  onApprove?: (task: SwimTask) => void;
  onReject?: (task: SwimTask) => void;
}

function SwimLaneColumn({
  lanes,
  width,
  rowHeight,
  compact,
  surface,
  view,
}: {
  lanes: readonly ResolvedSwimLane[];
  width: number;
  rowHeight: number;
  compact: boolean;
  surface: SwimlanesSurface;
  view: SwimView;
}) {
  return (
    <div style={{ width }} className="sticky left-0 z-2 shrink-0 border-r border-border/75 bg-card">
      {lanes.map((laneInfo) => (
        <SwimLaneButton
          key={laneInfo.lane.id}
          laneInfo={laneInfo}
          laneHeight={rowHeight}
          compact={compact}
          surface={surface}
          view={view}
        />
      ))}
    </div>
  );
}

function SwimlanesBoard(p: SwimlanesBoardProps) {
  const { model, surface, view, laneHeight, fitHeight } = p;
  const { ref, width } = useBoardWidth();
  const compact = width < 520;
  const labelColWidth = compact ? 38 : 122;
  const allowScroll = fitHeight !== undefined;
  const { metrics, scale } = computeCanvasLayout(
    Math.max(160, width - labelColWidth),
    model.columnCount,
    model.lanes.length,
    laneHeight,
    allowScroll,
  );

  const scaledHeight = Math.round(metrics.canvasHeight * scale);

  return (
    <div
      ref={ref}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 限高滚动容器需支持键盘聚焦滚动（无障碍规范）
      tabIndex={allowScroll ? 0 : undefined}
      data-slot="swim-board"
      data-compact={compact ? "true" : undefined}
      style={fitHeight ? { maxHeight: fitHeight } : { minHeight: scaledHeight }}
      className={cn(
        "relative flex min-w-0 border-t border-border/80 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
        allowScroll ? "overflow-auto" : "overflow-hidden",
      )}
    >
      <SwimLaneColumn
        lanes={model.lanes}
        width={labelColWidth}
        rowHeight={laneHeight * scale}
        compact={compact}
        surface={surface}
        view={view}
      />
      <SwimGraphLayer
        model={model}
        metrics={metrics}
        scale={scale}
        allowScroll={allowScroll}
        surface={surface}
        view={view}
        selectedTaskId={p.selectedTaskId}
        onTaskOpenChange={p.onTaskOpenChange}
        onApprove={p.onApprove}
        onReject={p.onReject}
      />
    </div>
  );
}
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

function SwimTaskPopoverCard(p: SwimTaskCardProps) {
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

function SwimLanePopoverCard({ laneInfo, surface, view }: SwimLanePopoverCardProps) {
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
interface SwimCanvasMetrics {
  canvasWidth: number;
  canvasHeight: number;
  laneHeight: number;
  colStep: number;
  nodeWidth: number;
  padX: number;
}

function getNodeHalfWidth(kind: SwimTaskKind, nodeWidth: number): number {
  if (kind === "start" || kind === "end") return 10;
  if (kind === "gate") return 17;
  return nodeWidth / 2;
}

function getNodeCenter(col: number, row: number, metrics: SwimCanvasMetrics) {
  return {
    x: metrics.padX + col * metrics.colStep + metrics.nodeWidth / 2,
    y: row * metrics.laneHeight + metrics.laneHeight / 2,
  };
}

function buildOrthogonalPath(
  sx: number,
  sy: number,
  ex: number,
  ey: number,
  channelOffset: number,
): string {
  if (Math.abs(sy - ey) < 1) return `M ${sx} ${sy} L ${ex} ${ey}`;
  const midX = Math.max(sx + 10, Math.min(ex - 10, (sx + ex) / 2 + channelOffset));
  const dirY = ey > sy ? 1 : -1;
  const r = Math.min(6, Math.abs(ey - sy) / 2, Math.abs(midX - sx), Math.abs(ex - midX));
  return [
    `M ${sx} ${sy}`,
    `L ${midX - r} ${sy}`,
    `Q ${midX} ${sy} ${midX} ${sy + dirY * r}`,
    `L ${midX} ${ey - dirY * r}`,
    `Q ${midX} ${ey} ${midX + r} ${ey}`,
    `L ${ex} ${ey}`,
  ].join(" ");
}

function resolveEdgeStroke(edge: SwimHandoffEdge) {
  if (edge.state === "queued" || edge.state === "skipped") {
    return { stroke: "var(--ui-input)", dashed: true, animated: false, opacity: 0.42 };
  }
  if (edge.state === "failed") {
    return { stroke: "var(--ui-destructive)", dashed: false, animated: false, opacity: 0.92 };
  }
  if (edge.state === "waiting") {
    return { stroke: "var(--ui-context-tools)", dashed: false, animated: true, opacity: 0.92 };
  }
  if (edge.state === "active") {
    return {
      stroke: swimToneStyles[edge.toLaneTone].strokeVar,
      dashed: false,
      animated: true,
      opacity: 0.92,
    };
  }
  return { stroke: "var(--ui-muted-foreground)", dashed: false, animated: false, opacity: 0.48 };
}

function computeEdgeGeometry(
  edge: SwimHandoffEdge,
  model: SwimGraphModel,
  metrics: SwimCanvasMetrics,
) {
  const fromNode = model.taskById.get(edge.fromTaskId);
  const toNode = model.taskById.get(edge.toTaskId);
  if (!fromNode || !toNode) return null;
  const fromCenter = getNodeCenter(edge.fromCol, edge.fromRow, metrics);
  const toCenter = getNodeCenter(edge.toCol, edge.toRow, metrics);
  const sx = fromCenter.x + getNodeHalfWidth(fromNode.kind, metrics.nodeWidth) + 2;
  const ex = toCenter.x - getNodeHalfWidth(toNode.kind, metrics.nodeWidth) - 5;
  const path = buildOrthogonalPath(sx, fromCenter.y, ex, toCenter.y, edge.channelOffset);
  return { sx, sy: fromCenter.y, ex, ey: toCenter.y, path };
}

function SwimEdgePath({
  edge,
  model,
  metrics,
}: {
  edge: SwimHandoffEdge;
  model: SwimGraphModel;
  metrics: SwimCanvasMetrics;
}) {
  const geo = computeEdgeGeometry(edge, model, metrics);
  if (!geo) return null;
  const style = resolveEdgeStroke(edge);
  const arrowPoints = `${geo.ex + 4},${geo.ey} ${geo.ex - 1.5},${geo.ey - 3.2} ${geo.ex - 1.5},${geo.ey + 3.2}`;

  return (
    <g>
      <path
        d={geo.path}
        fill="none"
        stroke={style.stroke}
        strokeWidth={style.animated ? 1.75 : 1.35}
        strokeOpacity={style.opacity}
        strokeDasharray={style.dashed ? "4 4" : undefined}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {style.animated && (
        <path
          d={geo.path}
          data-slot="swim-edge-flow"
          fill="none"
          stroke="var(--ui-card)"
          strokeOpacity={0.75}
          strokeWidth={2}
          strokeDasharray="6 30"
          strokeLinecap="round"
        />
      )}
      <circle
        cx={geo.sx}
        cy={geo.sy}
        r={2.5}
        fill="var(--ui-card)"
        stroke={style.stroke}
        strokeOpacity={style.opacity}
        strokeWidth={1.25}
      />
      <polygon points={arrowPoints} fill={style.stroke} fillOpacity={style.opacity} />
    </g>
  );
}

function SwimEdgesSvg({ model, metrics }: { model: SwimGraphModel; metrics: SwimCanvasMetrics }) {
  return (
    <svg
      aria-hidden="true"
      width={metrics.canvasWidth}
      height={metrics.canvasHeight}
      viewBox={`0 0 ${metrics.canvasWidth} ${metrics.canvasHeight}`}
      data-slot="swim-edges"
      className="pointer-events-none absolute inset-0 overflow-visible"
    >
      {model.edges.map((edge) => (
        <SwimEdgePath key={edge.id} edge={edge} model={model} metrics={metrics} />
      ))}
    </svg>
  );
}
function ToolLaneIcon({ laneInfo, sizeCls }: { laneInfo: ResolvedSwimLane; sizeCls: string }) {
  if (!laneInfo.lane.logo) {
    return <Cpu aria-hidden="true" className={cn("shrink-0 text-muted-foreground", sizeCls)} />;
  }
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex shrink-0 items-center justify-center text-foreground", sizeCls)}
    >
      {laneInfo.lane.logo}
    </span>
  );
}

function SwimLaneMark({
  laneInfo,
  active = false,
  size = "md",
}: {
  laneInfo: ResolvedSwimLane;
  active?: boolean;
  size?: "md" | "sm";
}) {
  const sizeCls = size === "sm" ? "size-3.5" : "size-4";
  if (laneInfo.kind === "tool") {
    return <ToolLaneIcon laneInfo={laneInfo} sizeCls={sizeCls} />;
  }

  const cells = resolveSwimPixels(laneInfo.lane.id, laneInfo.kind);
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 14 14"
      className={cn("shrink-0", sizeCls, swimToneStyles[laneInfo.tone].fill)}
    >
      {cells.map(([row, col]) => (
        <rect
          key={`${row}-${col}`}
          x={1 + col * 4.2}
          y={1 + row * 4.2}
          width={3}
          height={3}
          rx={0.65}
          data-slot="swim-pixel"
          data-active={active ? "true" : undefined}
          style={active ? { animationDelay: `${(row + col) * 0.14}s` } : undefined}
        />
      ))}
    </svg>
  );
}
interface ResolvedSwimLane {
  lane: SwimLane;
  index: number;
  kind: SwimLaneKind;
  tone: SwimLaneTone;
  totalTasks: number;
  doneTasks: number;
  handedIn: number;
  handedOut: number;
  isActive: boolean;
}

interface PositionedSwimTask {
  task: SwimTask;
  kind: SwimTaskKind;
  status: SwimTaskStatus;
  laneIndex: number;
  column: number;
  incomingIds: string[];
  outgoingIds: string[];
}

interface SwimHandoffEdge {
  id: string;
  fromTaskId: string;
  toTaskId: string;
  fromCol: number;
  fromRow: number;
  toCol: number;
  toRow: number;
  toLaneTone: SwimLaneTone;
  toKind: SwimTaskKind;
  state: SwimTaskStatus;
  channelOffset: number;
}

interface SwimGraphModel {
  lanes: ResolvedSwimLane[];
  laneById: Map<string, ResolvedSwimLane>;
  tasks: PositionedSwimTask[];
  taskById: Map<string, PositionedSwimTask>;
  edges: SwimHandoffEdge[];
  columnCount: number;
  doneCount: number;
  totalCount: number;
  runStatus: SwimRunStatus;
}

const AGENT_TONES: SwimLaneTone[] = ["blue", "violet", "teal", "green", "orange", "rose"];

const PERSON_CELLS: readonly (readonly [number, number])[] = [
  [0, 0],
  [0, 1],
  [0, 2],
  [1, 0],
  [1, 1],
  [1, 2],
  [2, 0],
  [2, 1],
  [2, 2],
];

const AGENT_PATTERNS: readonly (readonly (readonly [number, number])[])[] = [
  [
    [0, 0],
    [0, 2],
    [1, 0],
    [1, 1],
    [1, 2],
    [2, 1],
  ],
  [
    [0, 1],
    [1, 0],
    [1, 2],
    [2, 0],
    [2, 1],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 1],
    [1, 1],
    [1, 2],
    [2, 0],
    [2, 2],
  ],
  [
    [0, 0],
    [0, 2],
    [1, 1],
    [2, 0],
    [2, 2],
  ],
];

function resolveSwimPixels(
  laneId: string,
  kind: SwimLaneKind,
): readonly (readonly [number, number])[] {
  if (kind === "person") return PERSON_CELLS;
  let hash = 0;
  for (let i = 0; i < laneId.length; i++) {
    hash = (hash * 31 + laneId.charCodeAt(i)) >>> 0;
  }
  return AGENT_PATTERNS[hash % AGENT_PATTERNS.length] ?? AGENT_PATTERNS[0]!;
}

function normalizeTasks(rawTasks: readonly SwimTask[], laneSet: Set<string>): SwimTask[] {
  const seen = new Set<string>();
  const valid: SwimTask[] = [];
  for (const item of rawTasks) {
    if (!laneSet.has(item.lane) || seen.has(item.id)) continue;
    seen.add(item.id);
    valid.push(item);
  }
  return valid;
}

function resolveIncomingMap(tasks: readonly SwimTask[]): Map<string, string[]> {
  const idSet = new Set(tasks.map((t) => t.id));
  const rawIncoming = new Map<string, string[]>();

  tasks.forEach((task, idx) => {
    const preds =
      task.after === undefined
        ? idx > 0
          ? [tasks[idx - 1]!.id]
          : []
        : task.after.filter((pid) => pid !== task.id && idSet.has(pid));
    rawIncoming.set(task.id, preds);
  });

  const visitState = new Map<string, number>();
  const safeIncoming = new Map<string, string[]>(tasks.map((t) => [t.id, []]));

  const dfs = (id: string) => {
    visitState.set(id, 1);
    const kept: string[] = [];
    for (const pid of rawIncoming.get(id) ?? []) {
      const st = visitState.get(pid) ?? 0;
      if (st === 1) continue;
      kept.push(pid);
      if (st === 0) dfs(pid);
    }
    safeIncoming.set(id, kept);
    visitState.set(id, 2);
  };

  for (const t of tasks) {
    if ((visitState.get(t.id) ?? 0) === 0) dfs(t.id);
  }
  return safeIncoming;
}

function assignColumns(
  tasks: readonly SwimTask[],
  incomingMap: Map<string, string[]>,
): Map<string, number> {
  const cols = new Map<string, number>();
  const resolveCol = (id: string): number => {
    const cached = cols.get(id);
    if (cached !== undefined) return cached;
    const preds = incomingMap.get(id) ?? [];
    const col = preds.length === 0 ? 0 : Math.max(...preds.map((p) => resolveCol(p) + 1));
    cols.set(id, col);
    return col;
  };
  for (const t of tasks) resolveCol(t.id);
  return cols;
}

function deriveRunStatus(
  tasks: readonly PositionedSwimTask[],
  taskById: Map<string, PositionedSwimTask>,
): { doneCount: number; totalCount: number; runStatus: SwimRunStatus } {
  const countable = tasks.filter((t) => t.kind === "task" || t.kind === "gate");
  const totalCount = countable.length;
  const doneCount = countable.filter((t) => t.status === "done").length;

  const hasWaiting = countable.some((t) => t.status === "waiting");
  const hasActive = countable.some((t) => t.status === "active");
  const hasUnrecoveredFail = countable.some(
    (t) =>
      t.status === "failed" && !t.outgoingIds.some((oid) => taskById.get(oid)?.status === "done"),
  );

  let runStatus: SwimRunStatus = "idle";
  if (hasWaiting) runStatus = "waiting";
  else if (hasActive) runStatus = "running";
  else if (hasUnrecoveredFail) runStatus = "failed";
  else if (totalCount > 0 && doneCount === totalCount) runStatus = "done";

  return { doneCount, totalCount, runStatus };
}

function createResolvedLanes(rawLanes: readonly SwimLane[]): ResolvedSwimLane[] {
  let agentOrdinal = 0;
  return rawLanes.map((lane, index) => {
    const kind = lane.kind ?? "agent";
    const tone =
      lane.tone ?? (kind === "agent" ? AGENT_TONES[agentOrdinal++ % AGENT_TONES.length]! : "ink");
    return {
      lane,
      index,
      kind,
      tone,
      totalTasks: 0,
      doneTasks: 0,
      handedIn: 0,
      handedOut: 0,
      isActive: false,
    };
  });
}

function recordLaneTaskStats(
  laneInfo: ResolvedSwimLane,
  kind: SwimTaskKind,
  status: SwimTaskStatus,
) {
  if (kind === "task" || kind === "gate") {
    laneInfo.totalTasks += 1;
    if (status === "done") laneInfo.doneTasks += 1;
  }
  if (status === "active" || status === "waiting") laneInfo.isActive = true;
}

function positionSwimTasks(
  validTasks: readonly SwimTask[],
  laneById: Map<string, ResolvedSwimLane>,
  incomingMap: Map<string, string[]>,
  colMap: Map<string, number>,
): PositionedSwimTask[] {
  const outgoingMap = new Map<string, string[]>(validTasks.map((t) => [t.id, []]));
  for (const [id, preds] of incomingMap.entries()) {
    for (const pid of preds) outgoingMap.get(pid)?.push(id);
  }

  const list = validTasks.map((task) => {
    const laneInfo = laneById.get(task.lane)!;
    const kind = task.kind ?? "task";
    const status = task.status ?? "queued";
    recordLaneTaskStats(laneInfo, kind, status);
    return {
      task,
      kind,
      status,
      laneIndex: laneInfo.index,
      column: colMap.get(task.id) ?? 0,
      incomingIds: incomingMap.get(task.id) ?? [],
      outgoingIds: outgoingMap.get(task.id) ?? [],
    };
  });

  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig lib 为 ES2022，此处对新建副本排序
  list.sort((a, b) => (a.column !== b.column ? a.column - b.column : a.laneIndex - b.laneIndex));
  return list;
}

function buildHandoffEdges(
  tasks: readonly PositionedSwimTask[],
  taskById: Map<string, PositionedSwimTask>,
  laneById: Map<string, ResolvedSwimLane>,
): SwimHandoffEdge[] {
  const edges: SwimHandoffEdge[] = [];
  for (const target of tasks) {
    const toLane = laneById.get(target.task.lane)!;
    target.incomingIds.forEach((fromId, idx) => {
      const source = taskById.get(fromId);
      if (!source) return;
      const fromLane = laneById.get(source.task.lane)!;
      if (fromLane.lane.id !== toLane.lane.id) {
        fromLane.handedOut += 1;
        toLane.handedIn += 1;
      }
      edges.push({
        id: `${fromId}->${target.task.id}`,
        fromTaskId: fromId,
        toTaskId: target.task.id,
        fromCol: source.column,
        fromRow: source.laneIndex,
        toCol: target.column,
        toRow: target.laneIndex,
        toLaneTone: toLane.tone,
        toKind: target.kind,
        state: target.status,
        channelOffset: (idx - (target.incomingIds.length - 1) / 2) * 8,
      });
    });
  }
  return edges;
}

function buildSwimGraph(
  rawLanes: readonly SwimLane[],
  rawTasks: readonly SwimTask[],
): SwimGraphModel {
  const lanes = createResolvedLanes(rawLanes);
  const laneById = new Map(lanes.map((item) => [item.lane.id, item]));
  const validTasks = normalizeTasks(rawTasks, new Set(laneById.keys()));
  const incomingMap = resolveIncomingMap(validTasks);
  const colMap = assignColumns(validTasks, incomingMap);
  const tasks = positionSwimTasks(validTasks, laneById, incomingMap, colMap);
  const taskById = new Map(tasks.map((t) => [t.task.id, t]));
  const edges = buildHandoffEdges(tasks, taskById, laneById);
  const columnCount = tasks.reduce((max, t) => Math.max(max, t.column + 1), 1);
  return {
    lanes,
    laneById,
    tasks,
    taskById,
    edges,
    columnCount,
    ...deriveRunStatus(tasks, taskById),
  };
}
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

function SwimNodeButton(p: SwimNodeButtonProps) {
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
function extractSwimSectionProps<TSource>(props: HandoffSwimlanesProps<TSource>) {
  const {
    data: _d,
    adapter: _ad,
    status: _st,
    error: _er,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    title: _ti,
    surface: _sf,
    laneHeight: _lh,
    fitHeight: _fh,
    selectedTaskId: _sti,
    defaultSelectedTaskId: _dsti,
    onSelectedTaskIdChange: _ostic,
    formatValue: _fv,
    labels: _lb,
    onSelect: _os,
    onApprove: _oa,
    onReject: _orj,
    className: _cn,
    ...rest
  } = props;
  return rest;
}

function useSwimView(props: Pick<HandoffSwimlanesBaseProps, "labels" | "formatValue">): SwimView {
  const labels = useMemo(
    () => ({
      ...DEFAULT_HANDOFF_SWIMLANES_LABELS,
      ...props.labels,
      runStatus: { ...DEFAULT_HANDOFF_SWIMLANES_LABELS.runStatus, ...props.labels?.runStatus },
      taskStatus: { ...DEFAULT_HANDOFF_SWIMLANES_LABELS.taskStatus, ...props.labels?.taskStatus },
      laneKind: { ...DEFAULT_HANDOFF_SWIMLANES_LABELS.laneKind, ...props.labels?.laneKind },
      taskKind: { ...DEFAULT_HANDOFF_SWIMLANES_LABELS.taskKind, ...props.labels?.taskKind },
    }),
    [props.labels],
  );
  return { labels, formatValue: props.formatValue ?? formatSwimCount };
}

function useSelectedTask(
  props: Pick<
    HandoffSwimlanesBaseProps,
    "selectedTaskId" | "defaultSelectedTaskId" | "onSelectedTaskIdChange" | "onSelect"
  >,
) {
  const {
    selectedTaskId: controlled,
    defaultSelectedTaskId,
    onSelectedTaskIdChange,
    onSelect,
  } = props;
  const [innerId, setInnerId] = useState<string | null>(() => defaultSelectedTaskId ?? null);
  const selectedTaskId = controlled !== undefined ? controlled : innerId;

  const onTaskOpenChange = useCallback(
    (task: SwimTask, open: boolean) => {
      const nextId = open ? task.id : selectedTaskId === task.id ? null : selectedTaskId;
      if (controlled === undefined) setInnerId(nextId);
      onSelectedTaskIdChange?.(open ? task.id : null);
      onSelect?.(open ? task : null);
    },
    [controlled, onSelect, onSelectedTaskIdChange, selectedTaskId],
  );

  return { selectedTaskId, onTaskOpenChange };
}

interface SwimlanesHeaderProps {
  headingId: string;
  title: ReactNode;
  showMetrics: boolean;
  model: SwimGraphModel;
  surface: SwimlanesSurface;
  view: SwimView;
}

function SwimlanesHeader({
  headingId,
  title,
  showMetrics,
  model,
  surface,
  view,
}: SwimlanesHeaderProps) {
  const runStyle = swimRunStatusStyle[model.runStatus];
  return (
    <header data-slot="swim-header" className="flex items-center justify-between gap-3 px-4 py-3">
      <h2
        id={headingId}
        className="m-0 truncate text-[14.5px] leading-5 font-semibold tracking-tight text-foreground"
      >
        {title}
      </h2>
      {showMetrics && (
        <div className="flex shrink-0 items-center gap-2.5 tabular-nums">
          <span className="text-[12px] text-muted-foreground">
            {view.labels.progress(
              view.formatValue(model.doneCount),
              view.formatValue(model.totalCount),
            )}
          </span>
          <span
            data-slot="swim-status"
            className={cn(
              "inline-flex items-center gap-1.5 px-2 py-0.5 text-[11.5px] leading-4 font-medium ring-1 ring-inset",
              swimSurfaceStyles[surface].badgeRadius,
              runStyle.cls,
            )}
          >
            {runStyle.dot && (
              <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
            )}
            <span>{view.labels.runStatus[model.runStatus]}</span>
          </span>
        </div>
      )}
    </header>
  );
}

function SwimlanesDataRegion(p: {
  props: HandoffSwimlanesBaseProps;
  status: "loading" | "empty" | "error" | "success";
  model: SwimGraphModel;
  surface: SwimlanesSurface;
  view: SwimView;
  selectedTaskId: string | null;
  onTaskOpenChange: (task: SwimTask, open: boolean) => void;
}) {
  const { props, status, model, surface, view } = p;
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={view.labels}
      skeletonRows={4}
    >
      <SwimlanesBoard
        model={model}
        surface={surface}
        view={view}
        laneHeight={Math.max(48, props.laneHeight ?? 60)}
        fitHeight={props.fitHeight}
        selectedTaskId={p.selectedTaskId}
        onTaskOpenChange={p.onTaskOpenChange}
        onApprove={props.onApprove}
        onReject={props.onReject}
      />
    </DataState>
  );
}

export function HandoffSwimlanes<TSource = HandoffSwimlanesData>(
  props: HandoffSwimlanesProps<TSource>,
) {
  const surface = props.surface ?? "clean";
  const headingId = useId();
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data || data.lanes.length === 0);
  const view = useSwimView(props);
  const { selectedTaskId, onTaskOpenChange } = useSelectedTask(props);
  const model = useMemo(() => buildSwimGraph(data?.lanes ?? [], data?.tasks ?? []), [data]);

  return (
    <section
      aria-labelledby={headingId}
      aria-busy={status === "loading" || undefined}
      data-slot="handoff-swimlanes"
      data-surface={surface}
      data-status={status}
      className={cn(swimSurfaceStyles[surface].shell, props.className)}
      {...extractSwimSectionProps(props)}
    >
      <style>{swimlanesMotion}</style>
      <SwimlanesHeader
        headingId={headingId}
        title={props.title ?? view.labels.title}
        showMetrics={status === "success"}
        model={model}
        surface={surface}
        view={view}
      />
      <SwimlanesDataRegion
        props={props}
        status={status}
        model={model}
        surface={surface}
        view={view}
        selectedTaskId={selectedTaskId}
        onTaskOpenChange={onTaskOpenChange}
      />
      {status === "success" && (
        <output aria-live="polite" className="sr-only">
          {view.labels.announceStatus(
            view.labels.runStatus[model.runStatus],
            view.formatValue(model.doneCount),
            view.formatValue(model.totalCount),
          )}
        </output>
      )}
    </section>
  );
}
