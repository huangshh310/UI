"use client";

import { useId, useState } from "react";
import { isSafeSettingsModelsUrl } from "./settings-models-screen.a-model.js";
import type {
  SettingsModelsAddEndpointPayload,
  SettingsModelsScreenLabels,
} from "./settings-models-screen.types.js";
import {
  settingsModelsInputClass,
  settingsModelsPrimaryBtnClass,
  settingsModelsSecondaryBtnClass,
} from "./settings-models-screen.variants.js";

const EndpointTextField = ({
  label,
  value,
  placeholder,
  type = "text",
  mono = false,
  onChange,
}: {
  label: string;
  value: string;
  placeholder: string;
  type?: "text" | "url";
  mono?: boolean;
  onChange: (value: string) => void;
}) => {
  const fieldId = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={fieldId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <input
        id={fieldId}
        type={type}
        value={value}
        placeholder={placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={mono ? `${settingsModelsInputClass} font-mono` : settingsModelsInputClass}
      />
    </div>
  );
};

interface EndpointFormDraft {
  name: string;
  baseUrl: string;
  modelId: string;
  regionLabel: string;
}

const EMPTY_ENDPOINT_DRAFT: EndpointFormDraft = {
  name: "",
  baseUrl: "",
  modelId: "",
  regionLabel: "",
};

const ModelsEndpointFormFields = ({
  draft,
  labels,
  onPatch,
}: {
  draft: EndpointFormDraft;
  labels: SettingsModelsScreenLabels;
  onPatch: (patch: Partial<EndpointFormDraft>) => void;
}) => (
  <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-2">
    <EndpointTextField
      label={labels.endpointNameLabel}
      value={draft.name}
      placeholder={labels.endpointNamePlaceholder}
      onChange={(name) => onPatch({ name })}
    />
    <EndpointTextField
      label={labels.endpointModelIdLabel}
      value={draft.modelId}
      placeholder={labels.endpointModelIdPlaceholder}
      onChange={(modelId) => onPatch({ modelId })}
    />
    <EndpointTextField
      label={labels.endpointBaseUrlLabel}
      value={draft.baseUrl}
      placeholder={labels.endpointBaseUrlPlaceholder}
      type="url"
      mono
      onChange={(baseUrl) => onPatch({ baseUrl })}
    />
    <EndpointTextField
      label={labels.endpointRegionLabel}
      value={draft.regionLabel}
      placeholder={labels.endpointRegionPlaceholder}
      onChange={(regionLabel) => onPatch({ regionLabel })}
    />
  </div>
);

export interface ModelsEndpointFormProps {
  labels: SettingsModelsScreenLabels;
  onCancel: () => void;
  onSubmit: (payload: SettingsModelsAddEndpointPayload) => void;
}

const ModelsEndpointFormFooter = ({
  disabled,
  labels,
  onCancel,
  onSubmit,
}: {
  disabled: boolean;
  labels: SettingsModelsScreenLabels;
  onCancel: () => void;
  onSubmit: () => void;
}) => (
  <div className="flex items-center justify-end gap-2">
    <button
      type="button"
      onClick={onCancel}
      className={`${settingsModelsSecondaryBtnClass} h-8 px-3`}
    >
      {labels.cancelAction}
    </button>
    <button
      type="button"
      disabled={disabled}
      data-slot="settings-models-endpoint-submit"
      onClick={onSubmit}
      className={settingsModelsPrimaryBtnClass}
    >
      {labels.endpointSubmitAction}
    </button>
  </div>
);

export const ModelsEndpointForm = ({ labels, onCancel, onSubmit }: ModelsEndpointFormProps) => {
  const [draft, setDraft] = useState<EndpointFormDraft>(EMPTY_ENDPOINT_DRAFT);
  const [error, setError] = useState("");
  const canSubmit = Boolean(draft.name.trim() && draft.baseUrl.trim() && draft.modelId.trim());

  const patchDraft = (patch: Partial<EndpointFormDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
    if (patch.baseUrl !== undefined && error) setError("");
  };

  const handleSubmit = () => {
    if (!canSubmit) return;
    if (!isSafeSettingsModelsUrl(draft.baseUrl)) {
      setError(labels.endpointInvalidUrlError);
      return;
    }
    onSubmit({
      name: draft.name.trim(),
      baseUrl: draft.baseUrl.trim(),
      modelId: draft.modelId.trim(),
      regionLabel: draft.regionLabel.trim() || undefined,
    });
    setDraft(EMPTY_ENDPOINT_DRAFT);
    setError("");
  };

  return (
    <fieldset
      data-slot="settings-models-endpoint-form"
      className="m-0 flex flex-col gap-3 border-0 border-b border-border/50 bg-secondary/45 px-4 py-3.5"
    >
      <ModelsEndpointFormFields draft={draft} labels={labels} onPatch={patchDraft} />
      {error && (
        <p role="alert" className="m-0 text-[11px] text-destructive">
          {error}
        </p>
      )}
      <ModelsEndpointFormFooter
        disabled={!canSubmit}
        labels={labels}
        onCancel={onCancel}
        onSubmit={handleSubmit}
      />
    </fieldset>
  );
};
