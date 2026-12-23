"use client";

import { ClipboardList, RotateCcw } from "lucide-react";
import { useId, useState, type FormEvent } from "react";
import {
  AgentBriefFieldControl,
  BriefActivityList,
  BriefAssetsList,
} from "./agent-chat-screen.d-brief-controls.js";
import type {
  AgentBriefConfig,
  AgentBriefField,
  AgentBriefValue,
  AgentBriefValues,
  AgentChatScreenLabels,
  AgentWorkerItem,
} from "./agent-chat-screen.types.js";
import {
  agentChatHairlineCardClass,
  agentChatPrimaryButtonClass,
  agentChatSecondaryButtonClass,
} from "./agent-chat-screen.variants.js";

type BriefPanelTab = "brief" | "assets" | "activity";

const BRIEF_TABS: readonly { id: BriefPanelTab; label: string }[] = [
  { id: "brief", label: "简报" },
  { id: "assets", label: "产物" },
  { id: "activity", label: "动态" },
];

const BriefSegmentedTabs = ({
  active,
  onSelect,
}: {
  active: BriefPanelTab;
  onSelect: (tab: BriefPanelTab) => void;
}) => (
  <div
    role="tablist"
    aria-label="简报视图"
    className="grid grid-cols-3 rounded-lg bg-secondary/80 p-0.5"
  >
    {BRIEF_TABS.map((tab) => {
      const selected = active === tab.id;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={selected}
          onClick={() => onSelect(tab.id)}
          className={
            selected
              ? "box-border cursor-pointer appearance-none rounded-md border-0 bg-card py-1 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] outline-none"
              : "box-border cursor-pointer appearance-none rounded-md border-0 bg-transparent py-1 text-[11.5px] text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground"
          }
        >
          {tab.label}
        </button>
      );
    })}
  </div>
);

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
  <div className={`${agentChatHairlineCardClass} flex items-start justify-between gap-2.5 p-2.5`}>
    <div className="flex min-w-0 items-start gap-2">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
        <ClipboardList className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="m-0 truncate text-[12.5px] font-semibold text-foreground">{title}</h2>
        {subtitle && (
          <p className="m-0 mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>
    </div>
    <span
      className={
        dirty
          ? "shrink-0 rounded-full bg-warning/14 px-2 py-0.5 text-[10.5px] font-medium text-warning"
          : "shrink-0 rounded-full bg-success/12 px-2 py-0.5 text-[10.5px] font-medium text-success"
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
    <label htmlFor={inputId} className="text-[11.5px] font-medium text-muted-foreground">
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
      <p className="m-0 text-[10.5px] text-muted-foreground">{field.helperText}</p>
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
  <div className="sticky bottom-0 -mx-4 -mb-3.5 flex items-center justify-between gap-2 border-t border-border/80 bg-card/95 px-4 py-2.5 backdrop-blur-xs">
    <button
      type="button"
      disabled={!dirty}
      data-slot="agent-chat-brief-reset"
      onClick={onReset}
      className={agentChatSecondaryButtonClass}
    >
      <RotateCcw className="size-3" aria-hidden="true" />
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

interface BriefFormBodyProps {
  uid: string;
  brief: AgentBriefConfig;
  values: AgentBriefValues;
  dirty: boolean;
  errorMessage: string;
  labels: AgentChatScreenLabels;
  onFieldChange: (fieldId: string, nextValue: AgentBriefValue) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const BriefFormBody = (p: BriefFormBodyProps) => {
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    p.onSubmit();
  };
  return (
    <>
      <AgentBriefHeader
        title={p.brief.title ?? p.labels.briefDefaultTitle}
        subtitle={p.brief.subtitle}
        dirty={p.dirty}
        labels={p.labels}
      />
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
        {p.brief.fields.map((field) => (
          <AgentBriefFieldRow
            key={field.id}
            field={field}
            inputId={`${p.uid}-${field.id}`}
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
    </>
  );
};

export interface AgentBriefFormProps {
  brief?: AgentBriefConfig;
  values: AgentBriefValues;
  dirty: boolean;
  errorMessage: string;
  labels: AgentChatScreenLabels;
  artifacts?: readonly string[];
  subagents?: readonly AgentWorkerItem[];
  onFieldChange: (fieldId: string, nextValue: AgentBriefValue) => void;
  onSubmit: () => void;
  onReset: () => void;
}

export const AgentBriefForm = (p: AgentBriefFormProps) => {
  const uid = useId();
  const [activeTab, setActiveTab] = useState<BriefPanelTab>("brief");
  if (!p.brief || p.brief.fields.length === 0) return null;

  return (
    <section data-slot="agent-chat-brief" className="flex flex-col gap-3">
      <BriefSegmentedTabs active={activeTab} onSelect={setActiveTab} />
      {activeTab === "assets" && <BriefAssetsList artifacts={p.artifacts ?? []} />}
      {activeTab === "activity" && (
        <BriefActivityList subagents={p.subagents ?? []} labels={p.labels} />
      )}
      {activeTab === "brief" && (
        <BriefFormBody
          uid={uid}
          brief={p.brief}
          values={p.values}
          dirty={p.dirty}
          errorMessage={p.errorMessage}
          labels={p.labels}
          onFieldChange={p.onFieldChange}
          onSubmit={p.onSubmit}
          onReset={p.onReset}
        />
      )}
    </section>
  );
};
