import { type DragEvent as ReactDragEvent, useRef, useState } from "react";
import { ColumnFooterActions, ColumnHeader, InlineQuickAdd } from "./task-board.c-column-parts.js";
import { TaskCard } from "./task-board.d-card.js";
import type {
  TaskBoardStyleVariant,
  TaskBoardTextLabels,
  TaskItem,
  TaskLabelDef,
  TaskPerson,
  TaskStatusColumn,
} from "./task-board.types.js";
import { taskBoardColumnClass } from "./task-board.variants.js";

export interface TaskColumnProps {
  column: TaskStatusColumn;
  tasks: readonly TaskItem[];
  variant: TaskBoardStyleVariant;
  compact: boolean;
  pageSize: number;
  draggingTaskId: string | null;
  dropTarget: { status: string; beforeId: string | null } | null;
  labelMap: ReadonlyMap<string, TaskLabelDef>;
  personMap: ReadonlyMap<string, TaskPerson>;
  text: TaskBoardTextLabels;
  onRegisterCardRef: (taskId: string, el: HTMLDivElement | null) => void;
  onOpenTask: (taskId: string) => void;
  onCreateTask: (statusId: string, title: string) => void;
  onDragStart: (taskId: string, event: ReactDragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDragOverColumn: (
    statusId: string,
    beforeId: string | null,
    event: ReactDragEvent<HTMLDivElement>,
  ) => void;
  onDropColumn: (statusId: string, event: ReactDragEvent<HTMLDivElement>) => void;
}

function ColumnEmptyState({ variant, label }: { variant: TaskBoardStyleVariant; label: string }) {
  if (variant === "classic") {
    return (
      <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-border-strong text-xs text-muted-foreground">
        {label}
      </div>
    );
  }
  return <p className="m-0 px-1.5 py-2 text-xs text-muted-foreground">{label}</p>;
}

function ColumnCardSlot({
  task,
  showDropLine,
  props,
  onDragOverCard,
}: {
  task: TaskItem;
  showDropLine: boolean;
  props: TaskColumnProps;
  onDragOverCard: (taskId: string, event: ReactDragEvent<HTMLDivElement>) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      {showDropLine ? (
        <span aria-hidden="true" className="h-0.5 w-full rounded-full bg-signal" />
      ) : null}
      <TaskCard
        task={task}
        statusCol={props.column}
        variant={props.variant}
        compact={props.compact}
        dragging={props.draggingTaskId === task.id}
        labelMap={props.labelMap}
        personMap={props.personMap}
        text={props.text}
        onMountEl={(el) => props.onRegisterCardRef(task.id, el)}
        onOpen={props.onOpenTask}
        onDragStart={props.onDragStart}
        onDragEnd={props.onDragEnd}
        onDragOverCard={onDragOverCard}
      />
    </div>
  );
}

function ColumnCardList({
  props,
  visibleTasks,
  adding,
  isOver,
}: {
  props: TaskColumnProps;
  visibleTasks: readonly TaskItem[];
  adding: boolean;
  isOver: boolean;
}) {
  if (visibleTasks.length === 0 && !adding) {
    return <ColumnEmptyState variant={props.variant} label={props.text.emptyColumnLabel} />;
  }
  const onDragOverCard = (taskId: string, event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    props.onDragOverColumn(
      props.column.id,
      event.clientY < rect.top + rect.height / 2 ? taskId : null,
      event,
    );
  };

  return (
    <div className="flex flex-1 flex-col gap-2">
      {visibleTasks.map((task) => (
        <ColumnCardSlot
          key={task.id}
          task={task}
          showDropLine={isOver && props.dropTarget?.beforeId === task.id}
          props={props}
          onDragOverCard={onDragOverCard}
        />
      ))}
      {isOver && props.dropTarget?.beforeId === null ? (
        <span aria-hidden="true" className="mt-0.5 h-0.5 w-full rounded-full bg-signal" />
      ) : null}
    </div>
  );
}

function useColumnLocalState(props: TaskColumnProps) {
  const [adding, setAdding] = useState(false);
  const [limit, setLimit] = useState(props.pageSize);
  const addBtnRef = useRef<HTMLButtonElement | null>(null);
  const visibleTasks = props.tasks.slice(0, limit);
  const closeAdd = () => {
    setAdding(false);
    addBtnRef.current?.focus();
  };
  const submitAdd = (title: string) => {
    setAdding(false);
    props.onCreateTask(props.column.id, title);
  };
  const showMore = () => setLimit((prev) => prev + props.pageSize);
  return {
    adding,
    setAdding,
    addBtnRef,
    visibleTasks,
    remaining: props.tasks.length - visibleTasks.length,
    closeAdd,
    submitAdd,
    showMore,
  };
}

export function TaskColumn(props: TaskColumnProps) {
  const local = useColumnLocalState(props);
  const isOver = props.dropTarget?.status === props.column.id;
  const addAriaLabel = props.text.addTaskAriaLabel(props.column.label);

  return (
    <div
      data-tb-column={props.column.id}
      data-over={isOver ? "true" : undefined}
      onDragOver={(e) => {
        e.preventDefault();
        props.onDragOverColumn(props.column.id, null, e);
      }}
      onDrop={(e) => props.onDropColumn(props.column.id, e)}
      className={taskBoardColumnClass(props.variant, isOver)}
    >
      <ColumnHeader
        column={props.column}
        count={props.tasks.length}
        variant={props.variant}
        addAriaLabel={addAriaLabel}
        onStartAdd={() => local.setAdding(true)}
      />
      {local.adding ? (
        <InlineQuickAdd
          placeholder={props.text.newTaskPlaceholder}
          onSubmit={local.submitAdd}
          onCancel={local.closeAdd}
        />
      ) : null}
      <ColumnCardList
        props={props}
        visibleTasks={local.visibleTasks}
        adding={local.adding}
        isOver={isOver}
      />
      <ColumnFooterActions
        remaining={local.remaining}
        variant={props.variant}
        columnLabel={props.column.label}
        showMoreLabel={props.text.showMoreLabel(local.remaining)}
        addAriaLabel={addAriaLabel}
        addBtnRef={local.addBtnRef}
        onShowMore={local.showMore}
        onStartAdd={() => local.setAdding(true)}
      />
    </div>
  );
}
