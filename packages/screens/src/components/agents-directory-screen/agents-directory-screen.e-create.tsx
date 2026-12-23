"use client";

/**
 * AgentsDirectoryScreen 新建智能体面板容器（dialog）。
 */
import { X } from "lucide-react";
import { useId } from "react";
import {
  CreateIdentityFields,
  CreateModelRow,
  CreatePreviewBanner,
  CreateToolsPicker,
  useCreateAgentForm,
} from "./agents-directory-screen.d-fields.js";
import type {
  AgentDirectoryCreatePayload,
  AgentsDirectoryLabels,
} from "./agents-directory-screen.types.js";
import {
  agentsDirectoryIconButtonClass,
  agentsDirectoryPrimaryButtonClass,
  agentsDirectorySecondaryButtonClass,
} from "./agents-directory-screen.variants.js";

const DEFAULT_MODEL_OPTIONS: readonly string[] = [
  "Atlas-Reasoning-3",
  "Pulse-Fast-2",
  "Nova-Coder-4",
];

const DEFAULT_TOOL_OPTIONS: readonly string[] = [
  "kb.search",
  "ticket.read",
  "metrics.query",
  "notify.send",
];

const CreateAgentForm = ({
  models,
  tools,
  labels,
  onClose,
  onSubmit,
}: {
  models: readonly string[];
  tools: readonly string[];
  labels: AgentsDirectoryLabels;
  onClose: () => void;
  onSubmit: (payload: AgentDirectoryCreatePayload) => void;
}) => {
  const { draft, patch, toggleTool, handleSubmit } = useCreateAgentForm(
    models[0] ?? "Atlas-Reasoning-3",
    labels.createNameError,
    onSubmit,
  );
  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-3">
      <CreatePreviewBanner name={draft.name} role={draft.role} labels={labels} />
      <CreateIdentityFields draft={draft} patch={patch} labels={labels} />
      <CreateModelRow draft={draft} patch={patch} models={models} labels={labels} />
      <CreateToolsPicker
        tools={tools}
        selectedTools={draft.selectedTools}
        legend={labels.createToolsLegend}
        onToggleTool={toggleTool}
      />
      <div className="flex items-center justify-end gap-2 pt-1">
        <button type="button" onClick={onClose} className={agentsDirectorySecondaryButtonClass}>
          {labels.cancelAction}
        </button>
        <button type="submit" className={agentsDirectoryPrimaryButtonClass}>
          {labels.submitCreateAction}
        </button>
      </div>
    </form>
  );
};

export interface DirectoryCreateDialogProps {
  open: boolean;
  models?: readonly string[];
  tools?: readonly string[];
  labels: AgentsDirectoryLabels;
  onClose: () => void;
  onSubmit: (payload: AgentDirectoryCreatePayload) => void;
}

export const DirectoryCreateDialog = ({
  open,
  models,
  tools,
  labels,
  onClose,
  onSubmit,
}: DirectoryCreateDialogProps) => {
  const titleId = useId();
  if (!open) return null;

  return (
    <div className="absolute inset-0 z-(--ui-z-modal) flex items-center justify-center bg-foreground/20 p-4 backdrop-blur-[1px]">
      <dialog
        open
        aria-labelledby={titleId}
        data-slot="agents-directory-create-dialog"
        className="static m-0 box-border flex max-h-full w-full max-w-md flex-col gap-3 overflow-y-auto rounded-2xl border-0 bg-card p-5 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_rgba(0,0,0,0.08)]"
      >
        <div className="flex items-start justify-between gap-2">
          <div className="space-y-0.5">
            <h2 id={titleId} className="m-0 text-sm font-semibold text-foreground">
              {labels.createDialogTitle}
            </h2>
            <p className="m-0 text-xs text-muted-foreground">{labels.createDialogDescription}</p>
          </div>
          <button
            type="button"
            aria-label={labels.cancelAction}
            onClick={onClose}
            className={agentsDirectoryIconButtonClass}
          >
            <X className="size-3.5" aria-hidden="true" />
          </button>
        </div>
        <CreateAgentForm
          models={models && models.length > 0 ? models : DEFAULT_MODEL_OPTIONS}
          tools={tools && tools.length > 0 ? tools : DEFAULT_TOOL_OPTIONS}
          labels={labels}
          onClose={onClose}
          onSubmit={onSubmit}
        />
      </dialog>
    </div>
  );
};
