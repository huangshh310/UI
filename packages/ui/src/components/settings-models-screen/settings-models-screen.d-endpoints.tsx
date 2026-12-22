"use client";

import { Plus, Server, Trash2 } from "lucide-react";
import { useState } from "react";
import { ModelsEndpointForm } from "./settings-models-screen.d-endpoint-form.js";
import type {
  SettingsModelsAddEndpointPayload,
  SettingsModelsEndpointItem,
  SettingsModelsScreenLabels,
} from "./settings-models-screen.types.js";
import {
  settingsModelsBadgeVariants,
  settingsModelsCardClass,
  settingsModelsDangerGhostBtnClass,
  settingsModelsSecondaryBtnClass,
} from "./settings-models-screen.variants.js";

const ModelsEndpointRow = ({
  endpoint,
  labels,
  onRemove,
}: {
  endpoint: SettingsModelsEndpointItem;
  labels: SettingsModelsScreenLabels;
  onRemove: () => void;
}) => (
  <li
    data-slot="settings-models-endpoint-row"
    data-endpoint-id={endpoint.id}
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background p-3.5"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-foreground">{endpoint.name}</span>
        <span className={settingsModelsBadgeVariants({ tone: "muted" })}>{endpoint.modelId}</span>
        {endpoint.regionLabel && (
          <span className={settingsModelsBadgeVariants({ tone: "muted" })}>
            {endpoint.regionLabel}
          </span>
        )}
        {endpoint.statusLabel && (
          <span className={settingsModelsBadgeVariants({ tone: "success" })}>
            {endpoint.statusLabel}
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
        <code className="break-all font-mono text-foreground">{endpoint.baseUrl}</code>
        {endpoint.updatedAt && <span>{endpoint.updatedAt}</span>}
      </div>
    </div>
    <button
      type="button"
      aria-label={labels.removeEndpointAriaLabel(endpoint.name)}
      onClick={onRemove}
      className={settingsModelsDangerGhostBtnClass}
    >
      <Trash2 className="size-3.5" aria-hidden="true" />
      {labels.removeEndpointAction}
    </button>
  </li>
);

const EndpointsSectionHeader = ({
  labels,
  onToggleAdd,
}: {
  labels: SettingsModelsScreenLabels;
  onToggleAdd: () => void;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-3">
    <div className="flex items-start gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
        <Server className="size-4" aria-hidden="true" />
      </span>
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">
          {labels.endpointsSectionTitle}
        </h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.endpointsSectionDescription}</p>
      </div>
    </div>
    <button
      type="button"
      data-slot="settings-models-add-endpoint-trigger"
      onClick={onToggleAdd}
      className={settingsModelsSecondaryBtnClass}
    >
      <Plus className="size-3.5" aria-hidden="true" />
      {labels.addEndpointAction}
    </button>
  </div>
);

export interface SettingsModelsEndpointsSectionProps {
  endpoints: readonly SettingsModelsEndpointItem[];
  labels: SettingsModelsScreenLabels;
  onAddEndpoint: (payload: SettingsModelsAddEndpointPayload) => void;
  onRemoveEndpoint: (endpointId: string) => void;
}

export const SettingsModelsEndpointsSection = ({
  endpoints,
  labels,
  onAddEndpoint,
  onRemoveEndpoint,
}: SettingsModelsEndpointsSectionProps) => {
  const [adding, setAdding] = useState(false);

  const handleSubmit = (payload: SettingsModelsAddEndpointPayload) => {
    onAddEndpoint(payload);
    setAdding(false);
  };

  return (
    <section data-slot="settings-models-endpoints-section" className={settingsModelsCardClass}>
      <EndpointsSectionHeader labels={labels} onToggleAdd={() => setAdding((prev) => !prev)} />
      {adding && (
        <ModelsEndpointForm
          labels={labels}
          onCancel={() => setAdding(false)}
          onSubmit={handleSubmit}
        />
      )}
      {endpoints.length === 0 ? (
        <p className="m-0 rounded-xl border border-dashed border-border bg-muted/40 p-4 text-center text-xs text-muted-foreground">
          {labels.endpointsEmpty}
        </p>
      ) : (
        <ul className="m-0 flex list-none flex-col gap-2.5 p-0">
          {endpoints.map((endpoint) => (
            <ModelsEndpointRow
              key={endpoint.id}
              endpoint={endpoint}
              labels={labels}
              onRemove={() => onRemoveEndpoint(endpoint.id)}
            />
          ))}
        </ul>
      )}
    </section>
  );
};
