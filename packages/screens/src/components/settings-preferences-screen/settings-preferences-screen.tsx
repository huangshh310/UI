"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SETTINGS_PREFERENCES_LABELS,
  isSettingsPreferencesDataEmpty,
  resolvePrefDefaultLanguage,
  resolvePrefDefaultModel,
  resolvePrefDefaultSection,
  stripSettingsPreferencesProps,
  useSettingsPreferencesControlledState,
} from "./settings-preferences-screen.a-model.js";
import {
  SettingsPreferencesHeader,
  SettingsPreferencesSidebar,
} from "./settings-preferences-screen.b-nav.js";
import {
  SettingsPreferencesAppearanceSection,
  SettingsPreferencesModelSection,
} from "./settings-preferences-screen.c-general.js";
import { SettingsPreferencesToolsSection } from "./settings-preferences-screen.c-tools.js";
import {
  SettingsPreferencesInstructionsSection,
  SettingsPreferencesMemoriesSection,
} from "./settings-preferences-screen.d-memory.js";
import type {
  SettingsPreferencesScreenData,
  SettingsPreferencesScreenLabels,
  SettingsPreferencesScreenProps,
} from "./settings-preferences-screen.types.js";
import {
  settingsPreferencesRootVariants,
  settingsPreferencesScrollClass,
} from "./settings-preferences-screen.variants.js";

const usePreferencesInteractiveCollections = (
  model: SettingsPreferencesScreenData,
  onToggleTool?: (toolId: string, enabled: boolean) => void,
  onDeleteMemory?: (memoryId: string) => void,
  onClearMemories?: () => void,
) => {
  const [toolOverrides, setToolOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const [removedMemoryIds, setRemovedMemoryIds] = useState<readonly string[]>([]);
  const [clearedMemories, setClearedMemories] = useState(false);

  const tools = useMemo(
    () =>
      (model.tools ?? []).map((tool) => ({
        ...tool,
        enabled: toolOverrides.has(tool.id) ? Boolean(toolOverrides.get(tool.id)) : tool.enabled,
      })),
    [model.tools, toolOverrides],
  );
  const memories = useMemo(() => {
    if (clearedMemories) return [];
    const removedSet = new Set(removedMemoryIds);
    return (model.memories ?? []).filter((item) => !removedSet.has(item.id));
  }, [model.memories, removedMemoryIds, clearedMemories]);

  const handleToggleTool = (toolId: string, enabled: boolean) => {
    setToolOverrides((prev) => new Map(prev).set(toolId, enabled));
    onToggleTool?.(toolId, enabled);
  };
  const handleDeleteMemory = (memoryId: string) => {
    setRemovedMemoryIds((prev) => (prev.includes(memoryId) ? prev : [...prev, memoryId]));
    onDeleteMemory?.(memoryId);
  };
  const handleClearMemories = () => {
    setClearedMemories(true);
    onClearMemories?.();
  };

  return { tools, memories, handleToggleTool, handleDeleteMemory, handleClearMemories };
};

const usePreferencesInstructionsState = (
  controlled: string | undefined,
  initialValue: string,
  onChange?: (instructions: string) => void,
  onSave?: (instructions: string) => void,
) => {
  const [value, setValue] = useSettingsPreferencesControlledState(
    controlled,
    initialValue,
    onChange,
  );
  const [snapshot, setSnapshot] = useState(initialValue);
  const [saved, setSaved] = useState(false);

  const handleChange = (next: string) => {
    setValue(next);
    setSaved(false);
  };
  const handleSave = () => {
    setSnapshot(value);
    setSaved(true);
    onSave?.(value);
  };
  const handleReset = () => {
    setValue(snapshot);
    setSaved(false);
  };

  return { value, dirty: value !== snapshot, saved, handleChange, handleSave, handleReset };
};

const usePreferencesSelectionState = <TSource,>(
  props: SettingsPreferencesScreenProps<TSource>,
  model: SettingsPreferencesScreenData,
) => {
  const [activeSection, setActiveSection] = useSettingsPreferencesControlledState(
    props.activeSettingsSection,
    resolvePrefDefaultSection(props.defaultActiveSettingsSection, model),
    props.onSelectSettingsSection,
  );
  const [selectedModelId, setSelectedModelId] = useSettingsPreferencesControlledState(
    props.selectedModelId,
    resolvePrefDefaultModel(props.defaultSelectedModelId, model),
    props.onSelectModel,
  );
  const [selectedLanguageId, setSelectedLanguageId] = useSettingsPreferencesControlledState(
    props.selectedLanguageId,
    resolvePrefDefaultLanguage(props.defaultSelectedLanguageId, model),
    props.onSelectLanguage,
  );
  const [themeMode, setThemeMode] = useSettingsPreferencesControlledState(
    props.themeMode,
    props.defaultThemeMode ?? model.themeMode ?? "system",
    props.onChangeThemeMode,
  );
  return {
    activeSection,
    setActiveSection,
    selectedModelId,
    setSelectedModelId,
    selectedLanguageId,
    setSelectedLanguageId,
    themeMode,
    setThemeMode,
  };
};

const useSettingsPreferencesState = <TSource,>(props: SettingsPreferencesScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsPreferencesScreenData, TSource>(props);
  const model = useMemo<SettingsPreferencesScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsPreferencesScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_PREFERENCES_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const selection = usePreferencesSelectionState(props, model);
  const instructions = usePreferencesInstructionsState(
    props.customInstructions,
    props.defaultCustomInstructions ?? model.customInstructions ?? "",
    props.onCustomInstructionsChange,
    props.onSaveInstructions,
  );
  const collections = usePreferencesInteractiveCollections(
    model,
    props.onToggleTool,
    props.onDeleteMemory,
    props.onClearMemories,
  );
  return {
    model,
    labels,
    sections,
    ...selection,
    instructions,
    collections,
    resolvedStatus: resolveDataStatus(props.status, isSettingsPreferencesDataEmpty(adapted)),
  };
};

const SettingsPreferencesMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsPreferencesState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsPreferencesModelSection
      models={state.model.models ?? []}
      selectedModelId={state.selectedModelId}
      labels={state.labels}
      onSelectModel={state.setSelectedModelId}
    />
    <SettingsPreferencesAppearanceSection
      languages={state.model.languages ?? []}
      selectedLanguageId={state.selectedLanguageId}
      themeMode={state.themeMode}
      labels={state.labels}
      onSelectLanguage={state.setSelectedLanguageId}
      onChangeThemeMode={state.setThemeMode}
    />
    <SettingsPreferencesToolsSection
      tools={state.collections.tools}
      labels={state.labels}
      formatValue={formatValue}
      onToggleTool={state.collections.handleToggleTool}
    />
    <SettingsPreferencesInstructionsSection
      value={state.instructions.value}
      dirty={state.instructions.dirty}
      saved={state.instructions.saved}
      maxLength={state.model.instructionsMaxLength ?? 1200}
      updatedAt={state.model.instructionsUpdatedAt}
      labels={state.labels}
      formatValue={formatValue}
      onChange={state.instructions.handleChange}
      onSave={state.instructions.handleSave}
      onReset={state.instructions.handleReset}
    />
    <SettingsPreferencesMemoriesSection
      memories={state.collections.memories}
      labels={state.labels}
      formatValue={formatValue}
      onDeleteMemory={state.collections.handleDeleteMemory}
      onClearMemories={state.collections.handleClearMemories}
    />
  </>
);

const SettingsPreferencesContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsPreferencesState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsPreferencesSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsPreferencesScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsPreferencesHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsPreferencesMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

export const SettingsPreferencesScreen = <TSource = SettingsPreferencesScreenData,>(
  props: SettingsPreferencesScreenProps<TSource>,
) => {
  const state = useSettingsPreferencesState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsPreferencesProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-preferences-screen"
      className={cn(settingsPreferencesRootVariants({ inShell }), !inShell && props.className)}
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
        <SettingsPreferencesContent state={state} formatValue={props.formatValue} />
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
