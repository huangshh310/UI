"use client";

import { Cpu, Globe } from "lucide-react";
import { useId } from "react";
import {
  formatSettingsModelsNumber,
  resolveSettingsModelsCapabilityLabel,
  type SettingsModelsRegionBucket,
} from "./settings-models-screen.a-model.js";
import type {
  SettingsModelsCatalogItem,
  SettingsModelsDefaults,
  SettingsModelsScreenLabels,
} from "./settings-models-screen.types.js";
import {
  settingsModelsBadgeVariants,
  settingsModelsCardClass,
  settingsModelsRegionPillVariants,
  settingsModelsSelectClass,
  settingsModelsSwitchThumbVariants,
  settingsModelsSwitchTrackVariants,
} from "./settings-models-screen.variants.js";

const ModelsDefaultSelectField = ({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: readonly SettingsModelsCatalogItem[];
  onChange: (nextId: string) => void;
}) => {
  const fieldId = useId();
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={fieldId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <select
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={settingsModelsSelectClass}
      >
        {options.map((item) => (
          <option key={item.id} value={item.id}>
            {item.name} · {item.provider}
          </option>
        ))}
      </select>
    </div>
  );
};

export interface SettingsModelsDefaultsSectionProps {
  models: readonly SettingsModelsCatalogItem[];
  defaults: SettingsModelsDefaults;
  labels: SettingsModelsScreenLabels;
  onChangeDefaults: (next: SettingsModelsDefaults) => void;
}

export const SettingsModelsDefaultsSection = ({
  models,
  defaults,
  labels,
  onChangeDefaults,
}: SettingsModelsDefaultsSectionProps) => {
  const chatCandidates = models.filter((item) => item.capability !== "image");
  const imageCandidates = models.filter((item) => item.capability === "image");

  return (
    <section data-slot="settings-models-defaults-section" className={settingsModelsCardClass}>
      <div className="flex items-start gap-2.5">
        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
          <Cpu className="size-4" aria-hidden="true" />
        </span>
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">
            {labels.defaultsSectionTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.defaultsSectionDescription}</p>
        </div>
      </div>
      <fieldset className="m-0 grid grid-cols-1 gap-3 border-0 p-0 @[640px]:grid-cols-2">
        <ModelsDefaultSelectField
          label={labels.defaultChatModelLabel}
          value={defaults.chatModelId}
          options={chatCandidates.length > 0 ? chatCandidates : models}
          onChange={(chatModelId) => onChangeDefaults({ ...defaults, chatModelId })}
        />
        <ModelsDefaultSelectField
          label={labels.defaultImageModelLabel}
          value={defaults.imageModelId}
          options={imageCandidates.length > 0 ? imageCandidates : models}
          onChange={(imageModelId) => onChangeDefaults({ ...defaults, imageModelId })}
        />
      </fieldset>
    </section>
  );
};

const ModelsCatalogItemRow = ({
  item,
  labels,
  onToggle,
}: {
  item: SettingsModelsCatalogItem;
  labels: SettingsModelsScreenLabels;
  onToggle: () => void;
}) => (
  <li
    data-slot="settings-models-catalog-item"
    data-model-id={item.id}
    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-border bg-background px-3.5 py-2.5"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs font-semibold text-foreground">{item.name}</span>
        <span className={settingsModelsBadgeVariants({ tone: "muted" })}>{item.provider}</span>
        <span className={settingsModelsBadgeVariants({ tone: "muted" })}>
          {resolveSettingsModelsCapabilityLabel(item.capability, labels)}
        </span>
        {item.badge && (
          <span className={settingsModelsBadgeVariants({ tone: "success" })}>{item.badge}</span>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
        {item.description && <span>{item.description}</span>}
        {item.contextWindow && <span className="font-mono">{item.contextWindow}</span>}
        {item.latencyHint && <span className="font-mono">{item.latencyHint}</span>}
      </div>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <span className="text-[11px] text-muted-foreground">
        {item.enabled ? labels.modelEnabledLabel : labels.modelDisabledLabel}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={item.enabled}
        aria-label={labels.modelToggleAriaLabel(item.name)}
        onClick={onToggle}
        className={settingsModelsSwitchTrackVariants({ checked: item.enabled })}
      >
        <span className={settingsModelsSwitchThumbVariants({ checked: item.enabled })} />
      </button>
    </div>
  </li>
);

const ModelsRegionGroupBlock = ({
  bucket,
  labels,
  formatValue,
  onToggleModel,
}: {
  bucket: SettingsModelsRegionBucket;
  labels: SettingsModelsScreenLabels;
  formatValue?: (value: number) => string;
  onToggleModel: (modelId: string, enabled: boolean) => void;
}) => {
  const enabledCount = bucket.models.filter((item) => item.enabled).length;

  return (
    <div
      data-slot="settings-models-region-group"
      data-region-id={bucket.region.id}
      className="flex flex-col gap-2.5 rounded-xl border border-border bg-muted/40 p-3.5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="m-0 text-xs font-semibold text-foreground">{bucket.region.name}</h3>
          {bucket.region.complianceTag && (
            <span className={settingsModelsBadgeVariants({ tone: "success" })}>
              {bucket.region.complianceTag}
            </span>
          )}
        </div>
        <span className="font-mono text-[11px] text-muted-foreground">
          {labels.regionEnabledSummary(
            formatSettingsModelsNumber(enabledCount, formatValue),
            formatSettingsModelsNumber(bucket.models.length, formatValue),
          )}
        </span>
      </div>
      {bucket.region.description && (
        <p className="m-0 text-[11px] text-muted-foreground">{bucket.region.description}</p>
      )}
      <ul className="m-0 flex list-none flex-col gap-2 p-0">
        {bucket.models.map((item) => (
          <ModelsCatalogItemRow
            key={item.id}
            item={item}
            labels={labels}
            onToggle={() => onToggleModel(item.id, !item.enabled)}
          />
        ))}
      </ul>
    </div>
  );
};

const ModelsRegionFilterBar = ({
  buckets,
  activeRegionId,
  labels,
  onSelectRegion,
}: {
  buckets: readonly SettingsModelsRegionBucket[];
  activeRegionId: string;
  labels: SettingsModelsScreenLabels;
  onSelectRegion: (regionId: string) => void;
}) => (
  <fieldset
    aria-label={labels.regionFilterLabel}
    className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
  >
    <button
      type="button"
      aria-pressed={activeRegionId === "all"}
      onClick={() => onSelectRegion("all")}
      className={settingsModelsRegionPillVariants({ active: activeRegionId === "all" })}
    >
      {labels.regionFilterAll}
    </button>
    {buckets.map((bucket) => (
      <button
        key={bucket.region.id}
        type="button"
        aria-pressed={activeRegionId === bucket.region.id}
        onClick={() => onSelectRegion(bucket.region.id)}
        className={settingsModelsRegionPillVariants({
          active: activeRegionId === bucket.region.id,
        })}
      >
        {bucket.region.name}
      </button>
    ))}
  </fieldset>
);

export interface SettingsModelsCatalogSectionProps {
  buckets: readonly SettingsModelsRegionBucket[];
  activeRegionId: string;
  labels: SettingsModelsScreenLabels;
  formatValue?: (value: number) => string;
  onSelectRegion: (regionId: string) => void;
  onToggleModel: (modelId: string, enabled: boolean) => void;
}

export const SettingsModelsCatalogSection = ({
  buckets,
  activeRegionId,
  labels,
  formatValue,
  onSelectRegion,
  onToggleModel,
}: SettingsModelsCatalogSectionProps) => {
  if (buckets.length === 0) return null;
  const visibleBuckets =
    activeRegionId === "all"
      ? buckets
      : buckets.filter((bucket) => bucket.region.id === activeRegionId);

  return (
    <section data-slot="settings-models-catalog-section" className={settingsModelsCardClass}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-info">
            <Globe className="size-4" aria-hidden="true" />
          </span>
          <div className="flex min-w-0 flex-col gap-0.5">
            <h2 className="m-0 text-sm font-semibold text-foreground">
              {labels.catalogSectionTitle}
            </h2>
            <p className="m-0 text-xs text-muted-foreground">{labels.catalogSectionDescription}</p>
          </div>
        </div>
        <ModelsRegionFilterBar
          buckets={buckets}
          activeRegionId={activeRegionId}
          labels={labels}
          onSelectRegion={onSelectRegion}
        />
      </div>
      <div className="flex flex-col gap-3">
        {visibleBuckets.map((bucket) => (
          <ModelsRegionGroupBlock
            key={bucket.region.id}
            bucket={bucket}
            labels={labels}
            formatValue={formatValue}
            onToggleModel={onToggleModel}
          />
        ))}
      </div>
    </section>
  );
};
