"use client";

import { useId, useState, type FormEvent } from "react";
import { AGENT_SCHEDULE_CADENCE_PRESETS } from "./agent-schedules-screen.a-model.js";
import type {
  AgentScheduleDraft,
  AgentSchedulesScreenLabels,
} from "./agent-schedules-screen.types.js";
import {
  agentSchedulesDialogBackdropClass,
  agentSchedulesDialogClass,
  agentSchedulesInputClass,
  agentSchedulesPrimaryBtnClass,
  agentSchedulesSecondaryBtnClass,
} from "./agent-schedules-screen.variants.js";

export interface AgentSchedulesCreateDialogProps {
  open: boolean;
  labels: AgentSchedulesScreenLabels;
  onClose: () => void;
  onSubmit: (draft: AgentScheduleDraft) => void;
}

const AgentScheduleCadenceRow = ({
  cadenceLabel,
  agentName,
  labels,
  onCadenceChange,
  onAgentChange,
}: {
  cadenceLabel: string;
  agentName: string;
  labels: AgentSchedulesScreenLabels;
  onCadenceChange: (val: string) => void;
  onAgentChange: (val: string) => void;
}) => {
  const cadenceId = useId();
  const agentId = useId();
  return (
    <div className="grid grid-cols-1 gap-3 @[420px]:grid-cols-2">
      <div className="flex flex-col gap-1">
        <label htmlFor={cadenceId} className="text-xs font-medium text-foreground">
          {labels.dialogCadenceLabel}
        </label>
        <select
          id={cadenceId}
          value={cadenceLabel}
          onChange={(event) => onCadenceChange(event.target.value)}
          className={agentSchedulesInputClass}
        >
          {AGENT_SCHEDULE_CADENCE_PRESETS.map((preset) => (
            <option key={preset} value={preset}>
              {preset}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-col gap-1">
        <label htmlFor={agentId} className="text-xs font-medium text-foreground">
          {labels.dialogAgentLabel}
        </label>
        <input
          id={agentId}
          type="text"
          value={agentName}
          onChange={(event) => onAgentChange(event.target.value)}
          placeholder={labels.dialogAgentPlaceholder}
          className={agentSchedulesInputClass}
        />
      </div>
    </div>
  );
};

interface AgentScheduleFormFieldsProps {
  name: string;
  cadenceLabel: string;
  agentName: string;
  description: string;
  labels: AgentSchedulesScreenLabels;
  onNameChange: (val: string) => void;
  onCadenceChange: (val: string) => void;
  onAgentChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
}

const AgentScheduleFormFields = (props: AgentScheduleFormFieldsProps) => {
  const nameId = useId();
  const descId = useId();
  return (
    <>
      <div className="flex flex-col gap-1">
        <label htmlFor={nameId} className="text-xs font-medium text-foreground">
          {props.labels.dialogNameLabel}
        </label>
        <input
          id={nameId}
          type="text"
          required
          value={props.name}
          onChange={(event) => props.onNameChange(event.target.value)}
          placeholder={props.labels.dialogNamePlaceholder}
          className={agentSchedulesInputClass}
        />
      </div>
      <AgentScheduleCadenceRow
        cadenceLabel={props.cadenceLabel}
        agentName={props.agentName}
        labels={props.labels}
        onCadenceChange={props.onCadenceChange}
        onAgentChange={props.onAgentChange}
      />
      <div className="flex flex-col gap-1">
        <label htmlFor={descId} className="text-xs font-medium text-foreground">
          {props.labels.dialogDescriptionLabel}
        </label>
        <textarea
          id={descId}
          rows={2}
          value={props.description}
          onChange={(event) => props.onDescriptionChange(event.target.value)}
          placeholder={props.labels.dialogDescriptionPlaceholder}
          className="box-border w-full resize-y rounded-lg border border-border shadow-xs bg-background p-2.5 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
      </div>
    </>
  );
};

const AgentScheduleDialogActions = ({
  submitDisabled,
  labels,
  onClose,
}: {
  submitDisabled: boolean;
  labels: AgentSchedulesScreenLabels;
  onClose: () => void;
}) => (
  <div className="flex items-center justify-end gap-2 pt-1">
    <button type="button" onClick={onClose} className={agentSchedulesSecondaryBtnClass}>
      {labels.dialogCancel}
    </button>
    <button type="submit" disabled={submitDisabled} className={agentSchedulesPrimaryBtnClass}>
      {labels.dialogSubmit}
    </button>
  </div>
);

const useScheduleDialogForm = (
  labels: AgentSchedulesScreenLabels,
  onSubmit: (draft: AgentScheduleDraft) => void,
  onClose: () => void,
) => {
  const [name, setName] = useState("");
  const [cadenceLabel, setCadenceLabel] = useState(AGENT_SCHEDULE_CADENCE_PRESETS[0] ?? "每小时");
  const [agentName, setAgentName] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedName = name.trim();
    if (!trimmedName) return;
    onSubmit({
      name: trimmedName,
      cadenceLabel,
      agentName: agentName.trim() || labels.dialogDefaultAgent,
      description: description.trim() || undefined,
    });
    setName("");
    setAgentName("");
    setDescription("");
    onClose();
  };

  return {
    name,
    setName,
    cadenceLabel,
    setCadenceLabel,
    agentName,
    setAgentName,
    description,
    setDescription,
    handleSubmit,
  };
};

export const AgentSchedulesCreateDialog = ({
  open,
  labels,
  onClose,
  onSubmit,
}: AgentSchedulesCreateDialogProps) => {
  const titleId = useId();
  const form = useScheduleDialogForm(labels, onSubmit, onClose);
  if (!open) return null;

  return (
    <div className={agentSchedulesDialogBackdropClass}>
      <dialog open aria-labelledby={titleId} className={agentSchedulesDialogClass}>
        <div className="flex flex-col gap-1">
          <h2 id={titleId} className="m-0 text-base font-semibold text-foreground">
            {labels.dialogTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.dialogSubtitle}</p>
        </div>
        <form onSubmit={form.handleSubmit} className="flex flex-col gap-3">
          <AgentScheduleFormFields
            name={form.name}
            cadenceLabel={form.cadenceLabel}
            agentName={form.agentName}
            description={form.description}
            labels={labels}
            onNameChange={form.setName}
            onCadenceChange={form.setCadenceLabel}
            onAgentChange={form.setAgentName}
            onDescriptionChange={form.setDescription}
          />
          <AgentScheduleDialogActions
            submitDisabled={form.name.trim().length === 0}
            labels={labels}
            onClose={onClose}
          />
        </form>
      </dialog>
    </div>
  );
};
