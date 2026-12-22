"use client";

import { KeyRound, Plus, ShieldOff } from "lucide-react";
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
    <button type="button" onClick={onCancel} className={settingsModelsSecondaryBtnClass}>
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
      className="m-0 flex flex-col gap-3 rounded-xl border border-border shadow-xs bg-background p-3.5"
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
      className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
    >
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-semibold text-foreground">{apiKey.name}</span>
          <span className={settingsModelsBadgeVariants({ tone: "muted" })}>{apiKey.provider}</span>
          <span
            className={settingsModelsBadgeVariants({ tone: revoked ? "destructive" : "success" })}
          >
            {revoked ? labels.apiKeyStatusRevoked : labels.apiKeyStatusActive}
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-2.5 text-[11px] text-muted-foreground">
          <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
            {apiKey.maskedKey}
          </code>
          {apiKey.lastUsedAt && <span>{labels.apiKeyLastUsedPrefix(apiKey.lastUsedAt)}</span>}
          {apiKey.createdAt && <span>{apiKey.createdAt}</span>}
        </div>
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
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <KeyRound className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.apiKeysSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.apiKeysSectionDescription}</p>
      </div>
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
    <section data-slot="settings-models-apikeys-section" className={settingsModelsCardClass}>
      <ApiKeysSectionHeader labels={labels} onToggleAdd={() => setAdding((prev) => !prev)} />
      {adding && (
        <ModelsApiKeyForm
          labels={labels}
          onCancel={() => setAdding(false)}
          onSubmit={handleSubmit}
        />
      )}
      {apiKeys.length === 0 ? (
        <p className="m-0 rounded-xl border border-dashed border-border bg-muted/40 p-4 text-center text-xs text-muted-foreground">
          {labels.apiKeysEmpty}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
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
    </section>
  );
};
