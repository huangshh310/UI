"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  buildReadyLaunchPayload,
  DEFAULT_ONBOARDING_READY_LABELS,
  deriveReadyChecks,
  isOnboardingReadyDataEmpty,
  stripOnboardingReadyProps,
  summarizeReadyChecks,
  useOnboardingReadyControlledState,
} from "./onboarding-ready-screen.a-model.js";
import { OnboardingReadyHeader } from "./onboarding-ready-screen.b-header.js";
import { OnboardingReadySummaryGrid } from "./onboarding-ready-screen.c-cards.js";
import {
  OnboardingReadyCheckBar,
  OnboardingReadyLaunchFooter,
} from "./onboarding-ready-screen.d-launch.js";
import type {
  OnboardingReadyScreenData,
  OnboardingReadyScreenLabels,
  OnboardingReadyScreenProps,
} from "./onboarding-ready-screen.types.js";
import {
  onboardingReadyRootVariants,
  onboardingReadyScrollClass,
} from "./onboarding-ready-screen.variants.js";

const useOnboardingReadyState = <TSource,>(props: OnboardingReadyScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingReadyScreenData, TSource>(props);
  const model = useMemo<OnboardingReadyScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingReadyScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_READY_LABELS, ...props.labels }),
    [props.labels],
  );
  const checks = useMemo(() => deriveReadyChecks(model, labels), [model, labels]);
  const stats = useMemo(() => summarizeReadyChecks(checks), [checks]);
  const [launched, setLaunched] = useOnboardingReadyControlledState<boolean>(
    props.launched,
    props.defaultLaunched ?? false,
  );

  const handleLaunch = useCallback(() => {
    if (stats.failed > 0) return;
    setLaunched(true);
    props.onLaunchAssistant?.(buildReadyLaunchPayload(model, stats));
  }, [model, props, setLaunched, stats]);

  return {
    model,
    labels,
    checks,
    stats,
    launched,
    handleLaunch,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingReadyDataEmpty(adapted)),
  };
};

const OnboardingReadyPreviewPane = <TSource,>({
  state,
  formatValue,
  onEditSection,
}: {
  state: ReturnType<typeof useOnboardingReadyState<TSource>>;
  formatValue?: (value: number) => string;
  onEditSection?: OnboardingReadyScreenProps<TSource>["onEditSection"];
}) => (
  <section
    data-slot="onboarding-ready-preview-pane"
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className="box-border flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto bg-secondary/35 p-5 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring @[880px]:p-8"
  >
    <div className="mx-auto flex w-full max-w-2xl flex-1 flex-col justify-center">
      <OnboardingReadySummaryGrid
        sources={state.model.sources ?? []}
        brand={state.model.brand}
        tone={state.model.tone}
        handoff={state.model.handoff}
        labels={state.labels}
        formatValue={formatValue}
        onEditSection={onEditSection}
      />
    </div>
  </section>
);

const OnboardingReadyLeftPane = <TSource,>({
  state,
  formatValue,
  onEditSection,
  onBack,
}: {
  state: ReturnType<typeof useOnboardingReadyState<TSource>>;
  formatValue?: (value: number) => string;
  onEditSection?: OnboardingReadyScreenProps<TSource>["onEditSection"];
  onBack?: () => void;
}) => (
  <section
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={cn(
      onboardingReadyScrollClass,
      "border-b border-border/60 @[880px]:border-r @[880px]:border-b-0",
    )}
  >
    <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-5">
      <OnboardingReadyHeader
        title={state.model.title}
        subtitle={state.model.subtitle}
        stepNumber={state.model.stepNumber ?? 4}
        totalSteps={state.model.totalSteps ?? 4}
        steps={state.model.steps ?? []}
        allPassed={state.stats.failed === 0 && state.stats.warnings === 0}
        labels={state.labels}
        formatValue={formatValue}
      />
      <OnboardingReadyCheckBar
        checks={state.checks}
        stats={state.stats}
        labels={state.labels}
        formatValue={formatValue}
        onEditSection={onEditSection}
      />
      <OnboardingReadyLaunchFooter
        hasBlockingFailure={state.stats.failed > 0}
        launched={state.launched}
        labels={state.labels}
        onBack={onBack}
        onLaunch={state.handleLaunch}
      />
    </div>
  </section>
);

const OnboardingReadyBody = <TSource,>({
  state,
  formatValue,
  onEditSection,
  onBack,
}: {
  state: ReturnType<typeof useOnboardingReadyState<TSource>>;
  formatValue?: (value: number) => string;
  onEditSection?: OnboardingReadyScreenProps<TSource>["onEditSection"];
  onBack?: () => void;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 bg-card @[880px]:grid-cols-[minmax(360px,46%)_minmax(0,1fr)]">
    <OnboardingReadyLeftPane
      state={state}
      formatValue={formatValue}
      onEditSection={onEditSection}
      onBack={onBack}
    />
    <OnboardingReadyPreviewPane
      state={state}
      formatValue={formatValue}
      onEditSection={onEditSection}
    />
  </div>
);

export const OnboardingReadyScreen = <TSource = OnboardingReadyScreenData,>(
  props: OnboardingReadyScreenProps<TSource>,
) => {
  const state = useOnboardingReadyState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingReadyProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-ready-screen"
      className={cn(onboardingReadyRootVariants({ inShell }), !inShell && props.className)}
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
        <OnboardingReadyBody
          state={state}
          formatValue={props.formatValue}
          onEditSection={props.onEditSection}
          onBack={props.onBack}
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
