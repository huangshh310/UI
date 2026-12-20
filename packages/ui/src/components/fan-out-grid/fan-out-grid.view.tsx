/**
 * FanoutGrid 的渲染层：顶栏、数据状态视图、网格面板、详情浮层与播报区域。
 */
import type { ComponentProps, ReactNode, RefObject } from "react";
import { DataState, type DataStatus } from "../data-state/index.js";
import { FanoutGridCells, FanoutGridTooltip } from "./fan-out-grid.cells.js";
import { FanoutGridBar, type FanoutGridBarProps } from "./fan-out-grid.header.js";
import type { FanoutGridKeyboard, FanoutGridSelection } from "./fan-out-grid.hooks.js";
import type { FanoutGridSummary, FanoutTipPlacement } from "./fan-out-grid.model.js";
import { FanoutGridTray } from "./fan-out-grid.tray.js";
import type { FanoutGridLabels, FanoutTask, FanoutTaskStatus } from "./fan-out-grid.types.js";
import { fanoutGridGrid, fanoutGridMotion, fanoutGridPanel } from "./fan-out-grid.variants.js";

export interface FanoutGridViewPanel {
  tasks: readonly FanoutTask[];
  failedIds: string[];
  summary: FanoutGridSummary;
  selection: FanoutGridSelection;
  keyboard: FanoutGridKeyboard;
  filter: FanoutTaskStatus | null;
  placement: FanoutTipPlacement | null;
  tipId: string;
  now: number;
  labels: FanoutGridLabels;
  formatCost: (amount: number) => string;
  formatDuration?: (ms: number) => string;
  panelRef: RefObject<HTMLDivElement | null>;
  gridRef: RefObject<HTMLDivElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
  onToggleFilter: (status: FanoutTaskStatus) => void;
  onRetryFailed?: (ids: string[]) => void;
}

export interface FanoutGridStateSlot {
  status: DataStatus;
  error?: ReactNode;
  onRetry?: () => void;
  loadingState?: ReactNode;
  emptyState?: ReactNode;
  errorState?: ReactNode;
}

interface FanoutGridViewProps {
  className: string;
  rootProps: Omit<ComponentProps<"div">, "children" | "className">;
  bar: FanoutGridBarProps;
  panel: FanoutGridViewPanel;
  stateSlot: FanoutGridStateSlot;
  announcement: string;
}

function FanoutGridGridArea(p: FanoutGridViewPanel) {
  const { tasks, selection, keyboard, filter, tipId, labels, gridRef } = p;
  const activeTask = selection.activeTask;
  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 网格以 role=group 作为单一 Tab 停靠点并处理方向键导航 */}
      <div
        ref={gridRef}
        data-slot="fan-out-grid-grid"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- WAI-ARIA group 语义；fieldset 会引入表单联想
        role="group"
        aria-label={labels.gridAria(tasks.length)}
        aria-describedby={activeTask ? tipId : undefined}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 网格是单一 Tab 停靠点，方向键遍历格子
        tabIndex={0}
        className={fanoutGridGrid}
        onKeyDown={keyboard.handleGridKeyDown}
        onBlur={keyboard.handleGridBlur}
      >
        <FanoutGridCells
          tasks={tasks}
          activeIndex={selection.activeIndex}
          pinned={selection.pinned}
          filter={filter}
          onHover={selection.onHover}
          onLeave={selection.onLeave}
          onClickCell={selection.onClickCell}
        />
      </div>
      {activeTask && <FanoutGridTooltipSlot panel={p} task={activeTask} />}
    </>
  );
}

function FanoutGridTooltipSlot({ panel, task }: { panel: FanoutGridViewPanel; task: FanoutTask }) {
  const { tipId, now, labels, formatCost, formatDuration, placement, tipRef } = panel;
  return (
    <FanoutGridTooltip
      id={tipId}
      task={task}
      now={now}
      labels={labels}
      formatCost={formatCost}
      formatDuration={formatDuration}
      placement={placement}
      tooltipRef={tipRef}
    />
  );
}

export function FanoutGridView(props: FanoutGridViewProps) {
  const { className, rootProps, bar, panel, stateSlot, announcement } = props;
  const { panelRef, keyboard, labels, summary, filter, onToggleFilter, failedIds, onRetryFailed } =
    panel;
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 复合控件内部统一处理 Esc 释放详情，不额外引入地标
    <div
      data-slot="fan-out-grid"
      data-status={stateSlot.status}
      aria-busy={stateSlot.status === "loading" || undefined}
      className={className}
      {...rootProps}
      onKeyDown={keyboard.handleRootKeyDown}
    >
      <FanoutGridBar {...bar} />
      <div ref={panelRef} data-slot="fan-out-grid-panel" className={fanoutGridPanel}>
        <DataState
          status={stateSlot.status}
          error={stateSlot.error}
          onRetry={stateSlot.onRetry}
          loadingState={stateSlot.loadingState}
          emptyState={stateSlot.emptyState}
          errorState={stateSlot.errorState}
          labels={labels}
        >
          <FanoutGridGridArea {...panel} />
          <FanoutGridTray
            summary={summary}
            filter={filter}
            labels={labels}
            onToggleFilter={onToggleFilter}
            failedIds={failedIds}
            onRetryFailed={onRetryFailed}
          />
        </DataState>
      </div>
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </output>
      <style>{fanoutGridMotion}</style>
    </div>
  );
}
