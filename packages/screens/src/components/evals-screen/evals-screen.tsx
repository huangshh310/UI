"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  collectInitialReviewMap,
  DEFAULT_EVALS_LABELS,
  filterEvalCases,
  isEvalsDataEmpty,
  resolveCasesForVersion,
  resolveDiffForVersion,
  stripEvalsProps,
  useEvalsControlledState,
} from "./evals-screen.a-model.js";
import { EvalsVersionChart } from "./evals-screen.b-versions.js";
import { EvalsPromptDiffSection } from "./evals-screen.c-diff.js";
import { EvalsCasesSection } from "./evals-screen.d-cases.js";
import { EvalsHeader, EvalsKpiGrid } from "./evals-screen.e-kpi.js";
import type {
  EvalCaseFilter,
  EvalReviewDecision,
  EvalReviewStatus,
  EvalsScreenData,
  EvalsScreenLabels,
  EvalsScreenProps,
  EvalTestCaseItem,
  EvalVersionItem,
} from "./evals-screen.types.js";
import { evalsRootVariants, evalsScrollClass } from "./evals-screen.variants.js";

const EMPTY_EVALS_DATA: EvalsScreenData = {
  versions: [],
  diffChanges: [],
  cases: [],
};

const useEvalsControls = <TSource,>(props: EvalsScreenProps<TSource>, model: EvalsScreenData) => {
  const initialVersionId =
    props.defaultSelectedVersionId ??
    model.defaultVersionId ??
    model.versions[model.versions.length - 1]?.id ??
    "";
  const [selectedVersionId, setSelectedVersionId] = useEvalsControlledState<string>(
    props.selectedVersionId,
    initialVersionId,
  );
  const [caseStatusFilter, setCaseStatusFilter] = useEvalsControlledState<EvalCaseFilter>(
    props.caseStatusFilter,
    props.defaultCaseStatusFilter ?? "all",
    props.onCaseStatusFilterChange,
  );
  const [internalReviews, setInternalReviews] = useState<Record<string, EvalReviewStatus>>(() =>
    collectInitialReviewMap(model.diffChanges, props.defaultReviewDecisions),
  );
  const activeVersion = useMemo(
    () =>
      model.versions.find((item) => item.id === selectedVersionId) ??
      model.versions[model.versions.length - 1] ??
      null,
    [model.versions, selectedVersionId],
  );
  return {
    activeVersion,
    activeVersionId: activeVersion?.id ?? "",
    setSelectedVersionId,
    caseStatusFilter,
    setCaseStatusFilter,
    reviewMap: props.reviewDecisions ?? internalReviews,
    setInternalReviews,
  };
};

const useEvalsActions = <TSource,>(
  props: EvalsScreenProps<TSource>,
  controls: ReturnType<typeof useEvalsControls<TSource>>,
) => {
  const handleSelectVersion = useCallback(
    (version: EvalVersionItem) => {
      controls.setSelectedVersionId(version.id);
      props.onSelectVersion?.(version);
    },
    [controls, props],
  );
  const handleRerunAll = useCallback(() => {
    if (controls.activeVersion) props.onRerunAll?.(controls.activeVersion);
  }, [controls.activeVersion, props]);
  const handleReviewChange = useCallback(
    (changeId: string, decision: EvalReviewDecision) => {
      if (props.reviewDecisions === undefined) {
        controls.setInternalReviews((prev) => ({ ...prev, [changeId]: decision }));
      }
      props.onReviewChange?.({ changeId, versionId: controls.activeVersionId, decision });
    },
    [controls, props],
  );
  const handleRerunCase = useCallback(
    (testCase: EvalTestCaseItem) => props.onRerunCase?.(testCase, controls.activeVersionId),
    [controls.activeVersionId, props],
  );
  return { handleSelectVersion, handleRerunAll, handleReviewChange, handleRerunCase };
};

const useEvalsState = <TSource,>(props: EvalsScreenProps<TSource>) => {
  const adapted = useAdaptedData<EvalsScreenData, TSource>(props);
  const model = useMemo<EvalsScreenData>(() => adapted ?? EMPTY_EVALS_DATA, [adapted]);
  const labels = useMemo<EvalsScreenLabels>(
    () => ({ ...DEFAULT_EVALS_LABELS, ...props.labels }),
    [props.labels],
  );
  const controls = useEvalsControls(props, model);
  const actions = useEvalsActions(props, controls);
  const versionDiffs = useMemo(
    () => resolveDiffForVersion(model.diffChanges, controls.activeVersionId),
    [controls.activeVersionId, model.diffChanges],
  );
  const versionCases = useMemo(
    () => resolveCasesForVersion(model.cases, controls.activeVersionId),
    [controls.activeVersionId, model.cases],
  );
  const visibleCases = useMemo(
    () => filterEvalCases(versionCases, controls.caseStatusFilter),
    [controls.caseStatusFilter, versionCases],
  );

  return {
    model,
    labels,
    ...controls,
    ...actions,
    versionDiffs,
    versionCases,
    visibleCases,
    resolvedStatus: resolveDataStatus(props.status, isEvalsDataEmpty(adapted)),
  };
};

const EvalsMainSplitRow = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useEvalsState<TSource>>;
  formatValue?: (val: number) => string;
}) => {
  const hasVersions = state.model.versions.length > 0;
  return (
    <div
      className={
        hasVersions
          ? "grid grid-cols-1 gap-4 @[960px]:grid-cols-[minmax(0,1.05fr)_minmax(0,1.25fr)]"
          : "grid grid-cols-1 gap-4"
      }
    >
      {hasVersions && (
        <EvalsVersionChart
          versions={state.model.versions}
          activeVersionId={state.activeVersionId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectVersion={state.handleSelectVersion}
        />
      )}
      <EvalsPromptDiffSection
        changes={state.versionDiffs}
        reviewMap={state.reviewMap}
        labels={state.labels}
        onReviewChange={state.handleReviewChange}
      />
    </div>
  );
};

const EvalsBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useEvalsState<TSource>>;
  formatValue?: (val: number) => string;
}) => (
  <div className="flex min-h-0 flex-1 flex-col">
    <EvalsHeader
      title={state.model.title}
      subtitle={state.model.subtitle}
      suiteName={state.model.suiteName}
      versions={state.model.versions}
      activeVersion={state.activeVersion}
      labels={state.labels}
      onSelectVersion={state.handleSelectVersion}
      onRerunAll={state.handleRerunAll}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={evalsScrollClass}
    >
      <EvalsKpiGrid
        activeVersion={state.activeVersion}
        cases={state.versionCases}
        diffCount={state.versionDiffs.length}
        labels={state.labels}
        formatValue={formatValue}
      />
      <EvalsMainSplitRow state={state} formatValue={formatValue} />
      <EvalsCasesSection
        allCases={state.versionCases}
        visibleCases={state.visibleCases}
        filter={state.caseStatusFilter}
        labels={state.labels}
        onChangeFilter={state.setCaseStatusFilter}
        onRerunCase={state.handleRerunCase}
      />
    </div>
  </div>
);

export const EvalsScreen = <TSource = EvalsScreenData,>(props: EvalsScreenProps<TSource>) => {
  const state = useEvalsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripEvalsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="evals-screen"
      className={cn(evalsRootVariants({ inShell }), !inShell && props.className)}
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
        <EvalsBody state={state} formatValue={props.formatValue} />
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
