"use client";

import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SETTINGS_PROFILE_LABELS,
  isSettingsProfileDataEmpty,
  stripSettingsProfileProps,
  useSettingsProfileControlledState,
} from "./settings-profile-screen.a-model.js";
import { SettingsProfileHeader, SettingsProfileSidebar } from "./settings-profile-screen.b-nav.js";
import { SettingsProfileBasicSection } from "./settings-profile-screen.c-profile.js";
import { SettingsProfileContextSection } from "./settings-profile-screen.d-context.js";
import { SettingsProfileTimeSection } from "./settings-profile-screen.d-time.js";
import { SettingsProfilePasswordSection } from "./settings-profile-screen.e-password.js";
import type {
  SettingsProfilePasswordUpdatePayload,
  SettingsProfilePersonalContextPayload,
  SettingsProfileSavePayload,
  SettingsProfileScreenData,
  SettingsProfileScreenLabels,
  SettingsProfileScreenProps,
  SettingsProfileTimePreferencesPayload,
} from "./settings-profile-screen.types.js";
import {
  settingsProfileRootVariants,
  settingsProfileScrollClass,
} from "./settings-profile-screen.variants.js";

const useSettingsProfileState = <TSource,>(props: SettingsProfileScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsProfileScreenData, TSource>(props);
  const model = useMemo<SettingsProfileScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsProfileScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_PROFILE_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const [activeSection, setActiveSection] = useSettingsProfileControlledState(
    props.activeSettingsSection,
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "",
    props.onSelectSettingsSection,
  );

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    resolvedStatus: resolveDataStatus(props.status, isSettingsProfileDataEmpty(adapted)),
  };
};

const SettingsProfileSectionsStack = ({
  state,
  formatValue,
  onSaveProfile,
  onSaveTimePreferences,
  onSavePersonalContext,
  onUpdatePassword,
}: {
  state: ReturnType<typeof useSettingsProfileState>;
  formatValue?: (value: number) => string;
  onSaveProfile?: (payload: SettingsProfileSavePayload) => void;
  onSaveTimePreferences?: (payload: SettingsProfileTimePreferencesPayload) => void;
  onSavePersonalContext?: (payload: SettingsProfilePersonalContextPayload) => void;
  onUpdatePassword?: (payload: SettingsProfilePasswordUpdatePayload) => void;
}) => (
  <>
    <SettingsProfileBasicSection
      profile={state.model.profile}
      labels={state.labels}
      onSaveProfile={(payload) => onSaveProfile?.(payload)}
    />
    <SettingsProfileTimeSection
      timePreferences={state.model.timePreferences}
      timezoneOptions={state.model.timezoneOptions}
      labels={state.labels}
      onSaveTimePreferences={(payload) => onSaveTimePreferences?.(payload)}
    />
    <SettingsProfileContextSection
      personalContext={state.model.personalContext}
      labels={state.labels}
      formatValue={formatValue}
      onSavePersonalContext={(payload) => onSavePersonalContext?.(payload)}
    />
    <SettingsProfilePasswordSection
      passwordPolicy={state.model.passwordPolicy}
      labels={state.labels}
      formatValue={formatValue}
      onUpdatePassword={(payload) => onUpdatePassword?.(payload)}
    />
  </>
);

const SettingsProfileContent = ({
  state,
  formatValue,
  onSaveProfile,
  onSaveTimePreferences,
  onSavePersonalContext,
  onUpdatePassword,
}: {
  state: ReturnType<typeof useSettingsProfileState>;
  formatValue?: (value: number) => string;
  onSaveProfile?: (payload: SettingsProfileSavePayload) => void;
  onSaveTimePreferences?: (payload: SettingsProfileTimePreferencesPayload) => void;
  onSavePersonalContext?: (payload: SettingsProfilePersonalContextPayload) => void;
  onUpdatePassword?: (payload: SettingsProfilePasswordUpdatePayload) => void;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsProfileSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsProfileScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsProfileHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <SettingsProfileSectionsStack
          state={state}
          formatValue={formatValue}
          onSaveProfile={onSaveProfile}
          onSaveTimePreferences={onSaveTimePreferences}
          onSavePersonalContext={onSavePersonalContext}
          onUpdatePassword={onUpdatePassword}
        />
      </div>
    </div>
  </div>
);

export const SettingsProfileScreen = <TSource = SettingsProfileScreenData,>(
  props: SettingsProfileScreenProps<TSource>,
) => {
  const state = useSettingsProfileState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsProfileProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-profile-screen"
      className={cn(settingsProfileRootVariants({ inShell }), !inShell && props.className)}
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
        <SettingsProfileContent
          state={state}
          formatValue={props.formatValue}
          onSaveProfile={props.onSaveProfile}
          onSaveTimePreferences={props.onSaveTimePreferences}
          onSavePersonalContext={props.onSavePersonalContext}
          onUpdatePassword={props.onUpdatePassword}
        />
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
