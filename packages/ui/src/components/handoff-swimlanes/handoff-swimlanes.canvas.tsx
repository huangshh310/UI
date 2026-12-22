"use client";

import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { SwimLanePopoverCard } from "./handoff-swimlanes.cards.js";
import { SwimEdgesSvg, type SwimCanvasMetrics } from "./handoff-swimlanes.edges.js";
import { SwimLaneMark } from "./handoff-swimlanes.glyph.js";
import type { ResolvedSwimLane, SwimGraphModel } from "./handoff-swimlanes.model.js";
import { SwimNodeButton } from "./handoff-swimlanes.nodes.js";
import type { SwimTask, SwimlanesSurface } from "./handoff-swimlanes.types.js";
import type { SwimView } from "./handoff-swimlanes.variants.js";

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

export interface SwimlanesBoardProps {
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

export function SwimlanesBoard(p: SwimlanesBoardProps) {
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
