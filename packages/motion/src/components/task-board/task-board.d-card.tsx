import { Clock, GitPullRequest } from "lucide-react";
import type { DragEvent as ReactDragEvent, KeyboardEvent as ReactKeyboardEvent } from "react";
import {
  PriorityGlyph,
  StatusGlyph,
  SubtaskProgressRing,
  TaskAvatar,
} from "./task-board.a-icons.js";
import { formatDueBadge } from "./task-board.a-model.js";
import type {
  TaskBoardStyleVariant,
  TaskBoardTextLabels,
  TaskItem,
  TaskLabelDef,
  TaskPerson,
  TaskStatusColumn,
} from "./task-board.types.js";
import { dueBadgeClass, taskBoardCardClass } from "./task-board.variants.js";

export interface TaskCardProps {
  task: TaskItem;
  statusCol: TaskStatusColumn;
  variant: TaskBoardStyleVariant;
  compact: boolean;
  dragging: boolean;
  labelMap: ReadonlyMap<string, TaskLabelDef>;
  personMap: ReadonlyMap<string, TaskPerson>;
  text: TaskBoardTextLabels;
  onMountEl: (el: HTMLDivElement | null) => void;
  onOpen: (taskId: string) => void;
  onDragStart: (taskId: string, event: ReactDragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDragOverCard: (taskId: string, event: ReactDragEvent<HTMLDivElement>) => void;
}

function CardLabelRow({
  labelIds,
  labelMap,
  noLabelsText,
}: {
  labelIds: readonly string[];
  labelMap: ReadonlyMap<string, TaskLabelDef>;
  noLabelsText: string;
}) {
  const resolved = labelIds
    .map((id) => labelMap.get(id))
    .filter((item): item is TaskLabelDef => Boolean(item));
  if (resolved.length === 0) {
    return <span className="text-[11px] leading-4 text-muted-foreground">{noLabelsText}</span>;
  }
  const visible = resolved.slice(0, 3);
  const overflow = resolved.length - visible.length;
  return (
    <div className="flex min-w-0 items-center gap-2 overflow-hidden text-[11px] leading-4 text-muted-foreground">
      {visible.map((item) => (
        <span key={item.id} title={item.label} className="inline-flex min-w-0 items-center gap-1">
          <span
            aria-hidden="true"
            style={{ backgroundColor: item.color }}
            className="size-2 shrink-0 rounded-full"
          />
          <span className="truncate">{item.label}</span>
        </span>
      ))}
      {overflow > 0 ? <span className="shrink-0 tabular-nums">+{overflow}</span> : null}
    </div>
  );
}

function CardCounters({ task, text }: { task: TaskItem; text: TaskBoardTextLabels }) {
  const due = formatDueBadge(task.dueIn, text);
  return (
    <div className="flex items-center gap-1.5 text-[11px] leading-4 text-muted-foreground tabular-nums">
      {due ? (
        <span className={dueBadgeClass(due.tone)}>
          <Clock aria-hidden="true" className="size-3 shrink-0" strokeWidth={1.6} />
          <span>{due.label}</span>
        </span>
      ) : null}
      {task.subtasks && task.subtasks.total > 0 ? (
        <span className="inline-flex items-center gap-1">
          <SubtaskProgressRing done={task.subtasks.done} total={task.subtasks.total} />
          <span>
            {task.subtasks.done}/{task.subtasks.total}
          </span>
        </span>
      ) : null}
      {task.pullRequest ? (
        <span className="inline-flex items-center gap-0.5">
          <GitPullRequest aria-hidden="true" className="size-3 shrink-0" strokeWidth={1.6} />
          <span>{task.pullRequest}</span>
        </span>
      ) : null}
    </div>
  );
}

interface CardBodyProps {
  task: TaskItem;
  statusCol: TaskStatusColumn;
  compact: boolean;
  labelMap: ReadonlyMap<string, TaskLabelDef>;
  person?: TaskPerson;
  text: TaskBoardTextLabels;
}

function CleanCardBody({ task, statusCol, compact, labelMap, person, text }: CardBodyProps) {
  const metaLine = [
    task.key,
    task.estimate ? `${text.estimatePrefix} ${task.estimate}` : "",
    `${text.createdPrefix} ${task.created}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <div className="flex items-start gap-2">
        <span className="mt-[3px] inline-flex size-[15px] shrink-0 items-center justify-center">
          <PriorityGlyph priority={task.priority} variant="clean" />
        </span>
        <span
          className={`line-clamp-2 min-w-0 flex-1 text-[13px] leading-5 font-medium text-foreground ${
            compact ? "" : "min-h-10"
          }`}
        >
          {task.title}
        </span>
      </div>
      {!compact ? (
        <div className="mt-1.5 flex flex-col gap-0.5 pl-6">
          <span
            title={metaLine}
            className="truncate text-[11px] leading-4 text-muted-foreground tabular-nums"
          >
            {metaLine}
          </span>
          <CardLabelRow
            labelIds={task.labels}
            labelMap={labelMap}
            noLabelsText={text.noLabelsText}
          />
        </div>
      ) : null}
      <div className="mt-2.5 flex items-center justify-between gap-2 pl-6">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] leading-4 text-muted-foreground">
          <StatusGlyph icon={statusCol.icon} variant="clean" />
          <span className="truncate">{statusCol.label}</span>
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <CardCounters task={task} text={text} />
          <TaskAvatar person={person} />
        </div>
      </div>
    </>
  );
}

function ClassicCardBody({ task, statusCol, compact, labelMap, person, text }: CardBodyProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
          {task.key}
        </span>
        <TaskAvatar person={person} />
      </div>
      <div className="mt-1.5 flex items-start gap-1.5">
        <span className="mt-0.5">
          <StatusGlyph icon={statusCol.icon} variant="classic" />
        </span>
        <span className="line-clamp-3 min-w-0 flex-1 text-[13px] leading-5 font-medium text-foreground">
          {task.title}
        </span>
      </div>
      {!compact ? (
        <>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground">
              <PriorityGlyph priority={task.priority} variant="classic" />
              <span>{text.priorityNames[task.priority]}</span>
            </span>
            <CardCounters task={task} text={text} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <CardLabelRow
              labelIds={task.labels}
              labelMap={labelMap}
              noLabelsText={text.noLabelsText}
            />
            <span className="shrink-0 tabular-nums">
              {text.createdPrefix} {task.created}
            </span>
          </div>
        </>
      ) : null}
    </>
  );
}

export function TaskCard(props: TaskCardProps) {
  const { task, statusCol, variant, compact, dragging, labelMap, personMap, text, onMountEl } =
    props;
  const bodyProps: CardBodyProps = {
    task,
    statusCol,
    compact,
    labelMap,
    person: task.assignee ? personMap.get(task.assignee) : undefined,
    text,
  };

  return (
    <div
      ref={onMountEl}
      data-tb-card={task.key}
      data-dragging={dragging ? "true" : undefined}
      draggable
      onDragStart={(event) => props.onDragStart(task.id, event)}
      onDragEnd={props.onDragEnd}
      onDragOver={(event) => props.onDragOverCard(task.id, event)}
      className={taskBoardCardClass(variant, dragging, compact)}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${task.key} ${task.title}`}
        onClick={() => props.onOpen(task.id)}
        onKeyDown={(event: ReactKeyboardEvent<HTMLButtonElement>) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          props.onOpen(task.id);
        }}
        className="absolute inset-0 z-10 cursor-pointer appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
      {variant === "classic" ? (
        <ClassicCardBody {...bodyProps} />
      ) : (
        <CleanCardBody {...bodyProps} />
      )}
    </div>
  );
}
