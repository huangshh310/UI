"use client";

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
    <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3">
      <label htmlFor={fieldId} className="text-xs font-medium text-foreground">
        {label}
      </label>
      <select
        id={fieldId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={`${settingsModelsSelectClass} @[480px]:w-64`}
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
    <section data-slot="settings-models-defaults-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex min-w-0 flex-col gap-0.5">
        <h2 className="m-0 text-sm font-semibold text-foreground">{labels.defaultsSectionTitle}</h2>
        <p className="m-0 text-xs text-muted-foreground">{labels.defaultsSectionDescription}</p>
      </div>
      <div className={settingsModelsCardClass}>
        <fieldset className="m-0 flex flex-col divide-y divide-border/50 border-0 p-0">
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
      </div>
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
    className="flex flex-wrap items-center justify-between gap-3 px-4 py-3"
  >
    <div className="flex min-w-0 flex-1 flex-col gap-1">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-xs font-medium text-foreground">{item.name}</span>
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
        {item.contextWindow && <span className="font-mono tabular-nums">{item.contextWindow}</span>}
        {item.latencyHint && <span className="font-mono tabular-nums">{item.latencyHint}</span>}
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

const ModelsRegionGroupHeader = (props: {
  bucket: SettingsModelsRegionBucket;
  enabledCount: number;
  labels: SettingsModelsScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex flex-col gap-1 border-b border-border/50 bg-secondary/45 px-4 py-2.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex flex-wrap items-center gap-2">
        <h3 className="m-0 text-xs font-semibold text-foreground">{props.bucket.region.name}</h3>
        {props.bucket.region.complianceTag && (
          <span className={settingsModelsBadgeVariants({ tone: "success" })}>
            {props.bucket.region.complianceTag}
          </span>
        )}
      </div>
      <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
        {props.labels.regionEnabledSummary(
          formatSettingsModelsNumber(props.enabledCount, props.formatValue),
          formatSettingsModelsNumber(props.bucket.models.length, props.formatValue),
        )}
      </span>
    </div>
    {props.bucket.region.description && (
      <p className="m-0 text-[11px] text-muted-foreground">{props.bucket.region.description}</p>
    )}
  </div>
);

const ModelsRegionGroupBlock = (props: {
  bucket: SettingsModelsRegionBucket;
  labels: SettingsModelsScreenLabels;
  formatValue?: (value: number) => string;
  onToggleModel: (modelId: string, enabled: boolean) => void;
}) => (
  <div
    data-slot="settings-models-region-group"
    data-region-id={props.bucket.region.id}
    className={settingsModelsCardClass}
  >
    <ModelsRegionGroupHeader
      bucket={props.bucket}
      enabledCount={props.bucket.models.filter((item) => item.enabled).length}
      labels={props.labels}
      formatValue={props.formatValue}
    />
    <ul className="m-0 flex list-none flex-col divide-y divide-border/50 p-0">
      {props.bucket.models.map((item) => (
        <ModelsCatalogItemRow
          key={item.id}
          item={item}
          labels={props.labels}
          onToggle={() => props.onToggleModel(item.id, !item.enabled)}
        />
      ))}
    </ul>
  </div>
);

const ModelsRegionFilterBar = (props: {
  buckets: readonly SettingsModelsRegionBucket[];
  activeRegionId: string;
  labels: SettingsModelsScreenLabels;
  onSelectRegion: (regionId: string) => void;
}) => (
  <fieldset
    aria-label={props.labels.regionFilterLabel}
    className="m-0 flex flex-wrap items-center gap-1.5 border-0 p-0"
  >
    <button
      type="button"
      aria-pressed={props.activeRegionId === "all"}
      onClick={() => props.onSelectRegion("all")}
      className={settingsModelsRegionPillVariants({ active: props.activeRegionId === "all" })}
    >
      {props.labels.regionFilterAll}
    </button>
    {props.buckets.map((bucket) => (
      <button
        key={bucket.region.id}
        type="button"
        aria-pressed={props.activeRegionId === bucket.region.id}
        onClick={() => props.onSelectRegion(bucket.region.id)}
        className={settingsModelsRegionPillVariants({
          active: props.activeRegionId === bucket.region.id,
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
    <section data-slot="settings-models-catalog-section" className="flex min-w-0 flex-col gap-2.5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-0.5">
          <h2 className="m-0 text-sm font-semibold text-foreground">
            {labels.catalogSectionTitle}
          </h2>
          <p className="m-0 text-xs text-muted-foreground">{labels.catalogSectionDescription}</p>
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
