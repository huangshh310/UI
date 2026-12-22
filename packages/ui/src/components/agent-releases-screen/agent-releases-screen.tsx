"use client";

/**
 * AgentReleasesScreen：智能体灰度发布与版本对比工作台。
 * 顶部提供历史版本切换与灰度阶段推进/回滚条，中部并排对比核心运行指标与质量发布门禁检查卡，
 * 底部展示行级 Prompt Diff 差异对照。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  applyReleaseRuntimeOverride,
  DEFAULT_AGENT_RELEASES_LABELS,
  isAgentReleasesDataEmpty,
  nextGateStatusFromAction,
  stripAgentReleasesProps,
  useReleasesControlledState,
  type ReleaseRuntimeOverride,
} from "./agent-releases-screen.a-model.js";
import { ReleasesHeaderBar, ReleasesRolloutSection } from "./agent-releases-screen.b-rollout.js";
import { ReleasesGatesSection, ReleasesMetricsSection } from "./agent-releases-screen.c-compare.js";
import { ReleasesPromptDiffSection } from "./agent-releases-screen.d-diff.js";
import type {
  AgentReleaseGate,
  AgentReleaseGateAction,
  AgentReleaseRecord,
  AgentReleasesData,
  AgentReleasesScreenProps,
  AgentReleaseStage,
} from "./agent-releases-screen.types.js";
import {
  agentReleasesRootVariants,
  agentReleasesScrollAreaClass,
} from "./agent-releases-screen.variants.js";

const EMPTY_RELEASES_DATA: AgentReleasesData = {
  title: "",
  releases: [],
};

const useReleasesState = <TSource,>(props: AgentReleasesScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentReleasesData, TSource>(props);
  const model = adapted ?? EMPTY_RELEASES_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_RELEASES_LABELS, ...props.labels }),
    [props.labels],
  );
  const [selectedReleaseId, setSelectedReleaseId] = useReleasesControlledState(
    props.selectedReleaseId,
    props.defaultSelectedReleaseId ?? model.releases[0]?.id ?? "",
    props.onSelectRelease,
  );
  const [overrides, setOverrides] = useState<Record<string, ReleaseRuntimeOverride>>({});
  const effectiveReleases = useMemo(
    () =>
      model.releases.map((release) =>
        applyReleaseRuntimeOverride(
          release,
          Object.hasOwn(overrides, release.id) ? overrides[release.id] : undefined,
        ),
      ),
    [model.releases, overrides],
  );
  const activeRelease = useMemo(
    () =>
      effectiveReleases.find((release) => release.id === selectedReleaseId) ?? effectiveReleases[0],
    [effectiveReleases, selectedReleaseId],
  );

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentReleasesDataEmpty(adapted)),
    effectiveReleases,
    activeRelease,
    setSelectedReleaseId,
    setOverrides,
  };
};

interface ReleasesWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useReleasesState>;
  formatValue?: (value: number) => string;
  onPromoteRelease?: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => void;
  onRollbackRelease?: (release: AgentReleaseRecord) => void;
  onReviewGate?: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => void;
}

const updatePromoteOverride = (
  prev: Record<string, ReleaseRuntimeOverride>,
  release: AgentReleaseRecord,
): Record<string, ReleaseRuntimeOverride> => {
  const nextIdx = Math.min(release.stages.length - 1, release.currentStageIndex + 1);
  return {
    ...prev,
    [release.id]: {
      gateStatuses: prev[release.id]?.gateStatuses ?? {},
      stageIndex: nextIdx,
      status: nextIdx >= release.stages.length - 1 ? "promoted" : "rolling",
    },
  };
};

const updateRollbackOverride = (
  prev: Record<string, ReleaseRuntimeOverride>,
  release: AgentReleaseRecord,
): Record<string, ReleaseRuntimeOverride> => ({
  ...prev,
  [release.id]: {
    gateStatuses: prev[release.id]?.gateStatuses ?? {},
    stageIndex: prev[release.id]?.stageIndex ?? release.currentStageIndex,
    status: "rolled_back",
  },
});

const updateGateOverride = (
  prev: Record<string, ReleaseRuntimeOverride>,
  release: AgentReleaseRecord,
  gateId: string,
  action: AgentReleaseGateAction,
): Record<string, ReleaseRuntimeOverride> => ({
  ...prev,
  [release.id]: {
    ...prev[release.id],
    gateStatuses: {
      ...prev[release.id]?.gateStatuses,
      [gateId]: nextGateStatusFromAction(action),
    },
  },
});

const useReleasesActions = (p: ReleasesWorkspaceProps) => ({
  handlePromote: (release: AgentReleaseRecord, nextStage: AgentReleaseStage) => {
    p.state.setOverrides((prev) => updatePromoteOverride(prev, release));
    p.onPromoteRelease?.(release, nextStage);
  },
  handleRollback: (release: AgentReleaseRecord) => {
    p.state.setOverrides((prev) => updateRollbackOverride(prev, release));
    p.onRollbackRelease?.(release);
  },
  handleReviewGate: (
    release: AgentReleaseRecord,
    gate: AgentReleaseGate,
    action: AgentReleaseGateAction,
  ) => {
    p.state.setOverrides((prev) => updateGateOverride(prev, release, gate.id, action));
    p.onReviewGate?.(release, gate, action);
  },
});

const ReleasesBodyGrid = ({
  uid,
  release,
  labels,
  formatValue,
  actions,
}: {
  uid: string;
  release: AgentReleaseRecord;
  labels: ReturnType<typeof useReleasesState>["labels"];
  formatValue?: (value: number) => string;
  actions: ReturnType<typeof useReleasesActions>;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={`${agentReleasesScrollAreaClass} flex flex-col gap-4 bg-background p-4`}
  >
    <ReleasesRolloutSection
      regionLabel={`${labels.rolloutRegionLabel} (${uid})`}
      release={release}
      labels={labels}
      formatValue={formatValue}
      onPromoteRelease={actions.handlePromote}
      onRollbackRelease={actions.handleRollback}
    />
    <div className="grid grid-cols-1 gap-4 @[940px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <ReleasesMetricsSection
        regionLabel={`${labels.metricsRegionLabel} (${uid})`}
        release={release}
        labels={labels}
        formatValue={formatValue}
      />
      <ReleasesGatesSection
        regionLabel={`${labels.gatesRegionLabel} (${uid})`}
        release={release}
        labels={labels}
        formatValue={formatValue}
        onReviewGate={actions.handleReviewGate}
      />
    </div>
    <ReleasesPromptDiffSection
      regionLabel={`${labels.diffRegionLabel} (${uid})`}
      release={release}
      labels={labels}
      formatValue={formatValue}
    />
  </div>
);

const ReleasesWorkspace = (props: ReleasesWorkspaceProps) => {
  const actions = useReleasesActions(props);
  const activeRelease = props.state.activeRelease;
  if (!activeRelease) return null;

  return (
    <>
      <ReleasesHeaderBar
        title={props.state.model.title}
        subtitle={props.state.model.subtitle}
        agentName={props.state.model.agentName}
        releases={props.state.effectiveReleases}
        activeRelease={activeRelease}
        labels={props.state.labels}
        onSelectRelease={props.state.setSelectedReleaseId}
      />
      <ReleasesBodyGrid
        uid={props.uid}
        release={activeRelease}
        labels={props.state.labels}
        formatValue={props.formatValue}
        actions={actions}
      />
    </>
  );
};

const wrapReleasesShell = <TSource,>(
  props: AgentReleasesScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentReleasesScreen = <TSource = AgentReleasesData,>(
  props: AgentReleasesScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useReleasesState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentReleasesProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-releases-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentReleasesRootVariants({ inShell }), !inShell && props.className)}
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
        <ReleasesWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onPromoteRelease={props.onPromoteRelease}
          onRollbackRelease={props.onRollbackRelease}
          onReviewGate={props.onReviewGate}
        />
      </DataState>
    </div>
  );

  return wrapReleasesShell(props, domProps, screenNode);
};
