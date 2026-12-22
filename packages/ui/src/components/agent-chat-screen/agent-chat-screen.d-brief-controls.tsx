"use client";

import { Plus, X } from "lucide-react";
import { useState, type KeyboardEvent } from "react";
import type {
  AgentBriefField,
  AgentBriefValue,
  AgentChatScreenLabels,
} from "./agent-chat-screen.types.js";
import {
  agentChatInputClass,
  agentChatSecondaryButtonClass,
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
          className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground"
        >
          <span>{tag}</span>
          <button
            type="button"
            aria-label={labels.removeTagLabel(tag)}
            onClick={() => onRemove(tag)}
            className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
};

const AgentBriefTagsEditor = ({
  inputId,
  tags,
  labels,
  onChange,
}: {
  inputId: string;
  tags: readonly string[];
  labels: AgentChatScreenLabels;
  onChange: (next: readonly string[]) => void;
}) => {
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
    <div className="flex flex-col gap-1.5">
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
        <button type="button" onClick={commitTag} className={agentChatSecondaryButtonClass}>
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
