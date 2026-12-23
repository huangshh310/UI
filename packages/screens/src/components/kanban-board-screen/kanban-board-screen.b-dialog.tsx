"use client";

/**
 * KanbanBoardScreen 新建任务对话框与表单。
 */
import { X } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import { getKanbanPriorityLabel, KANBAN_PRIORITY_ORDER } from "./kanban-board-screen.a-model.js";
import type {
  KanbanBoardLabels,
  KanbanBoardPriority,
  KanbanColumn,
  KanbanCreateIssueInput,
} from "./kanban-board-screen.types.js";
import {
  kanbanIconButtonClass,
  kanbanInputClass,
  kanbanPrimaryButtonClass,
  kanbanSecondaryButtonClass,
  kanbanSelectClass,
} from "./kanban-board-screen.variants.js";

export interface KanbanCreateDialogProps {
  open: boolean;
  columns: readonly KanbanColumn[];
  defaultColumnId: string;
  labels: KanbanBoardLabels;
  onClose: () => void;
  onSubmit: (input: KanbanCreateIssueInput) => void;
}

interface KanbanCreateDraft {
  title: string;
  columnId: string;
  priority: KanbanBoardPriority;
  assignee: string;
  dueDate: string;
}

const KanbanCreateMetaFields = ({
  uid,
  draft,
  columns,
  labels,
  onPatch,
}: {
  uid: string;
  draft: KanbanCreateDraft;
  columns: readonly KanbanColumn[];
  labels: KanbanBoardLabels;
  onPatch: (patch: Partial<KanbanCreateDraft>) => void;
}) => (
  <div className="grid grid-cols-1 gap-3 @[480px]:grid-cols-2">
    <label htmlFor={`${uid}-col`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldColumn}</span>
      <select
        id={`${uid}-col`}
        value={draft.columnId}
        onChange={(event) => onPatch({ columnId: event.target.value })}
        className={kanbanSelectClass}
      >
        {columns.map((column) => (
          <option key={column.id} value={column.id}>
            {column.title}
          </option>
        ))}
      </select>
    </label>
    <label htmlFor={`${uid}-priority`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldPriority}</span>
      <select
        id={`${uid}-priority`}
        value={draft.priority}
        onChange={(event) => onPatch({ priority: event.target.value as KanbanBoardPriority })}
        className={kanbanSelectClass}
      >
        {KANBAN_PRIORITY_ORDER.map((level) => (
          <option key={level} value={level}>
            {getKanbanPriorityLabel(level, labels)}
          </option>
        ))}
      </select>
    </label>
  </div>
);

const KanbanCreateDetailFields = ({
  uid,
  draft,
  labels,
  onPatch,
}: {
  uid: string;
  draft: KanbanCreateDraft;
  labels: KanbanBoardLabels;
  onPatch: (patch: Partial<KanbanCreateDraft>) => void;
}) => (
  <div className="grid grid-cols-1 gap-3 @[480px]:grid-cols-2">
    <label htmlFor={`${uid}-assignee`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldAssignee}</span>
      <input
        id={`${uid}-assignee`}
        type="text"
        value={draft.assignee}
        onChange={(event) => onPatch({ assignee: event.target.value })}
        className={kanbanInputClass}
      />
    </label>
    <label htmlFor={`${uid}-due`} className="flex flex-col gap-1 text-xs text-foreground">
      <span>{labels.fieldDueDate}</span>
      <input
        id={`${uid}-due`}
        type="text"
        placeholder="YYYY-MM-DD"
        value={draft.dueDate}
        onChange={(event) => onPatch({ dueDate: event.target.value })}
        className={kanbanInputClass}
      />
    </label>
  </div>
);

const buildKanbanIssueInput = (
  draft: KanbanCreateDraft,
  columns: readonly KanbanColumn[],
): KanbanCreateIssueInput | null => {
  const title = draft.title.trim();
  if (!title) return null;
  return {
    title,
    columnId: draft.columnId || columns[0]?.id || "",
    priority: draft.priority,
    assignee: draft.assignee.trim() || undefined,
    dueDate: draft.dueDate.trim() || undefined,
  };
};

const KanbanCreateFormFooter = ({
  labels,
  onClose,
}: {
  labels: KanbanBoardLabels;
  onClose: () => void;
}) => (
  <div className="flex items-center justify-end gap-2 border-t border-border/60 pt-3">
    <button type="button" onClick={onClose} className={kanbanSecondaryButtonClass}>
      {labels.cancelAction}
    </button>
    <button type="submit" className={kanbanPrimaryButtonClass}>
      {labels.confirmCreate}
    </button>
  </div>
);

const KanbanCreateIssueForm = (props: Omit<KanbanCreateDialogProps, "open">) => {
  const uid = useId();
  const [draft, setDraft] = useState<KanbanCreateDraft>({
    title: "",
    columnId: props.defaultColumnId || props.columns[0]?.id || "",
    priority: "medium",
    assignee: "",
    dueDate: "",
  });
  const patchDraft = (patch: Partial<KanbanCreateDraft>) =>
    setDraft((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const input = buildKanbanIssueInput(draft, props.columns);
    if (input) props.onSubmit(input);
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <label htmlFor={`${uid}-title`} className="flex flex-col gap-1 text-xs text-foreground">
        <span>{props.labels.fieldTitle}</span>
        <input
          id={`${uid}-title`}
          type="text"
          required
          value={draft.title}
          onChange={(event) => patchDraft({ title: event.target.value })}
          className={kanbanInputClass}
        />
      </label>
      <KanbanCreateMetaFields
        uid={uid}
        draft={draft}
        columns={props.columns}
        labels={props.labels}
        onPatch={patchDraft}
      />
      <KanbanCreateDetailFields
        uid={uid}
        draft={draft}
        labels={props.labels}
        onPatch={patchDraft}
      />
      <KanbanCreateFormFooter labels={props.labels} onClose={props.onClose} />
    </form>
  );
};

export const KanbanCreateDialog = ({
  open,
  columns,
  defaultColumnId,
  labels,
  onClose,
  onSubmit,
}: KanbanCreateDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="kanban-create-dialog"
        className="static m-0 box-border w-full max-w-md rounded-2xl border border-border/60 bg-card p-4 text-foreground shadow-lg"
      >
        <div className="mb-3 flex items-center justify-between gap-2">
          <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
            {labels.createDialogTitle}
          </h2>
          <button
            type="button"
            aria-label={labels.cancelAction}
            onClick={onClose}
            className={kanbanIconButtonClass}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <KanbanCreateIssueForm
          columns={columns}
          defaultColumnId={defaultColumnId}
          labels={labels}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </dialog>
    </div>
  );
};
