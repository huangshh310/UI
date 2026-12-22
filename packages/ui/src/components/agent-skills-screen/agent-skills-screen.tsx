"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useId, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_AGENT_SKILLS_LABELS,
  filterAgentSkills,
  isAgentSkillsDataEmpty,
  isSkillEnabled,
  isSkillInstalled,
  stripAgentSkillsProps,
  useAgentSkillsControlledState,
} from "./agent-skills-screen.a-model.js";
import { AgentSkillsHeader } from "./agent-skills-screen.b-header.js";
import { AgentSkillsCatalog } from "./agent-skills-screen.c-catalog.js";
import { AgentSkillsDrawer } from "./agent-skills-screen.d-drawer.js";
import type {
  AgentSkillItem,
  AgentSkillsScreenData,
  AgentSkillsScreenLabels,
  AgentSkillsScreenProps,
  AgentSkillsTab,
} from "./agent-skills-screen.types.js";
import { agentSkillsRootVariants } from "./agent-skills-screen.variants.js";

const EMPTY_AGENT_SKILLS_DATA: AgentSkillsScreenData = {
  skills: [],
};

const useAgentSkillsMutations = <TSource,>(props: AgentSkillsScreenProps<TSource>) => {
  const [localEnabledMap, setLocalEnabledMap] = useState<Readonly<Record<string, boolean>>>(() =>
    Object.create(null),
  );
  const [localInstalledIds, setLocalInstalledIds] = useState<readonly string[]>([]);

  const handleToggleSkill = useCallback(
    (skill: AgentSkillItem, nextEnabled: boolean) => {
      if (props.enabledMap === undefined) {
        setLocalEnabledMap((prev) => ({ ...prev, [skill.id]: nextEnabled }));
      }
      props.onToggleSkill?.(skill, nextEnabled);
    },
    [props],
  );

  const handleInstallSkill = useCallback(
    (skill: AgentSkillItem) => {
      if (props.installedIds === undefined) {
        setLocalInstalledIds((prev) => (prev.includes(skill.id) ? prev : [...prev, skill.id]));
        setLocalEnabledMap((prev) => ({ ...prev, [skill.id]: true }));
      }
      props.onInstallSkill?.(skill);
    },
    [props],
  );

  return { localEnabledMap, localInstalledIds, handleToggleSkill, handleInstallSkill };
};

const useAgentSkillsDerived = (
  skills: readonly AgentSkillItem[],
  activeTab: AgentSkillsTab,
  searchQuery: string,
  selectedSkillId: string | null,
  controlledInstalledIds?: readonly string[],
  localInstalledIds?: readonly string[],
  controlledEnabledMap?: Readonly<Record<string, boolean>>,
  localEnabledMap?: Readonly<Record<string, boolean>>,
) => {
  const installedCount = useMemo(
    () =>
      skills.filter((skill) => isSkillInstalled(skill, controlledInstalledIds, localInstalledIds))
        .length,
    [controlledInstalledIds, localInstalledIds, skills],
  );
  const enabledCount = useMemo(
    () =>
      skills.filter(
        (skill) =>
          isSkillInstalled(skill, controlledInstalledIds, localInstalledIds) &&
          isSkillEnabled(skill, controlledEnabledMap, localEnabledMap),
      ).length,
    [controlledEnabledMap, controlledInstalledIds, localEnabledMap, localInstalledIds, skills],
  );
  const discoverCount = useMemo(() => skills.filter((skill) => !skill.installed).length, [skills]);
  const visibleSkills = useMemo(
    () =>
      filterAgentSkills(skills, activeTab, searchQuery, controlledInstalledIds, localInstalledIds),
    [activeTab, controlledInstalledIds, localInstalledIds, searchQuery, skills],
  );
  const selectedSkill = useMemo(
    () => (selectedSkillId ? (skills.find((item) => item.id === selectedSkillId) ?? null) : null),
    [selectedSkillId, skills],
  );
  return { installedCount, enabledCount, discoverCount, visibleSkills, selectedSkill };
};

const useAgentSkillsControls = <TSource,>(props: AgentSkillsScreenProps<TSource>) => {
  const [activeTab, setActiveTab] = useAgentSkillsControlledState<AgentSkillsTab>(
    props.activeTab,
    props.defaultActiveTab ?? "installed",
    props.onTabChange,
  );
  const [searchQuery, setSearchQuery] = useAgentSkillsControlledState<string>(
    props.searchQuery,
    props.defaultSearchQuery ?? "",
    props.onSearchChange,
  );
  const [selectedSkillId, setSelectedSkillId] = useAgentSkillsControlledState<string | null>(
    props.selectedSkillId,
    props.defaultSelectedSkillId ?? null,
  );
  return {
    activeTab,
    setActiveTab,
    searchQuery,
    setSearchQuery,
    selectedSkillId,
    setSelectedSkillId,
  };
};

const useAgentSkillsState = <TSource,>(props: AgentSkillsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentSkillsScreenData, TSource>(props);
  const model = useMemo<AgentSkillsScreenData>(() => adapted ?? EMPTY_AGENT_SKILLS_DATA, [adapted]);
  const labels = useMemo<AgentSkillsScreenLabels>(
    () => ({ ...DEFAULT_AGENT_SKILLS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useAgentSkillsControls(props);
  const mutations = useAgentSkillsMutations(props);
  const derived = useAgentSkillsDerived(
    model.skills,
    controls.activeTab,
    controls.searchQuery,
    controls.selectedSkillId,
    props.installedIds,
    mutations.localInstalledIds,
    props.enabledMap,
    mutations.localEnabledMap,
  );
  const handleSelectSkill = useCallback(
    (skill: AgentSkillItem | null) => {
      controls.setSelectedSkillId(skill ? skill.id : null);
      props.onSelectSkill?.(skill);
    },
    [controls, props],
  );
  return {
    model,
    labels,
    ...controls,
    handleSelectSkill,
    ...derived,
    ...mutations,
    resolvedStatus: resolveDataStatus(props.status, isAgentSkillsDataEmpty(adapted)),
  };
};

const AgentSkillsSplitWorkspace = <TSource,>({
  panelId,
  state,
  controlledInstalledIds,
  controlledEnabledMap,
  formatValue,
}: {
  panelId: string;
  state: ReturnType<typeof useAgentSkillsState<TSource>>;
  controlledInstalledIds?: readonly string[];
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  formatValue?: (val: number) => string;
}) => {
  const drawerInstalled = state.selectedSkill
    ? isSkillInstalled(state.selectedSkill, controlledInstalledIds, state.localInstalledIds)
    : false;
  const drawerEnabled = state.selectedSkill
    ? isSkillEnabled(state.selectedSkill, controlledEnabledMap, state.localEnabledMap)
    : false;

  return (
    <div className="flex min-h-0 flex-1 flex-col @[920px]:flex-row">
      <AgentSkillsCatalog
        panelId={panelId}
        activeTab={state.activeTab}
        skills={state.visibleSkills}
        selectedSkillId={state.selectedSkillId}
        controlledInstalledIds={controlledInstalledIds}
        localInstalledIds={state.localInstalledIds}
        controlledEnabledMap={controlledEnabledMap}
        localEnabledMap={state.localEnabledMap}
        labels={state.labels}
        formatValue={formatValue}
        onSelectSkill={state.handleSelectSkill}
        onToggleSkill={state.handleToggleSkill}
        onInstallSkill={state.handleInstallSkill}
      />
      <AgentSkillsDrawer
        skill={state.selectedSkill}
        installed={drawerInstalled}
        enabled={drawerEnabled}
        labels={state.labels}
        onClose={() => state.handleSelectSkill(null)}
        onToggleSkill={state.handleToggleSkill}
        onInstallSkill={state.handleInstallSkill}
      />
    </div>
  );
};

const AgentSkillsBody = <TSource,>({
  state,
  controlledInstalledIds,
  controlledEnabledMap,
  formatValue,
}: {
  state: ReturnType<typeof useAgentSkillsState<TSource>>;
  controlledInstalledIds?: readonly string[];
  controlledEnabledMap?: Readonly<Record<string, boolean>>;
  formatValue?: (val: number) => string;
}) => {
  const panelId = useId();
  return (
    <div className="relative flex min-h-0 flex-1 flex-col">
      <AgentSkillsHeader
        title={state.model.title}
        subtitle={state.model.subtitle}
        workspaceName={state.model.workspaceName}
        activeTab={state.activeTab}
        installedCount={state.installedCount}
        enabledCount={state.enabledCount}
        discoverCount={state.discoverCount}
        searchQuery={state.searchQuery}
        panelId={panelId}
        labels={state.labels}
        formatValue={formatValue}
        onTabChange={state.setActiveTab}
        onSearchChange={state.setSearchQuery}
      />
      <AgentSkillsSplitWorkspace
        panelId={panelId}
        state={state}
        controlledInstalledIds={controlledInstalledIds}
        controlledEnabledMap={controlledEnabledMap}
        formatValue={formatValue}
      />
    </div>
  );
};

export const AgentSkillsScreen = <TSource = AgentSkillsScreenData,>(
  props: AgentSkillsScreenProps<TSource>,
) => {
  const state = useAgentSkillsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentSkillsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-skills-screen"
      className={cn(agentSkillsRootVariants({ inShell }), !inShell && props.className)}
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
        <AgentSkillsBody
          state={state}
          controlledInstalledIds={props.installedIds}
          controlledEnabledMap={props.enabledMap}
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
