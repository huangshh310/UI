import { Trash2, X } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type RefObject, useEffect, useRef } from "react";
import { PanelProperties } from "./task-board.e-panel-props.js";
import type {
  TaskBoardStyleVariant,
  TaskBoardTextLabels,
  TaskItem,
  TaskLabelDef,
  TaskPerson,
  TaskStatusColumn,
} from "./task-board.types.js";

export interface TaskDetailPanelProps {
  task: TaskItem;
  statuses: readonly TaskStatusColumn[];
  labels: readonly TaskLabelDef[];
  people: readonly TaskPerson[];
  variant: TaskBoardStyleVariant;
  text: TaskBoardTextLabels;
  onUpdate: (patch: Partial<TaskItem>) => void;
  onDelete: () => void;
  onClose: () => void;
}

function PanelHeader({
  taskKey,
  closeLabel,
  closeBtnRef,
  onClose,
}: {
  taskKey: string;
  closeLabel: string;
  closeBtnRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
      <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
        {taskKey}
      </span>
      <button
        ref={closeBtnRef}
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-4" strokeWidth={1.7} />
      </button>
    </div>
  );
}

function PanelFooter({
  createdText,
  deleteLabel,
  onDelete,
}: {
  createdText: string;
  deleteLabel: string;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-3">
      <span className="text-xs text-muted-foreground tabular-nums">{createdText}</span>
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors outline-none hover:bg-destructive-soft focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
        <span>{deleteLabel}</span>
      </button>
    </div>
  );
}

function PanelTitleInput({
  title,
  ariaLabel,
  variant,
  onChange,
}: {
  title: string;
  ariaLabel: string;
  variant: TaskBoardStyleVariant;
  onChange: (next: string) => void;
}) {
  return (
    <textarea
      aria-label={ariaLabel}
      rows={2}
      value={title}
      onChange={(event) => onChange(event.target.value)}
      className={`box-border w-full resize-none rounded-lg border-0 bg-transparent p-1 text-foreground outline-none focus-visible:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring ${
        variant === "classic"
          ? "text-[17px] leading-6 font-semibold"
          : "text-xl leading-7 font-medium tracking-[-0.015em]"
      }`}
    />
  );
}

function PanelDialogBody(props: TaskDetailPanelProps) {
  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
      <PanelTitleInput
        title={props.task.title}
        ariaLabel={props.text.panelTitleAriaLabel}
        variant={props.variant}
        onChange={(title) => props.onUpdate({ title })}
      />
      <PanelProperties
        task={props.task}
        statuses={props.statuses}
        labels={props.labels}
        people={props.people}
        variant={props.variant}
        text={props.text}
        onUpdate={props.onUpdate}
      />
    </div>
  );
}

export function TaskDetailPanel(props: TaskDetailPanelProps) {
  const { task, text, onDelete, onClose } = props;
  const reducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-(--ui-z-overlay) flex justify-end">
      <button
        type="button"
        aria-label={text.panelCloseLabel}
        onClick={onClose}
        className="absolute inset-0 cursor-default appearance-none border-0 bg-foreground/15 p-0"
      />
      <motion.dialog
        open
        aria-modal="true"
        aria-label={`${task.key} ${task.title}`}
        initial={reducedMotion ? false : { x: 24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 m-2 ml-auto flex h-[calc(100%-16px)] w-[min(360px,calc(100%-16px))] flex-col overflow-hidden rounded-xl border-0 bg-card p-0 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_-8px_rgba(0,0,0,0.18)]"
      >
        <PanelHeader
          taskKey={task.key}
          closeLabel={text.panelCloseLabel}
          closeBtnRef={closeBtnRef}
          onClose={onClose}
        />
        <PanelDialogBody {...props} />
        <PanelFooter
          createdText={`${text.createdPrefix} ${task.created}`}
          deleteLabel={text.deleteTaskAction}
          onDelete={onDelete}
        />
      </motion.dialog>
    </div>
  );
}
