"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SETTINGS_GENERAL_LABELS,
  isSettingsGeneralDataEmpty,
  stripSettingsGeneralProps,
  useSettingsGeneralControlledState,
} from "./settings-general-screen.a-model.js";
import { SettingsGeneralHeader, SettingsGeneralSidebar } from "./settings-general-screen.b-nav.js";
import { SettingsGeneralWorkspaceSection } from "./settings-general-screen.c-workspace.js";
import { SettingsGeneralContextSection } from "./settings-general-screen.d-context.js";
import { SettingsGeneralDangerSection } from "./settings-general-screen.e-danger.js";
import type {
  SettingsGeneralContextPayload,
  SettingsGeneralScreenData,
  SettingsGeneralScreenLabels,
  SettingsGeneralScreenProps,
  SettingsGeneralWorkspacePayload,
} from "./settings-general-screen.types.js";
import {
  settingsGeneralRootVariants,
  settingsGeneralScrollClass,
} from "./settings-general-screen.variants.js";

const useSettingsGeneralState = <TSource,>(props: SettingsGeneralScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsGeneralScreenData, TSource>(props);
  const model = useMemo<SettingsGeneralScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsGeneralScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_GENERAL_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const [activeSection, setActiveSection] = useSettingsGeneralControlledState(
    props.activeSettingsSection,
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "",
    props.onSelectSettingsSection,
  );
  const [savedWorkspaceName, setSavedWorkspaceName] = useState<string | undefined>();
  const [deleted, setDeleted] = useState(false);

  const handleSaveWorkspace = (payload: SettingsGeneralWorkspacePayload) => {
    setSavedWorkspaceName(payload.name);
    props.onSaveWorkspace?.(payload);
  };
  const handleSaveContext = (payload: SettingsGeneralContextPayload) => {
    props.onSaveContext?.(payload);
  };
  const handleDeleteWorkspace = (workspaceName: string) => {
    setDeleted(true);
    props.onDeleteWorkspace?.(workspaceName);
  };

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    targetWorkspaceName: savedWorkspaceName ?? model.workspace?.name ?? "",
    deleted,
    handleSaveWorkspace,
    handleSaveContext,
    handleDeleteWorkspace,
    resolvedStatus: resolveDataStatus(props.status, isSettingsGeneralDataEmpty(adapted)),
  };
};

const SettingsGeneralSectionsStack = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsGeneralState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsGeneralWorkspaceSection
      workspace={state.model.workspace}
      labels={state.labels}
      onSaveWorkspace={state.handleSaveWorkspace}
    />
    <SettingsGeneralContextSection
      assistantContext={state.model.assistantContext}
      labels={state.labels}
      formatValue={formatValue}
      onSaveContext={state.handleSaveContext}
    />
    <SettingsGeneralDangerSection
      dangerZone={state.model.dangerZone}
      targetWorkspaceName={state.targetWorkspaceName}
      deleted={state.deleted}
      labels={state.labels}
      onDeleteWorkspace={state.handleDeleteWorkspace}
    />
  </>
);

const SettingsGeneralContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsGeneralState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsGeneralSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsGeneralScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsGeneralHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsGeneralSectionsStack state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

export const SettingsGeneralScreen = <TSource = SettingsGeneralScreenData,>(
  props: SettingsGeneralScreenProps<TSource>,
) => {
  const state = useSettingsGeneralState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsGeneralProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-general-screen"
      className={cn(settingsGeneralRootVariants({ inShell }), !inShell && props.className)}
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
        <SettingsGeneralContent state={state} formatValue={props.formatValue} />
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
