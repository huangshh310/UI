"use client";

import { cn } from "@matt-ui/utils";
import { ChevronRight, Compass } from "lucide-react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "@matt-ui/ui/data-state";
import {
  formatOnboardingNumber,
  ONBOARDING_STEP_ORDER,
  stripOnboardingProps,
} from "./onboarding-screen.a-model.js";
import { OnboardingRail } from "./onboarding-screen.b-rail.js";
import {
  OnboardingToolsStep,
  OnboardingWorkspaceStep,
} from "./onboarding-screen.c-workspace-tools.js";
import { OnboardingFooterBar, OnboardingMembersStep } from "./onboarding-screen.d-members.js";
import { OnboardingAgentStep } from "./onboarding-screen.e-agent.js";
import { useOnboardingScreenState } from "./onboarding-screen.f-state.js";
import type { OnboardingScreenData, OnboardingScreenProps } from "./onboarding-screen.types.js";
import {
  onboardingHeaderClass,
  onboardingRootVariants,
  onboardingScrollClass,
} from "./onboarding-screen.variants.js";

const OnboardingSecondarySteps = <TSource,>({
  s,
}: {
  s: ReturnType<typeof useOnboardingScreenState<TSource>>;
}) => {
  if (s.activeStep === "members") {
    return (
      <OnboardingMembersStep
        members={s.members}
        roles={s.memberRoles}
        emailInput={s.memberEmail}
        selectedRole={s.memberRole}
        errorMessage={s.memberError}
        labels={s.labels}
        onEmailChange={(val) => {
          s.setMemberEmail(val);
          if (s.memberError) s.setMemberError("");
        }}
        onRoleChange={s.setMemberRole}
        onInvite={s.handleInviteMember}
        onRemoveMember={s.handleRemoveMember}
      />
    );
  }
  return (
    <OnboardingAgentStep
      draft={s.agentDraft}
      roles={s.agentRoles}
      agentCreated={s.agentCreated}
      errorMessage={s.agentError}
      labels={s.labels}
      onChangeDraft={(next) => {
        s.setAgentDraft(next);
        if (s.agentError) s.setAgentError("");
      }}
      onCreateAgent={s.handleCreateAgent}
    />
  );
};

const OnboardingStepContent = <TSource,>({
  s,
  formatValue,
}: {
  s: ReturnType<typeof useOnboardingScreenState<TSource>>;
  formatValue?: (value: number) => string;
}) => {
  if (s.activeStep === "workspace") {
    return (
      <OnboardingWorkspaceStep
        draft={s.workspaceDraft}
        teamSizes={s.teamSizes}
        errorMessage={s.workspaceError}
        labels={s.labels}
        onChangeDraft={(next) => {
          s.setWorkspaceDraft(next);
          if (s.workspaceError) s.setWorkspaceError("");
        }}
        onSubmit={s.handleSaveWorkspace}
      />
    );
  }
  if (s.activeStep === "tools") {
    return (
      <OnboardingToolsStep
        tools={s.resolvedTools}
        labels={s.labels}
        formatValue={formatValue}
        onToggleTool={s.handleToggleTool}
      />
    );
  }
  return <OnboardingSecondarySteps s={s} />;
};

const OnboardingTopBar = ({
  title,
  activeStepTitle,
  stepIndex,
  totalSteps,
  stepCounter,
  formatValue,
}: {
  title: string;
  activeStepTitle?: string;
  stepIndex: number;
  totalSteps: number;
  stepCounter: (current: string, total: string) => string;
  formatValue?: (value: number) => string;
}) => (
  <header data-slot="onboarding-header" className={onboardingHeaderClass}>
    <div className="flex min-w-0 items-center gap-1.5">
      <div className="flex min-w-0 items-center gap-1.5 rounded-md bg-card px-2 py-0.5 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <Compass className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-[12px] font-semibold text-foreground">{title}</h2>
      </div>
      {activeStepTitle && (
        <>
          <ChevronRight className="size-3 shrink-0 text-muted-foreground/70" aria-hidden="true" />
          <span className="truncate text-xs text-muted-foreground">{activeStepTitle}</span>
        </>
      )}
    </div>
    <span className="inline-flex h-6 shrink-0 items-center rounded-[5px] bg-secondary/70 px-2 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
      {stepCounter(
        formatOnboardingNumber(stepIndex + 1, formatValue),
        formatOnboardingNumber(totalSteps, formatValue),
      )}
    </span>
  </header>
);

const OnboardingMainContent = <TSource,>({
  state,
  stepIndex,
  formatValue,
  onPrev,
  onNext,
}: {
  state: ReturnType<typeof useOnboardingScreenState<TSource>>;
  stepIndex: number;
  formatValue?: (value: number) => string;
  onPrev: () => void;
  onNext: () => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={onboardingScrollClass}
  >
    <div className="mx-auto grid w-full max-w-[912px] flex-1 grid-cols-1 gap-8 px-5 py-6 @[820px]:grid-cols-[240px_minmax(0,600px)] @[820px]:justify-between @[820px]:px-6 @[820px]:py-10">
      <OnboardingRail
        subtitle={state.model.subtitle}
        steps={state.steps}
        checklist={state.checklist}
        activeStep={state.activeStep}
        completedStepSet={state.completedStepSet}
        labels={state.labels}
        formatValue={formatValue}
        onSelectStep={state.setActiveStep}
      />
      <div className="flex min-w-0 flex-col gap-6">
        <OnboardingStepContent s={state} formatValue={formatValue} />
        <OnboardingFooterBar
          stepIndex={stepIndex}
          totalSteps={ONBOARDING_STEP_ORDER.length}
          labels={state.labels}
          formatValue={formatValue}
          onPrev={onPrev}
          onNext={onNext}
          onFinish={state.handleFinish}
        />
      </div>
    </div>
  </div>
);

const OnboardingBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useOnboardingScreenState<TSource>>;
  formatValue?: (value: number) => string;
}) => {
  const stepIndex = ONBOARDING_STEP_ORDER.indexOf(state.activeStep);
  const activeStepItem = state.steps.find((item) => item.id === state.activeStep);
  const goByOffset = (delta: number) => {
    const idx = Math.max(0, Math.min(ONBOARDING_STEP_ORDER.length - 1, stepIndex + delta));
    const targetId = ONBOARDING_STEP_ORDER[idx];
    if (targetId) state.setActiveStep(targetId);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col bg-card">
      <OnboardingTopBar
        title={state.model.title ?? state.labels.defaultTitle}
        activeStepTitle={activeStepItem?.title}
        stepIndex={stepIndex}
        totalSteps={ONBOARDING_STEP_ORDER.length}
        stepCounter={state.labels.stepCounter}
        formatValue={formatValue}
      />
      <OnboardingMainContent
        state={state}
        stepIndex={stepIndex}
        formatValue={formatValue}
        onPrev={() => goByOffset(-1)}
        onNext={() => goByOffset(1)}
      />
    </div>
  );
};

export const OnboardingScreen = <TSource = OnboardingScreenData,>(
  props: OnboardingScreenProps<TSource>,
) => {
  const s = useOnboardingScreenState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-screen"
      className={cn(onboardingRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={s.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.labels}
        className="flex min-h-0 flex-1 flex-col"
      >
        <OnboardingBody state={s} formatValue={props.formatValue} />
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
