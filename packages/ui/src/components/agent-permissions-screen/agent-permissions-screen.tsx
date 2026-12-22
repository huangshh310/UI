"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  buildAgentAutonomyOptions,
  DEFAULT_AGENT_PERMISSIONS_LABELS,
  isAgentPermissionsDataEmpty,
  stripAgentPermissionsProps,
  useAgentPermissionsControlledState,
} from "./agent-permissions-screen.a-model.js";
import { AgentPermissionsAutonomyHeader } from "./agent-permissions-screen.b-autonomy.js";
import { AgentPermissionsMiddleGrid } from "./agent-permissions-screen.c-middle.js";
import { AgentPermissionsMatrixSection } from "./agent-permissions-screen.d-matrix.js";
import type {
  AgentActionPolicy,
  AgentAppActionPermission,
  AgentAutonomyLevel,
  AgentConnectedApp,
  AgentPermissionRedLine,
  AgentPermissionsScreenData,
  AgentPermissionsScreenLabels,
  AgentPermissionsScreenProps,
} from "./agent-permissions-screen.types.js";
import {
  agentPermissionsRootVariants,
  agentPermissionsScrollClass,
} from "./agent-permissions-screen.variants.js";

const EMPTY_AGENT_PERMISSIONS_DATA: AgentPermissionsScreenData = {
  redLines: [],
  apps: [],
};

const useAgentPermissionsOverrides = <TSource,>(props: AgentPermissionsScreenProps<TSource>) => {
  const [localRedLines, setLocalRedLines] = useState<Record<string, boolean>>(() =>
    Object.create(null),
  );
  const [localPolicies, setLocalPolicies] = useState<
    Record<string, Record<string, AgentActionPolicy>>
  >(() => Object.create(null));

  const handleToggleRedLine = useCallback(
    (rule: AgentPermissionRedLine, nextEnabled: boolean) => {
      if (!props.redLineStates) {
        setLocalRedLines((prev) => ({ ...prev, [rule.id]: nextEnabled }));
      }
      props.onToggleRedLine?.(rule, nextEnabled);
    },
    [props],
  );

  const handleChangeAppAction = useCallback(
    (app: AgentConnectedApp, action: AgentAppActionPermission, nextPolicy: AgentActionPolicy) => {
      if (!props.appActionPolicies) {
        setLocalPolicies((prev) => {
          const prevApp = Object.hasOwn(prev, app.id) ? prev[app.id] : undefined;
          return { ...prev, [app.id]: { ...prevApp, [action.id]: nextPolicy } };
        });
      }
      props.onChangeAppAction?.(app, action, nextPolicy);
    },
    [props],
  );

  return { localRedLines, localPolicies, handleToggleRedLine, handleChangeAppAction };
};

const useAgentPermissionsFocus = <TSource,>(
  props: AgentPermissionsScreenProps<TSource>,
  apps: readonly AgentConnectedApp[],
) => {
  const [focusedAppId, setFocusedAppId] = useAgentPermissionsControlledState<string | null>(
    props.focusedAppId,
    props.defaultFocusedAppId ?? null,
  );
  const handleToggleFocusApp = useCallback(
    (app: AgentConnectedApp) => {
      const nextApp = focusedAppId === app.id ? null : app;
      setFocusedAppId(nextApp ? nextApp.id : null);
      props.onFocusApp?.(nextApp);
    },
    [focusedAppId, props, setFocusedAppId],
  );
  const handleClearFocusApp = useCallback(() => {
    setFocusedAppId(null);
    props.onFocusApp?.(null);
  }, [props, setFocusedAppId]);

  const visibleApps = useMemo(
    () => (focusedAppId ? apps.filter((app) => app.id === focusedAppId) : apps),
    [apps, focusedAppId],
  );
  const focusedAppName = useMemo(
    () => apps.find((app) => app.id === focusedAppId)?.name ?? null,
    [apps, focusedAppId],
  );

  return { focusedAppId, focusedAppName, visibleApps, handleToggleFocusApp, handleClearFocusApp };
};

const useAgentPermissionsState = <TSource,>(props: AgentPermissionsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentPermissionsScreenData, TSource>(props);
  const model = useMemo<AgentPermissionsScreenData>(
    () => adapted ?? EMPTY_AGENT_PERMISSIONS_DATA,
    [adapted],
  );
  const labels = useMemo<AgentPermissionsScreenLabels>(
    () => ({ ...DEFAULT_AGENT_PERMISSIONS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [autonomy, setAutonomy] = useAgentPermissionsControlledState<AgentAutonomyLevel>(
    props.autonomy,
    props.defaultAutonomy ?? model.autonomyLevel ?? "balanced",
    props.onChangeAutonomy,
  );
  const focus = useAgentPermissionsFocus(props, model.apps);
  const overrides = useAgentPermissionsOverrides(props);
  const autonomyOptions = useMemo(
    () => buildAgentAutonomyOptions(labels, model.autonomyOptions),
    [labels, model.autonomyOptions],
  );

  return {
    model,
    labels,
    autonomy,
    setAutonomy,
    autonomyOptions,
    ...focus,
    ...overrides,
    resolvedStatus: resolveDataStatus(props.status, isAgentPermissionsDataEmpty(adapted)),
  };
};

const AgentPermissionsScrollBody = <TSource,>({
  state,
  controlledRedLines,
  controlledPolicies,
  formatValue,
}: {
  state: ReturnType<typeof useAgentPermissionsState<TSource>>;
  controlledRedLines?: Readonly<Record<string, boolean>>;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  formatValue?: (val: number) => string;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={agentPermissionsScrollClass}
  >
    <AgentPermissionsMiddleGrid
      apps={state.model.apps}
      redLines={state.model.redLines}
      focusedAppId={state.focusedAppId}
      controlledRedLines={controlledRedLines}
      localRedLines={state.localRedLines}
      controlledPolicies={controlledPolicies}
      localPolicies={state.localPolicies}
      labels={state.labels}
      formatValue={formatValue}
      onToggleFocusApp={state.handleToggleFocusApp}
      onClearFocusApp={state.handleClearFocusApp}
      onToggleRedLine={state.handleToggleRedLine}
    />
    {state.visibleApps.length > 0 && (
      <AgentPermissionsMatrixSection
        apps={state.visibleApps}
        focusedAppName={state.focusedAppName}
        controlledPolicies={controlledPolicies}
        localPolicies={state.localPolicies}
        labels={state.labels}
        onChangeAppAction={state.handleChangeAppAction}
        onClearFocusApp={state.handleClearFocusApp}
      />
    )}
  </div>
);

const AgentPermissionsBody = <TSource,>({
  state,
  controlledRedLines,
  controlledPolicies,
  formatValue,
}: {
  state: ReturnType<typeof useAgentPermissionsState<TSource>>;
  controlledRedLines?: Readonly<Record<string, boolean>>;
  controlledPolicies?: Readonly<Record<string, Readonly<Record<string, AgentActionPolicy>>>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <AgentPermissionsAutonomyHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      workspaceName={state.model.workspaceName}
      autonomy={state.autonomy}
      options={state.autonomyOptions}
      labels={state.labels}
      onChangeAutonomy={state.setAutonomy}
    />
    <AgentPermissionsScrollBody
      state={state}
      controlledRedLines={controlledRedLines}
      controlledPolicies={controlledPolicies}
      formatValue={formatValue}
    />
  </div>
);

export const AgentPermissionsScreen = <TSource = AgentPermissionsScreenData,>(
  props: AgentPermissionsScreenProps<TSource>,
) => {
  const state = useAgentPermissionsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentPermissionsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-permissions-screen"
      className={cn(agentPermissionsRootVariants({ inShell }), !inShell && props.className)}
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
        className="flex min-h-full flex-1 flex-col"
      >
        <AgentPermissionsBody
          state={state}
          controlledRedLines={props.redLineStates}
          controlledPolicies={props.appActionPolicies}
          formatValue={props.formatValue}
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
