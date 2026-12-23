"use client";

/**
 * AgentsDirectoryScreen 新建智能体表单的实时像素徽标预览与输入字段部件。
 */
import { useState, type FormEvent } from "react";
import { buildAgentPixelMark } from "./agents-directory-screen.a-model.js";
import { AgentPixelMark } from "./agents-directory-screen.b-mark.js";
import type {
  AgentDirectoryCreatePayload,
  AgentsDirectoryLabels,
} from "./agents-directory-screen.types.js";
import { agentsDirectoryInputClass } from "./agents-directory-screen.variants.js";

export interface CreateDraftState {
  name: string;
  role: string;
  description: string;
  model: string;
  temperature: number;
  selectedTools: readonly string[];
  nameError: string;
}

export const useCreateAgentForm = (
  defaultModel: string,
  emptyNameError: string,
  onSubmit: (payload: AgentDirectoryCreatePayload) => void,
) => {
  const [draft, setDraft] = useState<CreateDraftState>({
    name: "",
    role: "",
    description: "",
    model: defaultModel,
    temperature: 0.2,
    selectedTools: [],
    nameError: "",
  });

  const patch = (next: Partial<CreateDraftState>) => setDraft((prev) => ({ ...prev, ...next }));
  const toggleTool = (tool: string) =>
    setDraft((prev) => ({
      ...prev,
      selectedTools: prev.selectedTools.includes(tool)
        ? prev.selectedTools.filter((item) => item !== tool)
        : [...prev.selectedTools, tool],
    }));

  const handleSubmit = (ev: FormEvent) => {
    ev.preventDefault();
    if (!draft.name.trim()) {
      patch({ nameError: emptyNameError });
      return;
    }
    onSubmit({
      name: draft.name.trim(),
      role: draft.role.trim(),
      description: draft.description.trim(),
      model: draft.model,
      tools: draft.selectedTools,
      temperature: draft.temperature,
    });
  };

  return { draft, patch, toggleTool, handleSubmit };
};

export const CreatePreviewBanner = ({
  name,
  role,
  labels,
}: {
  name: string;
  role: string;
  labels: AgentsDirectoryLabels;
}) => {
  const markSpec = buildAgentPixelMark(name);
  return (
    <div
      data-slot="agents-directory-create-preview"
      className="flex items-center gap-3 rounded-xl bg-secondary/45 p-3"
    >
      <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-xl bg-card p-1.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <AgentPixelMark name={name} size={36} slot="agents-directory-create-preview-mark" />
      </span>
      <div className="min-w-0 flex-1 space-y-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[10.5px] font-medium text-muted-foreground">
            {labels.createPreviewHeading}
          </span>
          <span className="rounded-[5px] bg-card px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
            {markSpec.seedHex}
          </span>
        </div>
        <p className="m-0 truncate text-sm font-semibold text-foreground">
          {name.trim() || labels.createPreviewEmptyName}
        </p>
        <p className="m-0 truncate text-xs text-muted-foreground">
          {role.trim() || labels.createPreviewDefaultRole}
        </p>
      </div>
    </div>
  );
};

export const CreateIdentityFields = ({
  draft,
  patch,
  labels,
}: {
  draft: CreateDraftState;
  patch: (next: Partial<CreateDraftState>) => void;
  labels: AgentsDirectoryLabels;
}) => (
  <>
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createNameLabel}</span>
      <input
        type="text"
        value={draft.name}
        onChange={(ev) => patch({ name: ev.target.value, nameError: "" })}
        aria-label={labels.createNameLabel}
        placeholder={labels.createNamePlaceholder}
        className={agentsDirectoryInputClass}
      />
      {draft.nameError && (
        <span role="alert" className="text-[11px] text-destructive">
          {draft.nameError}
        </span>
      )}
    </label>
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createRoleLabel}</span>
      <input
        type="text"
        value={draft.role}
        onChange={(ev) => patch({ role: ev.target.value })}
        aria-label={labels.createRoleLabel}
        placeholder={labels.createRolePlaceholder}
        className={agentsDirectoryInputClass}
      />
    </label>
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createDescriptionLabel}</span>
      <textarea
        rows={2}
        value={draft.description}
        onChange={(ev) => patch({ description: ev.target.value })}
        aria-label={labels.createDescriptionLabel}
        placeholder={labels.createDescriptionPlaceholder}
        className="box-border w-full rounded-lg border-0 bg-card px-2.5 py-2 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus-visible:shadow-[0_0_0_1px_var(--ui-ring)]"
      />
    </label>
  </>
);

export const CreateModelRow = ({
  draft,
  patch,
  models,
  labels,
}: {
  draft: CreateDraftState;
  patch: (next: Partial<CreateDraftState>) => void;
  models: readonly string[];
  labels: AgentsDirectoryLabels;
}) => (
  <div className="grid grid-cols-2 gap-2.5">
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createModelLabel}</span>
      <select
        value={draft.model}
        onChange={(ev) => patch({ model: ev.target.value })}
        aria-label={labels.createModelLabel}
        className={agentsDirectoryInputClass}
      >
        {models.map((item) => (
          <option key={item} value={item}>
            {item}
          </option>
        ))}
      </select>
    </label>
    <label className="flex flex-col gap-1">
      <span className="text-xs font-medium text-foreground">{labels.createTemperatureLabel}</span>
      <input
        type="number"
        min={0}
        max={1}
        step={0.1}
        value={draft.temperature}
        onChange={(ev) => patch({ temperature: Number(ev.target.value) })}
        aria-label={labels.createTemperatureLabel}
        className={agentsDirectoryInputClass}
      />
    </label>
  </div>
);

export const CreateToolsPicker = ({
  tools,
  selectedTools,
  legend,
  onToggleTool,
}: {
  tools: readonly string[];
  selectedTools: readonly string[];
  legend: string;
  onToggleTool: (tool: string) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0">
    <legend className="mb-1 text-xs font-medium text-foreground">{legend}</legend>
    {tools.map((tool) => {
      const active = selectedTools.includes(tool);
      return (
        <button
          key={tool}
          type="button"
          aria-pressed={active}
          onClick={() => onToggleTool(tool)}
          className={
            active
              ? "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center rounded-lg border-0 bg-primary px-2.5 text-[11px] font-medium text-primary-foreground outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
              : "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2.5 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
          }
        >
          <span className="font-mono text-[11px]">{tool}</span>
        </button>
      );
    })}
  </fieldset>
);
