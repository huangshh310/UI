"use client";

import { ClipboardList, RotateCcw } from "lucide-react";
import { useId, type FormEvent } from "react";
import { AgentBriefFieldControl } from "./agent-chat-screen.d-brief-controls.js";
import type {
  AgentBriefConfig,
  AgentBriefField,
  AgentBriefValue,
  AgentBriefValues,
  AgentChatScreenLabels,
} from "./agent-chat-screen.types.js";
import {
  agentChatPrimaryButtonClass,
  agentChatSecondaryButtonClass,
} from "./agent-chat-screen.variants.js";

const AgentBriefHeader = ({
  title,
  subtitle,
  dirty,
  labels,
}: {
  title: string;
  subtitle?: string;
  dirty: boolean;
  labels: AgentChatScreenLabels;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <ClipboardList className="size-4 text-info" aria-hidden="true" />
        <h2 className="m-0 text-xs font-semibold text-foreground">{title}</h2>
      </div>
      {subtitle && <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">{subtitle}</p>}
    </div>
    <span
      className={
        dirty
          ? "rounded-full bg-warning/14 px-2 py-0.5 text-[11px] font-medium text-warning"
          : "rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success"
      }
    >
      {dirty ? labels.briefDirtyBadge : labels.briefSyncedBadge}
    </span>
  </div>
);

const AgentBriefFieldRow = ({
  field,
  inputId,
  value,
  labels,
  onChange,
}: {
  field: AgentBriefField;
  inputId: string;
  value: AgentBriefValue;
  labels: AgentChatScreenLabels;
  onChange: (next: AgentBriefValue) => void;
}) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={inputId} className="text-xs font-medium text-foreground">
      {field.label}
      {field.required && (
        <span className="ml-0.5 text-destructive" aria-hidden="true">
          *
        </span>
      )}
    </label>
    <AgentBriefFieldControl
      field={field}
      inputId={inputId}
      value={value}
      labels={labels}
      onChange={onChange}
    />
    {field.helperText && (
      <p className="m-0 text-[11px] text-muted-foreground">{field.helperText}</p>
    )}
  </div>
);

const AgentBriefActions = ({
  dirty,
  resetLabel,
  submitLabel,
  onReset,
}: {
  dirty: boolean;
  resetLabel: string;
  submitLabel: string;
  onReset: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
    <button
      type="button"
      disabled={!dirty}
      data-slot="agent-chat-brief-reset"
      onClick={onReset}
      className={agentChatSecondaryButtonClass}
    >
      <RotateCcw className="size-3.5" aria-hidden="true" />
      <span>{resetLabel}</span>
    </button>
    <button
      type="submit"
      data-slot="agent-chat-brief-submit"
      className={agentChatPrimaryButtonClass}
    >
      {submitLabel}
    </button>
  </div>
);

export interface AgentBriefFormProps {
  brief?: AgentBriefConfig;
  values: AgentBriefValues;
  dirty: boolean;
  errorMessage: string;
  labels: AgentChatScreenLabels;
  onFieldChange: (fieldId: string, nextValue: AgentBriefValue) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export const AgentBriefForm = (p: AgentBriefFormProps) => {
  const uid = useId();
  if (!p.brief || p.brief.fields.length === 0) return null;
  const title = p.brief.title ?? p.labels.briefDefaultTitle;
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    p.onSubmit();
  };

  return (
    <section data-slot="agent-chat-brief" className="flex flex-col gap-3 p-4">
      <AgentBriefHeader
        title={title}
        subtitle={p.brief.subtitle}
        dirty={p.dirty}
        labels={p.labels}
      />
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
        {p.brief.fields.map((field) => (
          <AgentBriefFieldRow
            key={field.id}
            field={field}
            inputId={`${uid}-${field.id}`}
            value={Object.hasOwn(p.values, field.id) ? p.values[field.id]! : field.value}
            labels={p.labels}
            onChange={(next) => p.onFieldChange(field.id, next)}
          />
        ))}
        {p.errorMessage && (
          <p
            role="alert"
            className="m-0 rounded-lg bg-destructive/12 px-2.5 py-1.5 text-xs text-destructive"
          >
            {p.errorMessage}
          </p>
        )}
        <AgentBriefActions
          dirty={p.dirty}
          resetLabel={p.labels.briefResetAction}
          submitLabel={p.labels.briefSubmitAction}
          onReset={p.onReset}
        />
      </form>
    </section>
  );
};
