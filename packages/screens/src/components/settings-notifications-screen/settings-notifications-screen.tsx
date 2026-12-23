"use client";

import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  DEFAULT_DIGEST_CONFIG,
  DEFAULT_DIGEST_TIME_OPTIONS,
  DEFAULT_QUIET_HOURS_CONFIG,
  DEFAULT_QUIET_TIME_OPTIONS,
  DEFAULT_SETTINGS_NOTIFICATIONS_LABELS,
  isSettingsNotificationsDataEmpty,
  resolveNotificationChannel,
  stripSettingsNotificationsProps,
  useSettingsNotificationsControlledState,
} from "./settings-notifications-screen.a-model.js";
import {
  SettingsNotificationsHeader,
  SettingsNotificationsSidebar,
} from "./settings-notifications-screen.b-nav.js";
import { SettingsNotificationsDigestCard } from "./settings-notifications-screen.c-digest.js";
import {
  SettingsNotificationsMatrixCard,
  type SettingsNotificationsMatrixRowItem,
} from "./settings-notifications-screen.d-matrix.js";
import { SettingsNotificationsQuietHoursCard } from "./settings-notifications-screen.e-quiet.js";
import type {
  SettingsNotificationChannel,
  SettingsNotificationsDigestConfig,
  SettingsNotificationsScreenData,
  SettingsNotificationsScreenLabels,
  SettingsNotificationsScreenProps,
} from "./settings-notifications-screen.types.js";
import {
  settingsNotificationsRootVariants,
  settingsNotificationsScrollClass,
} from "./settings-notifications-screen.variants.js";

const useNotificationMatrixState = (
  model: SettingsNotificationsScreenData,
  controlledOverrides?: Readonly<Record<string, SettingsNotificationChannel>>,
  onChangeChannel?: (categoryId: string, channel: SettingsNotificationChannel) => void,
) => {
  const [localOverrides, setLocalOverrides] = useState<
    ReadonlyMap<string, SettingsNotificationChannel>
  >(() => new Map());

  const matrixItems = useMemo<readonly SettingsNotificationsMatrixRowItem[]>(
    () =>
      (model.categories ?? []).map((item) => ({
        ...item,
        resolvedChannel: resolveNotificationChannel(
          item.id,
          item.channel,
          localOverrides,
          controlledOverrides,
        ),
      })),
    [model.categories, localOverrides, controlledOverrides],
  );

  const handleChangeChannel = (categoryId: string, channel: SettingsNotificationChannel) => {
    if (!controlledOverrides) {
      setLocalOverrides((prev) => new Map(prev).set(categoryId, channel));
    }
    onChangeChannel?.(categoryId, channel);
  };

  return { matrixItems, handleChangeChannel };
};

const useSettingsNotificationsState = <TSource,>(
  props: SettingsNotificationsScreenProps<TSource>,
) => {
  const adapted = useAdaptedData<SettingsNotificationsScreenData, TSource>(props);
  const model = useMemo<SettingsNotificationsScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<SettingsNotificationsScreenLabels>(
    () => ({ ...DEFAULT_SETTINGS_NOTIFICATIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const sections = useMemo(() => model.settingsSections ?? [], [model.settingsSections]);
  const [activeSection, setActiveSection] = useSettingsNotificationsControlledState(
    props.activeSettingsSection,
    props.defaultActiveSettingsSection ?? model.activeSettingsSection ?? sections[0]?.id ?? "",
    props.onSelectSettingsSection,
  );
  const [digest, setDigest] = useSettingsNotificationsControlledState(
    props.digest,
    props.defaultDigest ?? model.digest ?? DEFAULT_DIGEST_CONFIG,
  );
  const [digestSaved, setDigestSaved] = useState(false);
  const [quietHours, setQuietHours] = useSettingsNotificationsControlledState(
    props.quietHours,
    props.defaultQuietHours ?? model.quietHours ?? DEFAULT_QUIET_HOURS_CONFIG,
    props.onChangeQuietHours,
  );
  const matrix = useNotificationMatrixState(model, props.channelOverrides, props.onChangeChannel);
  const handleUpdateDigest = (next: SettingsNotificationsDigestConfig) => {
    setDigest(next);
    setDigestSaved(false);
  };
  const handleSaveDigest = () => {
    setDigestSaved(true);
    props.onSaveDigest?.(digest);
  };

  return {
    model,
    labels,
    sections,
    activeSection,
    setActiveSection,
    digest,
    digestSaved,
    handleUpdateDigest,
    handleSaveDigest,
    quietHours,
    setQuietHours,
    matrix,
    resolvedStatus: resolveDataStatus(props.status, isSettingsNotificationsDataEmpty(adapted)),
  };
};

const NotificationsMainSections = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsNotificationsState>;
  formatValue?: (value: number) => string;
}) => (
  <>
    <SettingsNotificationsDigestCard
      digest={state.digest}
      timeOptions={state.model.digestTimeOptions ?? DEFAULT_DIGEST_TIME_OPTIONS}
      saved={state.digestSaved}
      labels={state.labels}
      onUpdateDigest={state.handleUpdateDigest}
      onSaveDigest={state.handleSaveDigest}
    />
    <SettingsNotificationsMatrixCard
      items={state.matrix.matrixItems}
      labels={state.labels}
      formatValue={formatValue}
      onChangeChannel={state.matrix.handleChangeChannel}
    />
    <SettingsNotificationsQuietHoursCard
      quietHours={state.quietHours}
      timeOptions={state.model.quietTimeOptions ?? DEFAULT_QUIET_TIME_OPTIONS}
      labels={state.labels}
      onChangeQuietHours={state.setQuietHours}
    />
  </>
);

const SettingsNotificationsContent = ({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useSettingsNotificationsState>;
  formatValue?: (value: number) => string;
}) => (
  <div
    className={cn(
      "grid min-h-0 flex-1 grid-cols-1",
      state.sections.length > 0 && "@[760px]:grid-cols-[220px_minmax(0,1fr)]",
    )}
  >
    <SettingsNotificationsSidebar
      heading={state.model.settingsNavTitle}
      sections={state.sections}
      activeSectionId={state.activeSection}
      labels={state.labels}
      onSelectSection={state.setActiveSection}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={settingsNotificationsScrollClass}
    >
      <div className="mx-auto flex w-full max-w-[760px] flex-col gap-7 px-6 py-8">
        <SettingsNotificationsHeader
          title={state.model.title}
          subtitle={state.model.subtitle}
          labels={state.labels}
        />
        <NotificationsMainSections state={state} formatValue={formatValue} />
      </div>
    </div>
  </div>
);

export const SettingsNotificationsScreen = <TSource = SettingsNotificationsScreenData,>(
  props: SettingsNotificationsScreenProps<TSource>,
) => {
  const state = useSettingsNotificationsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripSettingsNotificationsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="settings-notifications-screen"
      className={cn(settingsNotificationsRootVariants({ inShell }), !inShell && props.className)}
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
        <SettingsNotificationsContent state={state} formatValue={props.formatValue} />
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
