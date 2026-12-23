"use client";

import { Plus, ShieldOff } from "lucide-react";
import { useId, useState } from "react";
import type {
  SettingsModelsAddApiKeyPayload,
  SettingsModelsApiKeyItem,
  SettingsModelsScreenLabels,
} from "./settings-models-screen.types.js";
import {
  settingsModelsBadgeVariants,
  settingsModelsCardClass,
  settingsModelsDangerGhostBtnClass,
  settingsModelsInputClass,
  settingsModelsPrimaryBtnClass,
  settingsModelsSecondaryBtnClass,
} from "./settings-models-screen.variants.js";

const ApiKeyTextField = ({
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
  type?: "text" | "password";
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

const ModelsApiKeyFormFooter = ({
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
      data-slot="settings-models-apikey-submit"
      onClick={onSubmit}
      className={settingsModelsPrimaryBtnClass}
    >
      {labels.apiKeySubmitAction}
    </button>
  </div>
);

interface ModelsApiKeyFormProps {
  labels: SettingsModelsScreenLabels;
  onCancel: () => void;
  onSubmit: (payload: SettingsModelsAddApiKeyPayload) => void;
}

const ModelsApiKeyForm = ({ labels, onCancel, onSubmit }: ModelsApiKeyFormProps) => {
  const [name, setName] = useState("");
  const [provider, setProvider] = useState("");
  const [secret, setSecret] = useState("");
  const canSubmit = Boolean(name.trim() && provider.trim() && secret.trim());

  const handleSubmit = () => {
    if (!canSubmit) return;
    onSubmit({ name: name.trim(), provider: provider.trim(), secret: secret.trim() });
    setName("");
    setProvider("");
    setSecret("");
  };

  return (
    <fieldset
      data-slot="settings-models-apikey-form"
      className="m-0 flex flex-col gap-3 border-0 border-b border-border/50 bg-secondary/45 px-4 py-3.5"
    >
      <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-3">
        <ApiKeyTextField
          label={labels.apiKeyNameLabel}
          value={name}
          placeholder={labels.apiKeyNamePlaceholder}
          onChange={setName}
        />
        <ApiKeyTextField
          label={labels.apiKeyProviderLabel}
          value={provider}
          placeholder={labels.apiKeyProviderPlaceholder}
          onChange={setProvider}
        />
        <ApiKeyTextField
          label={labels.apiKeySecretLabel}
          value={secret}
          placeholder={labels.apiKeySecretPlaceholder}
          type="password"
          mono
          onChange={setSecret}
        />
      </div>
      <ModelsApiKeyFormFooter
        disabled={!canSubmit}
        labels={labels}
        onCancel={onCancel}
        onSubmit={handleSubmit}
      />
    </fieldset>
  );
};

const ModelsApiKeyMeta = ({
  apiKey,
  labels,
}: {
  apiKey: SettingsModelsApiKeyItem;
  labels: SettingsModelsScreenLabels;
}) => (
  <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
    <code className="rounded-[5px] bg-secondary/60 px-1.5 py-0.5 font-mono text-foreground tabular-nums">
      {apiKey.maskedKey}
    </code>
    {apiKey.lastUsedAt && (
      <span className="font-mono tabular-nums">
        {labels.apiKeyLastUsedPrefix(apiKey.lastUsedAt)}
      </span>
    )}
    {apiKey.createdAt && <span className="font-mono tabular-nums">{apiKey.createdAt}</span>}
  </div>
);

const ModelsApiKeyRow = ({
  apiKey,
  labels,
  onRevoke,
}: {
  apiKey: SettingsModelsApiKeyItem;
  labels: SettingsModelsScreenLabels;
  onRevoke: () => void;
}) => {
  const revoked = apiKey.status === "revoked";

  return (
    <li
      data-slot="settings-models-apikey-row"
      data-key-id={apiKey.id}
      className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-medium text-foreground">{apiKey.name}</span>
          <span className={settingsModelsBadgeVariants({ tone: "muted" })}>{apiKey.provider}</span>
          <span
            className={settingsModelsBadgeVariants({ tone: revoked ? "destructive" : "success" })}
          >
            {revoked ? labels.apiKeyStatusRevoked : labels.apiKeyStatusActive}
          </span>
        </div>
        <ModelsApiKeyMeta apiKey={apiKey} labels={labels} />
      </div>
      <button
        type="button"
        disabled={revoked}
        aria-label={labels.revokeApiKeyAriaLabel(apiKey.name)}
        onClick={onRevoke}
        className={settingsModelsDangerGhostBtnClass}
      >
        <ShieldOff className="size-3.5" aria-hidden="true" />
        {labels.revokeApiKeyAction}
      </button>
    </li>
  );
};

const ApiKeysSectionHeader = ({
  labels,
  onToggleAdd,
}: {
  labels: SettingsModelsScreenLabels;
  onToggleAdd: () => void;
}) => (
  <div className="flex flex-wrap items-end justify-between gap-3">
    <div className="flex min-w-0 flex-col gap-0.5">
      <h2 className="m-0 text-sm font-semibold text-foreground">{labels.apiKeysSectionTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.apiKeysSectionDescription}</p>
    </div>
    <button
      type="button"
      data-slot="settings-models-add-apikey-trigger"
      onClick={onToggleAdd}
      className={settingsModelsSecondaryBtnClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      {labels.addApiKeyAction}
    </button>
  </div>
);

export interface SettingsModelsApiKeysSectionProps {
  apiKeys: readonly SettingsModelsApiKeyItem[];
  labels: SettingsModelsScreenLabels;
  onAddApiKey: (payload: SettingsModelsAddApiKeyPayload) => void;
  onRevokeApiKey: (keyId: string) => void;
}

export const SettingsModelsApiKeysSection = ({
  apiKeys,
  labels,
  onAddApiKey,
  onRevokeApiKey,
}: SettingsModelsApiKeysSectionProps) => {
  const [adding, setAdding] = useState(false);

  const handleSubmit = (payload: SettingsModelsAddApiKeyPayload) => {
    onAddApiKey(payload);
    setAdding(false);
  };

  return (
    <section data-slot="settings-models-apikeys-section" className="flex min-w-0 flex-col gap-2.5">
      <ApiKeysSectionHeader labels={labels} onToggleAdd={() => setAdding((prev) => !prev)} />
      <div className={settingsModelsCardClass}>
        {adding && (
          <ModelsApiKeyForm
            labels={labels}
            onCancel={() => setAdding(false)}
            onSubmit={handleSubmit}
          />
        )}
        {apiKeys.length === 0 ? (
          <div className="p-4">
            <p className="m-0 rounded-[10px] bg-secondary/45 px-4 py-3.5 text-center text-xs text-muted-foreground">
              {labels.apiKeysEmpty}
            </p>
          </div>
        ) : (
          <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
            {apiKeys.map((apiKey) => (
              <ModelsApiKeyRow
                key={apiKey.id}
                apiKey={apiKey}
                labels={labels}
                onRevoke={() => onRevokeApiKey(apiKey.id)}
              />
            ))}
          </ul>
        )}
      </div>
    </section>
  );
};
