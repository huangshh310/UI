"use client";

import { FileText, Plus, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import { clampAgentProgress } from "./agent-chat-screen.a-model.js";
import type {
  AgentBriefField,
  AgentBriefValue,
  AgentChatScreenLabels,
  AgentWorkerItem,
} from "./agent-chat-screen.types.js";
import {
  agentChatHairlineCardClass,
  agentChatInputClass,
  agentChatSecondaryButtonClass,
  agentChatStatusDotVariants,
} from "./agent-chat-screen.variants.js";

const AgentBriefTagList = ({
  tags,
  labels,
  onRemove,
}: {
  tags: readonly string[];
  labels: AgentChatScreenLabels;
  onRemove: (tag: string) => void;
}) => {
  if (tags.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-lg bg-card px-2 py-0.5 text-[11.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <span>{tag}</span>
          <button
            type="button"
            aria-label={labels.removeTagLabel(tag)}
            onClick={() => onRemove(tag)}
            className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
};

interface AgentBriefTagsEditorProps {
  inputId: string;
  tags: readonly string[];
  labels: AgentChatScreenLabels;
  onChange: (next: readonly string[]) => void;
}

const AgentBriefTagsEditor = ({ inputId, tags, labels, onChange }: AgentBriefTagsEditorProps) => {
  const [tagDraft, setTagDraft] = useState("");
  const commitTag = () => {
    const trimmed = tagDraft.trim();
    if (trimmed && !tags.includes(trimmed)) onChange([...tags, trimmed]);
    setTagDraft("");
  };
  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitTag();
    }
  };
  return (
    <div className="flex flex-col gap-2">
      <AgentBriefTagList
        tags={tags}
        labels={labels}
        onRemove={(tag) => onChange(tags.filter((item) => item !== tag))}
      />
      <div className="flex items-center gap-1.5">
        <input
          id={inputId}
          type="text"
          value={tagDraft}
          onChange={(event) => setTagDraft(event.target.value)}
          onKeyDown={handleKey}
          placeholder={labels.addTagPlaceholder}
          className={agentChatInputClass}
        />
        <button
          type="button"
          onClick={commitTag}
          className={`${agentChatSecondaryButtonClass} shrink-0`}
        >
          <Plus className="size-3" aria-hidden="true" />
          <span>{labels.addTagAction}</span>
        </button>
      </div>
    </div>
  );
};

const AgentBriefScalarControl = ({
  field,
  inputId,
  value,
  onChange,
}: {
  field: AgentBriefField;
  inputId: string;
  value: string;
  onChange: (next: string) => void;
}) => {
  if (field.type === "textarea") {
    return (
      <textarea
        id={inputId}
        rows={3}
        value={value}
        placeholder={field.placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${agentChatInputClass} resize-y leading-relaxed`}
      />
    );
  }
  if (field.type === "select") {
    return (
      <select
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={agentChatInputClass}
      >
        {(field.options ?? []).map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }
  return (
    <input
      id={inputId}
      type="text"
      value={value}
      placeholder={field.placeholder}
      onChange={(event) => onChange(event.target.value)}
      className={agentChatInputClass}
    />
  );
};

export const AgentBriefFieldControl = ({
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
}) => {
  if (field.type === "tags") {
    return (
      <AgentBriefTagsEditor
        inputId={inputId}
        tags={Array.isArray(value) ? value : []}
        labels={labels}
        onChange={onChange}
      />
    );
  }
  return (
    <AgentBriefScalarControl
      field={field}
      inputId={inputId}
      value={typeof value === "string" ? value : ""}
      onChange={onChange}
    />
  );
};

export const BriefAssetsList = ({ artifacts }: { artifacts: readonly string[] }) => (
  <div className="flex flex-col gap-1.5">
    {artifacts.length === 0 ? (
      <p className="m-0 py-6 text-center text-xs text-muted-foreground">暂无关联产物文件</p>
    ) : (
      artifacts.map((file) => (
        <div
          key={file}
          className={`${agentChatHairlineCardClass} flex items-center gap-2 px-2.5 py-2 text-[12px]`}
        >
          <FileText className="size-3.5 shrink-0 text-signal" aria-hidden="true" />
          <span className="truncate font-mono text-[11.5px] text-foreground">{file}</span>
        </div>
      ))
    )}
  </div>
);

export const BriefActivityList = ({
  subagents,
  labels,
}: {
  subagents: readonly AgentWorkerItem[];
  labels: AgentChatScreenLabels;
}) => (
  <div className="flex flex-col gap-2">
    {subagents.map((agent) => {
      const pct = clampAgentProgress(agent.progress);
      return (
        <div key={agent.id} className={`${agentChatHairlineCardClass} flex flex-col gap-1.5 p-2.5`}>
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-foreground">
              <span
                aria-hidden="true"
                className={agentChatStatusDotVariants({ status: agent.status })}
              />
              <span className="truncate">{agent.name}</span>
            </span>
            <span className="shrink-0 text-[11px] text-muted-foreground">
              {labels.statusLabels[agent.status]}
            </span>
          </div>
          <p className="m-0 text-[11.5px] leading-snug text-muted-foreground">
            {agent.currentStep}
          </p>
          <div className="h-[3px] overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-signal" style={{ width: `${pct}%` }} />
          </div>
        </div>
      );
    })}
  </div>
);
