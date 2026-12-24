import { type ReactNode, useId } from "react";
import { PriorityGlyph, StatusGlyph, TaskAvatar } from "./task-board.a-icons.js";
import { PRIORITY_LEVELS } from "./task-board.a-model.js";
import type {
  TaskBoardStyleVariant,
  TaskBoardTextLabels,
  TaskItem,
  TaskLabelDef,
  TaskPerson,
  TaskPriorityLevel,
  TaskStatusColumn,
} from "./task-board.types.js";

const pillClass = (active: boolean, variant: TaskBoardStyleVariant) =>
  `inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none [@media(pointer:coarse)]:py-2 ${
    variant === "classic"
      ? active
        ? "border border-signal bg-info-soft text-info"
        : "border border-border bg-card text-muted-foreground hover:text-foreground"
      : active
        ? "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-border-strong)]"
        : "bg-secondary/40 text-muted-foreground hover:bg-secondary/75 hover:text-foreground"
  }`;

function StatusRadioGroup({
  value,
  statuses,
  variant,
  label,
  onChange,
}: {
  value: string;
  statuses: readonly TaskStatusColumn[];
  variant: TaskBoardStyleVariant;
  label: string;
  onChange: (status: string) => void;
}) {
  const groupId = useId();
  return (
    <fieldset aria-label={label} className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
      {statuses.map((col) => (
        <label key={col.id} className={pillClass(value === col.id, variant)}>
          <input
            type="radio"
            name={`tb-status-${groupId}`}
            value={col.id}
            checked={value === col.id}
            onChange={() => onChange(col.id)}
            className="peer sr-only"
          />
          <StatusGlyph icon={col.icon} variant={variant} />
          <span>{col.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function PriorityRadioGroup({
  value,
  variant,
  text,
  onChange,
}: {
  value: TaskPriorityLevel;
  variant: TaskBoardStyleVariant;
  text: TaskBoardTextLabels;
  onChange: (priority: TaskPriorityLevel) => void;
}) {
  const groupId = useId();
  return (
    <fieldset aria-label={text.propPriority} className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
      {PRIORITY_LEVELS.map((level) => (
        <label key={level} className={pillClass(value === level, variant)}>
          <input
            type="radio"
            name={`tb-prio-${groupId}`}
            value={level}
            checked={value === level}
            onChange={() => onChange(level)}
            className="peer sr-only"
          />
          <PriorityGlyph priority={level} variant={variant} />
          <span>{text.priorityNames[level]}</span>
        </label>
      ))}
    </fieldset>
  );
}

function PanelLabelRow({
  selected,
  labels,
  variant,
  title,
  rowLayout,
  onToggle,
}: {
  selected: readonly string[];
  labels: readonly TaskLabelDef[];
  variant: TaskBoardStyleVariant;
  title: string;
  rowLayout: string;
  onToggle: (id: string) => void;
}) {
  if (labels.length === 0) return null;
  return (
    <div className={rowLayout}>
      <dt className="pt-1 text-xs text-muted-foreground">{title}</dt>
      <dd className="m-0 flex flex-wrap gap-1.5">
        {labels.map((item) => {
          const active = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(item.id)}
              className={`border-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring ${pillClass(active, variant)}`}
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: item.color }}
                className="size-2 rounded-full"
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </dd>
    </div>
  );
}

function PanelAssigneeRow({
  assignee,
  people,
  variant,
  title,
  rowLayout,
  onSelect,
}: {
  assignee?: string;
  people: readonly TaskPerson[];
  variant: TaskBoardStyleVariant;
  title: string;
  rowLayout: string;
  onSelect: (personId?: string) => void;
}) {
  if (people.length === 0) return null;
  return (
    <div className={rowLayout}>
      <dt className="pt-1 text-xs text-muted-foreground">{title}</dt>
      <dd className="m-0 flex flex-wrap gap-1.5">
        {people.map((person) => {
          const active = assignee === person.id;
          return (
            <button
              key={person.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(active ? undefined : person.id)}
              className={`border-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring ${pillClass(active, variant)}`}
            >
              <TaskAvatar person={person} size="xs" />
              <span>{person.name}</span>
            </button>
          );
        })}
      </dd>
    </div>
  );
}

interface PanelPropertiesProps {
  task: TaskItem;
  statuses: readonly TaskStatusColumn[];
  labels: readonly TaskLabelDef[];
  people: readonly TaskPerson[];
  variant: TaskBoardStyleVariant;
  text: TaskBoardTextLabels;
  onUpdate: (patch: Partial<TaskItem>) => void;
}

function PropertyRow({
  label,
  rowLayout,
  children,
}: {
  label: string;
  rowLayout: string;
  children: ReactNode;
}) {
  return (
    <div className={rowLayout}>
      <dt className="pt-1 text-xs text-muted-foreground">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

export function PanelProperties(props: PanelPropertiesProps) {
  const { task, statuses, labels, people, variant, text, onUpdate } = props;
  const rowLayout =
    variant === "classic"
      ? "flex flex-col gap-1.5"
      : "grid grid-cols-[64px_minmax(0,1fr)] items-start gap-2";
  const toggleLabel = (id: string) =>
    onUpdate({
      labels: task.labels.includes(id)
        ? task.labels.filter((item) => item !== id)
        : [...task.labels, id],
    });

  return (
    <dl className="m-0 flex flex-col gap-4">
      <PropertyRow label={text.propStatus} rowLayout={rowLayout}>
        <StatusRadioGroup
          value={task.status}
          statuses={statuses}
          variant={variant}
          label={text.propStatus}
          onChange={(status) => onUpdate({ status })}
        />
      </PropertyRow>
      <PropertyRow label={text.propPriority} rowLayout={rowLayout}>
        <PriorityRadioGroup
          value={task.priority}
          variant={variant}
          text={text}
          onChange={(priority) => onUpdate({ priority })}
        />
      </PropertyRow>
      <PanelLabelRow
        selected={task.labels}
        labels={labels}
        variant={variant}
        title={text.propLabels}
        rowLayout={rowLayout}
        onToggle={toggleLabel}
      />
      <PanelAssigneeRow
        assignee={task.assignee}
        people={people}
        variant={variant}
        title={text.propAssignee}
        rowLayout={rowLayout}
        onSelect={(assignee) => onUpdate({ assignee })}
      />
    </dl>
  );
}
