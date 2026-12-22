"use client";

import { cn } from "@matt-ui/utils";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState } from "../data-state/index.js";
import { ONBOARDING_STEP_ORDER, stripOnboardingProps } from "./onboarding-screen.a-model.js";
import { OnboardingRail } from "./onboarding-screen.b-rail.js";
import {
  OnboardingToolsStep,
  OnboardingWorkspaceStep,
} from "./onboarding-screen.c-workspace-tools.js";
import { OnboardingFooterBar, OnboardingMembersStep } from "./onboarding-screen.d-members.js";
import { OnboardingAgentStep } from "./onboarding-screen.e-agent.js";
import { useOnboardingScreenState } from "./onboarding-screen.f-state.js";
import type { OnboardingScreenData, OnboardingScreenProps } from "./onboarding-screen.types.js";
import { onboardingRootVariants, onboardingScrollClass } from "./onboarding-screen.variants.js";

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

const OnboardingBody = <TSource,>({
  state,
  formatValue,
}: {
  state: ReturnType<typeof useOnboardingScreenState<TSource>>;
  formatValue?: (value: number) => string;
}) => {
  const stepIndex = ONBOARDING_STEP_ORDER.indexOf(state.activeStep);
  const handlePrev = () => {
    const prevId = ONBOARDING_STEP_ORDER[Math.max(0, stepIndex - 1)];
    if (prevId) state.setActiveStep(prevId);
  };
  const handleNext = () => {
    const nextId = ONBOARDING_STEP_ORDER[Math.min(ONBOARDING_STEP_ORDER.length - 1, stepIndex + 1)];
    if (nextId) state.setActiveStep(nextId);
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col @[820px]:flex-row">
      <OnboardingRail
        title={state.model.title}
        subtitle={state.model.subtitle}
        steps={state.steps}
        checklist={state.checklist}
        activeStep={state.activeStep}
        completedStepSet={state.completedStepSet}
        labels={state.labels}
        formatValue={formatValue}
        onSelectStep={state.setActiveStep}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={onboardingScrollClass}
      >
        <div className="mx-auto flex min-h-full w-full max-w-3xl flex-1 flex-col gap-6 p-5 @[820px]:p-8">
          <OnboardingStepContent s={state} formatValue={formatValue} />
          <OnboardingFooterBar
            stepIndex={stepIndex}
            totalSteps={ONBOARDING_STEP_ORDER.length}
            labels={state.labels}
            formatValue={formatValue}
            onPrev={handlePrev}
            onNext={handleNext}
            onFinish={state.handleFinish}
          />
        </div>
      </div>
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
        className="flex min-h-full flex-1 flex-col"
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
