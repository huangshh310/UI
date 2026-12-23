"use client";

import { useId, useState, type FormEvent } from "react";
import {
  AGENT_MEMORY_KINDS,
  AGENT_MEMORY_SCOPES,
  getAgentMemoryKindLabel,
  getAgentMemoryScopeLabel,
} from "./agent-memory-screen.a-model.js";
import type {
  AgentMemoryDraft,
  AgentMemoryKind,
  AgentMemoryScope,
  AgentMemoryScreenLabels,
} from "./agent-memory-screen.types.js";
import {
  agentMemoryDialogBackdropClass,
  agentMemoryDialogClass,
  agentMemoryInputClass,
  agentMemoryPrimaryBtnClass,
  agentMemorySecondaryBtnClass,
} from "./agent-memory-screen.variants.js";

const AgentMemorySelectField = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly { value: string; label: string }[];
  onChange: (val: string) => void;
}) => {
  const selectId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={selectId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <select
        id={selectId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={agentMemoryInputClass}
      >
        {options.map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    </div>
  );
};

const AgentMemoryDialogTextFields = ({
  content,
  source,
  labels,
  onContentChange,
  onSourceChange,
}: {
  content: string;
  source: string;
  labels: AgentMemoryScreenLabels;
  onContentChange: (val: string) => void;
  onSourceChange: (val: string) => void;
}) => {
  const contentId = useId();
  const sourceId = useId();
  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor={contentId} className="text-xs font-medium text-foreground">
          {labels.dialogContentLabel}
        </label>
        <textarea
          id={contentId}
          rows={3}
          required
          value={content}
          onChange={(event) => onContentChange(event.target.value)}
          placeholder={labels.dialogContentPlaceholder}
          className="box-border w-full resize-y rounded-lg border-0 bg-card p-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={sourceId} className="text-xs font-medium text-foreground">
          {labels.dialogSourceLabel}
        </label>
        <input
          id={sourceId}
          type="text"
          value={source}
          onChange={(event) => onSourceChange(event.target.value)}
          placeholder={labels.dialogSourcePlaceholder}
          className={agentMemoryInputClass}
        />
      </div>
    </>
  );
};

const AgentMemoryScopeKindGrid = ({
  scope,
  kind,
  labels,
  onScopeChange,
  onKindChange,
}: {
  scope: AgentMemoryScope;
  kind: AgentMemoryKind;
  labels: AgentMemoryScreenLabels;
  onScopeChange: (val: AgentMemoryScope) => void;
  onKindChange: (val: AgentMemoryKind) => void;
}) => (
  <div className="grid grid-cols-1 gap-3 @[420px]:grid-cols-2">
    <AgentMemorySelectField
      label={labels.dialogScopeLabel}
      value={scope}
      options={AGENT_MEMORY_SCOPES.map((item) => ({
        value: item,
        label: getAgentMemoryScopeLabel(item, labels),
      }))}
      onChange={(val) => onScopeChange(val as AgentMemoryScope)}
    />
    <AgentMemorySelectField
      label={labels.dialogKindLabel}
      value={kind}
      options={AGENT_MEMORY_KINDS.map((item) => ({
        value: item,
        label: getAgentMemoryKindLabel(item, labels),
      }))}
      onChange={(val) => onKindChange(val as AgentMemoryKind)}
    />
  </div>
);

interface AgentMemoryAddDialogFormProps {
  labels: AgentMemoryScreenLabels;
  onClose: () => void;
  onSubmit: (draft: AgentMemoryDraft) => void;
}

const AgentMemoryAddDialogForm = ({ labels, onClose, onSubmit }: AgentMemoryAddDialogFormProps) => {
  const [scope, setScope] = useState<AgentMemoryScope>("workspace");
  const [kind, setKind] = useState<AgentMemoryKind>("rule");
  const [content, setContent] = useState("");
  const [source, setSource] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = content.trim();
    if (!trimmed) return;
    onSubmit({
      content: trimmed,
      scope,
      kind,
      source: source.trim() || labels.dialogDefaultSource,
    });
    onClose();
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <AgentMemoryScopeKindGrid
        scope={scope}
        kind={kind}
        labels={labels}
        onScopeChange={setScope}
        onKindChange={setKind}
      />
      <AgentMemoryDialogTextFields
        content={content}
        source={source}
        labels={labels}
        onContentChange={setContent}
        onSourceChange={setSource}
      />
      <div className="flex items-center justify-end gap-1.5 border-t border-border/60 pt-3">
        <button type="button" onClick={onClose} className={agentMemorySecondaryBtnClass}>
          {labels.dialogCancel}
        </button>
        <button
          type="submit"
          disabled={content.trim().length === 0}
          className={agentMemoryPrimaryBtnClass}
        >
          {labels.dialogSubmit}
        </button>
      </div>
    </form>
  );
};

export interface AgentMemoryAddDialogProps {
  open: boolean;
  labels: AgentMemoryScreenLabels;
  onClose: () => void;
  onSubmit: (draft: AgentMemoryDraft) => void;
}

export const AgentMemoryAddDialog = ({
  open,
  labels,
  onClose,
  onSubmit,
}: AgentMemoryAddDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className={agentMemoryDialogBackdropClass}>
      <dialog open aria-labelledby={titleId} className={agentMemoryDialogClass}>
        <div className="flex flex-col gap-1 border-b border-border/60 pb-3">
          <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
            {labels.dialogTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.dialogSubtitle}</p>
        </div>
        <AgentMemoryAddDialogForm labels={labels} onClose={onClose} onSubmit={onSubmit} />
      </dialog>
    </div>
  );
};
