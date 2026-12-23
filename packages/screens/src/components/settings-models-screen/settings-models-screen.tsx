"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SETTINGS_MODELS_LABELS,
  groupSettingsModelsByRegion,
  isSettingsModelsDataEmpty,
  maskSettingsModelsSecret,
  resolveSettingsModelsDefaults,
  resolveSettingsModelsInitialSection,
  stripSettingsModelsProps,
  useSettingsModelsControlledState,
} from "./settings-models-screen.a-model.js";
import { SettingsModelsHeader, SettingsModelsSidebar } from "./settings-models-screen.b-nav.js";
import {
  SettingsModelsCatalogSection,
  SettingsModelsDefaultsSection,
} from "./settings-models-screen.c-catalog.js";
import { SettingsModelsEndpointsSection } from "./settings-models-screen.d-endpoints.js";
import { SettingsModelsApiKeysSection } from "./settings-models-screen.e-keys.js";
import type {
  SettingsModelsAddApiKeyPayload,
  SettingsModelsAddEndpointPayload,
  SettingsModelsApiKeyItem,
  SettingsModelsEndpointItem,
  SettingsModelsScreenData,
  SettingsModelsScreenLabels,
  SettingsModelsScreenProps,
} from "./settings-models-screen.types.js";
import {
  settingsModelsRootVariants,
  settingsModelsScrollClass,
} from "./settings-models-screen.variants.js";

const useModelsEndpointsState = (
  baseEndpoints: readonly SettingsModelsEndpointItem[] | undefined,
  onAddEndpoint?: (payload: SettingsModelsAddEndpointPayload) => void,
  onRemoveEndpoint?: (endpointId: string) => void,
) => {
  const [addedEndpoints, setAddedEndpoints] = useState<readonly SettingsModelsEndpointItem[]>([]);
  const [removedIds, setRemovedIds] = useState<readonly string[]>([]);
  const endpoints = useMemo(() => {
    const removedSet = new Set(removedIds);
    return [...(baseEndpoints ?? []), ...addedEndpoints].filter((item) => !removedSet.has(item.id));
  }, [baseEndpoints, addedEndpoints, removedIds]);

  const handleAddEndpoint = (payload: SettingsModelsAddEndpointPayload) => {
    const item: SettingsModelsEndpointItem = {
      id: `ep-custom-${addedEndpoints.length + 1}`,
      ...payload,
    };
    setAddedEndpoints((prev) => [...prev, item]);
    onAddEndpoint?.(payload);
  };
  const handleRemoveEndpoint = (endpointId: string) => {
    setRemovedIds((prev) => (prev.includes(endpointId) ? prev : [...prev, endpointId]));
    onRemoveEndpoint?.(endpointId);
  };
  return { endpoints, handleAddEndpoint, handleRemoveEndpoint };
};

const useModelsKeysState = (
  baseKeys: readonly SettingsModelsApiKeyItem[] | undefined,
  onAddApiKey?: (payload: SettingsModelsAddApiKeyPayload) => void,
  onRevokeApiKey?: (keyId: string) => void,
) => {
  const [addedKeys, setAddedKeys] = useState<readonly SettingsModelsApiKeyItem[]>([]);
  const [revokedIds, setRevokedIds] = useState<readonly string[]>([]);
  const apiKeys = useMemo(() => {
    const revokedSet = new Set(revokedIds);
    return [...(baseKeys ?? []), ...addedKeys].map((item) => ({
      ...item,
      status: revokedSet.has(item.id) ? "revoked" : (item.status ?? "active"),
    }));
  }, [baseKeys, addedKeys, revokedIds]);

  const handleAddApiKey = (payload: SettingsModelsAddApiKeyPayload) => {
    const item: SettingsModelsApiKeyItem = {
      id: `key-custom-${addedKeys.length + 1}`,
      name: payload.name,
      provider: payload.provider,
      maskedKey: maskSettingsModelsSecret(payload.secret),
      status: "active",
    };
    setAddedKeys((prev) => [...prev, item]);
    onAddApiKey?.(payload);
  };
  const handleRevokeApiKey = (keyId: string) => {
    setRevokedIds((prev) => (prev.includes(keyId) ? prev : [...prev, keyId]));
    onRevokeApiKey?.(keyId);
  };
  return { apiKeys, handleAddApiKey, handleRevokeApiKey };
};

const useModelsCatalogState = (
  model: SettingsModelsScreenData,
  fallbackRegionName: string,
  onToggleModel?: (modelId: string, enabled: boolean) => void,
) => {
  const [activeRegionId, setActiveRegionId] = useState("all");
  const [modelOverrides, setModelOverrides] = useState<ReadonlyMap<string, boolean>>(
    () => new Map(),
  );
  const models = useMemo(
    () =>
      (model.models ?? []).map((item) => ({
        ...item,
        enabled: modelOverrides.has(item.id) ? Boolean(modelOverrides.get(item.id)) : item.enabled,
      })),
    [model.models, modelOverrides],
  );
  const buckets = useMemo(
    () => groupSettingsModelsByRegion(models, model.regions ?? [], fallbackRegionName),
    [models, model.regions, fallbackRegionName],
  );
  const handleToggleModel = (modelId: string, enabled: boolean) => {
    setModelOverrides((prev) => new Map(prev).set(modelId, enabled));
    onToggleModel?.(modelId, enabled);
  };
  return { activeRegionId, setActiveRegionId, models, buckets, handleToggleModel };
};

const useSettingsModelsState = <TSource,>(props: SettingsModelsScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsModelsScreenData, TSource>(props);
  const model = useMemo<SettingsModelsScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsModelsScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_MODELS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [activeSection, setActiveSection] = useSettingsModelsControlledState(
    props.activeSettingsSection,
    resolveSettingsModelsInitialSection(props.defaultActiveSettingsSection, model),
    props.onSelectSettingsSection,
  );
  const [defaults, setDefaults] = useSettingsModelsControlledState(
    props.defaults,
    resolveSettingsModelsDefaults(props.defaultDefaults, model),
    props.onChangeDefaults,
  );
  const catalog = useModelsCatalogState(model, labels.fallbackRegionName, props.onToggleModel);
  const endpointsState = useModelsEndpointsState(
    model.endpoints,
    props.onAddEndpoint,
    props.onRemoveEndpoint,
  );
  const keysState = useModelsKeysState(model.apiKeys, props.onAddApiKey, props.onRevokeApiKey);

  return {
    model,
    labels,
    sections: model.settingsSections ?? [],
    activeSection,
    setActiveSection,
    defaults,
    setDefaults,
    ...catalog,
    resources: { ...endpointsState, ...keysState },
    resolvedStatus: resolveDataStatus(props.status, isSettingsModelsDataEmpty(adapted)),
  };
};

const SettingsModelsMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsModelsState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    {state.models.length > 0 && (
      <SettingsModelsDefaultsSection
        models={state.models}
        defaults={state.defaults}
        labels={state.labels}
        onChangeDefaults={state.setDefaults}
      />
    )}
    <SettingsModelsCatalogSection
      buckets={state.buckets}
      activeRegionId={state.activeRegionId}
      labels={state.labels}
      formatValue={formatValue}
      onSelectRegion={state.setActiveRegionId}
      onToggleModel={state.handleToggleModel}
    />
    <SettingsModelsEndpointsSection
      endpoints={state.resources.endpoints}
      labels={state.labels}
      onAddEndpoint={state.resources.handleAddEndpoint}
      onRemoveEndpoint={state.resources.handleRemoveEndpoint}
    />
    <SettingsModelsApiKeysSection
      apiKeys={state.resources.apiKeys}
      labels={state.labels}
      onAddApiKey={state.resources.handleAddApiKey}
      onRevokeApiKey={state.resources.handleRevokeApiKey}
    />
  </>
);

const SettingsModelsContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsModelsState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsModelsSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsModelsScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-6 px-6 py-8">
        <SettingsModelsHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsModelsMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

export const SettingsModelsScreen = <TSource = SettingsModelsScreenData,>(
  props: SettingsModelsScreenProps<TSource>,
) => {
  const state = useSettingsModelsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsModelsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-models-screen"
      className={cn(settingsModelsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <SettingsModelsContent state={state} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  if (!props.shell) return screenNode;
  return (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {screenNode}
    </AppShell>
  );
};
