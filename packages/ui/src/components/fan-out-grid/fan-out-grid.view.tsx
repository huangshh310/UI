/**
 * FanoutGrid 的渲染层：顶栏、网格面板、详情浮层与播报区域。
 */
import type { ComponentProps, ReactNode, RefObject } from "react";
import { FanoutGridCells, FanoutGridTooltip } from "./fan-out-grid.cells.js";
import { FanoutGridBar, FanoutGridEmpty } from "./fan-out-grid.header.js";
import type { FanoutGridKeyboard, FanoutGridSelection } from "./fan-out-grid.hooks.js";
import type { FanoutGridSummary, FanoutTipPlacement } from "./fan-out-grid.model.js";
import { FanoutGridTray } from "./fan-out-grid.tray.js";
import type { FanoutTask, FanoutTaskStatus } from "./fan-out-grid.types.js";
import { fanoutGridGrid, fanoutGridMotion, fanoutGridPanel } from "./fan-out-grid.variants.js";

interface FanoutGridViewBar {
  title: string;
  job?: string;
  icon?: ReactNode;
  summary: FanoutGridSummary;
  formatCost: (amount: number) => string;
}

interface FanoutGridViewPanel {
  tasks: readonly FanoutTask[];
  failedIds: string[];
  summary: FanoutGridSummary;
  selection: FanoutGridSelection;
  keyboard: FanoutGridKeyboard;
  filter: FanoutTaskStatus | null;
  placement: FanoutTipPlacement | null;
  tipId: string;
  now: number;
  formatCost: (amount: number) => string;
  panelRef: RefObject<HTMLDivElement | null>;
  gridRef: RefObject<HTMLDivElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
  onToggleFilter: (status: FanoutTaskStatus) => void;
  onRetry?: (ids: string[]) => void;
}

interface FanoutGridGridAreaProps {
  tasks: readonly FanoutTask[];
  selection: FanoutGridSelection;
  keyboard: FanoutGridKeyboard;
  filter: FanoutTaskStatus | null;
  placement: FanoutTipPlacement | null;
  tipId: string;
  now: number;
  formatCost: (amount: number) => string;
  gridRef: RefObject<HTMLDivElement | null>;
  tipRef: RefObject<HTMLDivElement | null>;
}

interface FanoutGridViewProps {
  className: string;
  rootProps: Omit<ComponentProps<"div">, "children" | "className">;
  bar: FanoutGridViewBar;
  panel: FanoutGridViewPanel;
  announcement: string;
}

function FanoutGridGridArea(props: FanoutGridGridAreaProps) {
  const { tasks, selection, keyboard, filter, placement, tipId, now, formatCost, gridRef, tipRef } =
    props;
  const activeTask = selection.activeTask;
  return (
    <>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-element-interactions -- 网格以 role=group 作为单一 Tab 停靠点并处理方向键导航 */}
      <div
        ref={gridRef}
        data-slot="fan-out-grid-grid"
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- WAI-ARIA group 语义；fieldset 会引入表单联想
        role="group"
        aria-label={`${tasks.length} tasks – arrow keys move, Enter keeps the details`}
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
      {activeTask && (
        <FanoutGridTooltip
          id={tipId}
          task={activeTask}
          now={now}
          formatCost={formatCost}
          placement={placement}
          tooltipRef={tipRef}
        />
      )}
    </>
  );
}

function FanoutGridPanel(props: FanoutGridViewPanel) {
  const {
    tasks,
    failedIds,
    summary,
    selection,
    keyboard,
    filter,
    placement,
    tipId,
    now,
    formatCost,
    panelRef,
    gridRef,
    tipRef,
    onToggleFilter,
    onRetry,
  } = props;
  return (
    <div ref={panelRef} data-slot="fan-out-grid-panel" className={fanoutGridPanel}>
      {tasks.length === 0 ? (
        <FanoutGridEmpty />
      ) : (
        <>
          <FanoutGridGridArea
            tasks={tasks}
            selection={selection}
            keyboard={keyboard}
            filter={filter}
            placement={placement}
            tipId={tipId}
            now={now}
            formatCost={formatCost}
            gridRef={gridRef}
            tipRef={tipRef}
          />
          <FanoutGridTray
            summary={summary}
            filter={filter}
            onToggleFilter={onToggleFilter}
            failedIds={failedIds}
            onRetry={onRetry}
          />
        </>
      )}
    </div>
  );
}

export function FanoutGridView(props: FanoutGridViewProps) {
  const { className, rootProps, bar, panel, announcement } = props;
  return (
    // oxlint-disable-next-line jsx-a11y/no-static-element-interactions -- 复合控件内部统一处理 Esc 释放详情，不额外引入地标
    <div
      data-slot="fan-out-grid"
      className={className}
      {...rootProps}
      onKeyDown={panel.keyboard.handleRootKeyDown}
    >
      <FanoutGridBar {...bar} />
      <FanoutGridPanel {...panel} />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </output>
      <style>{fanoutGridMotion}</style>
    </div>
  );
}
