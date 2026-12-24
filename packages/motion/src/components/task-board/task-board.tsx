import { DataState, resolveDataStatus } from "@matt-ui/ui/data-state";
import { cn } from "@matt-ui/utils";
import type { ComponentProps } from "react";
import { TaskBoardBar } from "./task-board.b-bar.js";
import { TaskColumn } from "./task-board.c-column.js";
import { TaskDetailPanel } from "./task-board.e-panel.js";
import { useTaskBoardState } from "./task-board.f-state.js";
import type { TaskBoardData, TaskBoardProps } from "./task-board.types.js";
import { taskBoardRootClass } from "./task-board.variants.js";

const pickSectionAttrs = (
  props: TaskBoardProps<unknown>,
): Omit<ComponentProps<"section">, "title" | "onChange"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    path: _p,
    statuses: _s,
    labels: _l,
    people: _pe,
    tasks: _t,
    defaultCompact: _dc,
    defaultFavorite: _df,
    pageSize: _ps,
    textLabels: _tl,
    onChange: _oc,
    onFavoriteChange: _ofc,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function BoardColumnsArea({ s }: { s: ReturnType<typeof useTaskBoardState> }) {
  if (s.filteredTasks.length === 0 && s.isFiltered) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-2.5 p-6 text-center">
        <p className="m-0 text-xs text-muted-foreground">{s.text.emptyBoardLabel}</p>
        <button
          type="button"
          onClick={s.clearFilters}
          className="cursor-pointer appearance-none rounded-lg border-0 bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-colors outline-none hover:bg-secondary/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          {s.text.clearFilterLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2.5 overflow-x-auto px-3 pb-3">
      {s.statuses.map((column) => (
        <TaskColumn
          key={column.id}
          column={column}
          tasks={s.filteredTasks.filter((task) => task.status === column.id)}
          variant={s.variant}
          compact={s.compact}
          pageSize={s.pageSize}
          draggingTaskId={s.drag.draggingId}
          dropTarget={s.drag.dropTarget}
          labelMap={s.labelMap}
          personMap={s.personMap}
          text={s.text}
          onRegisterCardRef={s.registerCardRef}
          onOpenTask={s.setActiveTaskId}
          onCreateTask={s.createTask}
          onDragStart={s.drag.onDragStart}
          onDragEnd={s.drag.onDragEnd}
          onDragOverColumn={s.drag.onDragOverColumn}
          onDropColumn={s.drag.onDropColumn}
        />
      ))}
    </div>
  );
}

function TaskBoardContent({ s }: { s: ReturnType<typeof useTaskBoardState> }) {
  return (
    <>
      <TaskBoardBar
        path={s.path}
        variant={s.variant}
        favorite={s.favorite}
        query={s.query}
        compact={s.compact}
        visibleCount={s.filteredTasks.length}
        totalCount={s.tasks.length}
        filtered={s.isFiltered}
        labels={s.labels}
        selectedLabels={s.selectedLabels}
        text={s.text}
        onToggleFavorite={s.toggleFavorite}
        onQueryChange={s.setQuery}
        onToggleLabel={s.toggleLabel}
        onClearLabels={s.clearLabels}
        onToggleCompact={() => s.setCompact((prev) => !prev)}
      />
      <BoardColumnsArea s={s} />
      {s.activeTask ? (
        <TaskDetailPanel
          task={s.activeTask}
          statuses={s.statuses}
          labels={s.labels}
          people={s.people}
          variant={s.variant}
          text={s.text}
          onUpdate={(patch) => s.updateTask(s.activeTask!.id, patch)}
          onDelete={() => s.deleteTask(s.activeTask!.id)}
          onClose={s.closePanel}
        />
      ) : null}
    </>
  );
}

export function TaskBoard<TSource = TaskBoardData>(props: TaskBoardProps<TSource>) {
  const s = useTaskBoardState(props);

  return (
    <section
      aria-label={s.text.regionLabel}
      data-compact={s.compact ? "true" : undefined}
      className={cn(taskBoardRootClass(s.variant), props.className)}
      {...pickSectionAttrs(props as TaskBoardProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, s.tasks.length === 0)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.text}
        skeletonRows={4}
        className="w-full"
      >
        <TaskBoardContent s={s} />
      </DataState>
    </section>
  );
}
