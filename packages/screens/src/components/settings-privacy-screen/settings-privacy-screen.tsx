"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_SETTINGS_PRIVACY_LABELS,
  isSettingsPrivacyDataEmpty,
  stripSettingsPrivacyProps,
  useSettingsPrivacyControlledState,
} from "./settings-privacy-screen.a-model.js";
import { SettingsPrivacyHeader, SettingsPrivacySidebar } from "./settings-privacy-screen.b-nav.js";
import {
  SettingsPrivacyPreferencesSection,
  SettingsPrivacySessionsSection,
} from "./settings-privacy-screen.c-controls.js";
import { SettingsPrivacySharesSection } from "./settings-privacy-screen.d-shares.js";
import {
  SettingsPrivacyDangerSection,
  SettingsPrivacyDeleteDialog,
} from "./settings-privacy-screen.e-danger.js";
import type {
  SettingsPrivacyScreenData,
  SettingsPrivacyScreenLabels,
  SettingsPrivacyScreenProps,
} from "./settings-privacy-screen.types.js";
import {
  settingsPrivacyRootVariants,
  settingsPrivacyScrollClass,
} from "./settings-privacy-screen.variants.js";

const usePrivacyCollectionsState = (
  model: SettingsPrivacyScreenData,
  onTogglePreference?: (preferenceId: string, enabled: boolean) => void,
  onRevokeSession?: (sessionId: string) => void,
  onRevokeShare?: (shareId: string) => void,
) => {
  const [prefOverrides, setPrefOverrides] = useState<ReadonlyMap<string, boolean>>(() => new Map());
  const [revokedSessions, setRevokedSessions] = useState<readonly string[]>([]);
  const [revokedShares, setRevokedShares] = useState<readonly string[]>([]);

  const preferences = useMemo(
    () =>
      (model.preferences ?? []).map((item) => ({
        ...item,
        enabled: prefOverrides.has(item.id) ? Boolean(prefOverrides.get(item.id)) : item.enabled,
      })),
    [model.preferences, prefOverrides],
  );
  const sessions = useMemo(() => {
    const blocked = new Set(revokedSessions);
    return (model.sessions ?? []).filter((item) => !blocked.has(item.id));
  }, [model.sessions, revokedSessions]);
  const sharedChats = useMemo(() => {
    const blocked = new Set(revokedShares);
    return (model.sharedChats ?? []).filter((item) => !blocked.has(item.id));
  }, [model.sharedChats, revokedShares]);

  const handleTogglePreference = (preferenceId: string, enabled: boolean) => {
    setPrefOverrides((prev) => new Map(prev).set(preferenceId, enabled));
    onTogglePreference?.(preferenceId, enabled);
  };
  const handleRevokeSession = (sessionId: string) => {
    setRevokedSessions((prev) => (prev.includes(sessionId) ? prev : [...prev, sessionId]));
    onRevokeSession?.(sessionId);
  };
  const handleRevokeShare = (shareId: string) => {
    setRevokedShares((prev) => (prev.includes(shareId) ? prev : [...prev, shareId]));
    onRevokeShare?.(shareId);
  };

  return {
    preferences,
    sessions,
    sharedChats,
    handleTogglePreference,
    handleRevokeSession,
    handleRevokeShare,
  };
};

const usePrivacyDangerState = (onExportChats?: () => void, onDeleteAllChats?: () => void) => {
  const [exported, setExported] = useState(false);
  const [deletedAll, setDeletedAll] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmInput, setConfirmInput] = useState("");

  const handleExport = () => {
    setExported(true);
    onExportChats?.();
  };
  const openDialog = () => {
    setConfirmInput("");
    setDialogOpen(true);
  };
  const closeDialog = () => {
    setDialogOpen(false);
    setConfirmInput("");
  };
  const confirmDelete = () => {
    setDeletedAll(true);
    setDialogOpen(false);
    setConfirmInput("");
    onDeleteAllChats?.();
  };

  return {
    exported,
    deletedAll,
    dialogOpen,
    confirmInput,
    setConfirmInput,
    handleExport,
    openDialog,
    closeDialog,
    confirmDelete,
  };
};

const useSettingsPrivacyState = <TSource,>(props: SettingsPrivacyScreenProps<TSource>) => {
  const adapted = useAdaptedData<SettingsPrivacyScreenData, TSource>(props);
  const model = useMemo<SettingsPrivacyScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsPrivacyScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_PRIVACY_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const [activeSection, setActiveSection] = useSettingsPrivacyControlledState(
    props.activeSettingsSection,
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "",
    props.onSelectSettingsSection,
  );
  const collections = usePrivacyCollectionsState(
    model,
    props.onTogglePreference,
    props.onRevokeSession,
    props.onRevokeShare,
  );
  const danger = usePrivacyDangerState(props.onExportChats, props.onDeleteAllChats);

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    collections,
    danger,
    confirmPhrase: model.dangerZone?.confirmPhrase ?? labels.defaultConfirmPhrase,
    resolvedStatus: resolveDataStatus(props.status, isSettingsPrivacyDataEmpty(adapted)),
  };
};

const PrivacyMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsPrivacyState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsPrivacyPreferencesSection
      preferences={state.collections.preferences}
      labels={state.labels}
      onTogglePreference={state.collections.handleTogglePreference}
    />
    <SettingsPrivacySessionsSection
      sessions={state.collections.sessions}
      labels={state.labels}
      formatValue={formatValue}
      onRevokeSession={state.collections.handleRevokeSession}
    />
    <SettingsPrivacySharesSection
      sharedChats={state.collections.sharedChats}
      labels={state.labels}
      formatValue={formatValue}
      onRevokeShare={state.collections.handleRevokeShare}
    />
    <SettingsPrivacyDangerSection
      dangerZone={state.model.dangerZone}
      exported={state.danger.exported}
      deletedAll={state.danger.deletedAll}
      labels={state.labels}
      formatValue={formatValue}
      onExportChats={state.danger.handleExport}
      onOpenDeleteDialog={state.danger.openDialog}
    />
  </>
);

const SettingsPrivacyContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsPrivacyState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsPrivacySidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsPrivacyScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsPrivacyHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <PrivacyMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

const PrivacyScreenRoot = <TSource,>({
  props,
  state,
  domProps,
  inShell,
}: {
  props: SettingsPrivacyScreenProps<TSource>;
  state: ReturnType<typeof useSettingsPrivacyState>;
  domProps: ReturnType<typeof stripSettingsPrivacyProps>;
  inShell: boolean;
}) => (
  <div
    {...(inShell ? {} : domProps)}
    data-slot="settings-privacy-screen"
    className={cn(settingsPrivacyRootVariants({ inShell }), !inShell && props.className)}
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
      <SettingsPrivacyContent state={state} formatValue={props.formatValue} />
    </DataState>
    <SettingsPrivacyDeleteDialog
      open={state.danger.dialogOpen}
      confirmPhrase={state.confirmPhrase}
      confirmInput={state.danger.confirmInput}
      labels={state.labels}
      onChangeInput={state.danger.setConfirmInput}
      onClose={state.danger.closeDialog}
      onConfirm={state.danger.confirmDelete}
    />
  </div>
);

export const SettingsPrivacyScreen = <TSource = SettingsPrivacyScreenData,>(
  props: SettingsPrivacyScreenProps<TSource>,
) => {
  const state = useSettingsPrivacyState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsPrivacyProps(props);
  const screenNode = (
    <PrivacyScreenRoot props={props} state={state} domProps={domProps} inShell={inShell} />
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
