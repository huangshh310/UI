"use client";

import { cn } from "@matt-ui/utils";
import { useCallback, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  buildDefaultPreviewMessages,
  buildInitialToneConfig,
  DEFAULT_ONBOARDING_TONE_LABELS,
  isOnboardingToneDataEmpty,
  resolveLengthOptions,
  resolveToneOptions,
  stripOnboardingToneProps,
  useOnboardingToneControlledState,
} from "./onboarding-tone-screen.a-model.js";
import { OnboardingToneFooter, OnboardingToneHeader } from "./onboarding-tone-screen.b-header.js";
import { OnboardingToneFormPanel } from "./onboarding-tone-screen.c-form.js";
import { OnboardingTonePreviewBox } from "./onboarding-tone-screen.d-preview.js";
import type {
  OnboardingToneConfig,
  OnboardingToneMessage,
  OnboardingToneScreenData,
  OnboardingToneScreenLabels,
  OnboardingToneScreenProps,
} from "./onboarding-tone-screen.types.js";
import {
  onboardingToneRootVariants,
  onboardingToneScrollClass,
} from "./onboarding-tone-screen.variants.js";

const useOnboardingToneMessages = (
  model: OnboardingToneScreenData,
  config: OnboardingToneConfig,
  onSendTestPrompt?: (prompt: string, config: OnboardingToneConfig) => void,
) => {
  const [messages, setMessages] = useState<readonly OnboardingToneMessage[]>(() =>
    buildDefaultPreviewMessages(model),
  );
  const [draftPrompt, setDraftPrompt] = useState("");

  const handleSendPrompt = useCallback(
    (prompt: string) => {
      const cleaned = prompt.trim();
      if (!cleaned) return;
      const turnId = `${Date.now()}-${messages.length + 1}`;
      setMessages((prev) => [
        ...prev,
        { id: `user-${turnId}`, role: "user", text: cleaned },
        {
          id: `assistant-${turnId}`,
          role: "assistant",
          text: "",
          prompt: cleaned,
          handoffSuggested: true,
        },
      ]);
      setDraftPrompt("");
      onSendTestPrompt?.(cleaned, config);
    },
    [config, messages.length, onSendTestPrompt],
  );

  const handleResetPreview = useCallback(() => {
    setMessages(buildDefaultPreviewMessages(model));
    setDraftPrompt("");
  }, [model]);

  return { messages, draftPrompt, setDraftPrompt, handleSendPrompt, handleResetPreview };
};

const useOnboardingToneConfigActions = <TSource,>(
  props: OnboardingToneScreenProps<TSource>,
  model: OnboardingToneScreenData,
  labels: OnboardingToneScreenLabels,
) => {
  const [config, setConfig] = useOnboardingToneControlledState<OnboardingToneConfig>(
    props.config,
    buildInitialToneConfig(model, props.defaultConfig),
    props.onChangeConfig,
  );
  const [errorMessage, setErrorMessage] = useState("");

  const handlePatchConfig = useCallback(
    (patch: Partial<OnboardingToneConfig>) => {
      if (patch.assistantName !== undefined && errorMessage) setErrorMessage("");
      setConfig({ ...config, ...patch });
    },
    [config, errorMessage, setConfig],
  );

  const handleContinue = useCallback(() => {
    const trimmedName = config.assistantName.trim();
    if (!trimmedName) {
      setErrorMessage(labels.assistantNameRequiredError);
      return;
    }
    setErrorMessage("");
    props.onContinue?.({ ...config, assistantName: trimmedName });
  }, [config, labels.assistantNameRequiredError, props]);

  return { config, errorMessage, handlePatchConfig, handleContinue };
};

const useOnboardingToneState = <TSource,>(props: OnboardingToneScreenProps<TSource>) => {
  const adapted = useAdaptedData<OnboardingToneScreenData, TSource>(props);
  const model = useMemo<OnboardingToneScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo<OnboardingToneScreenLabels>(
    () => ({ ...DEFAULT_ONBOARDING_TONE_LABELS, ...props.labels }),
    [props.labels],
  );
  const toneOptions = useMemo(
    () => resolveToneOptions(model.toneOptions, labels),
    [model.toneOptions, labels],
  );
  const lengthOptions = useMemo(
    () => resolveLengthOptions(model.lengthOptions, labels),
    [model.lengthOptions, labels],
  );
  const handoffTargets = useMemo(() => model.handoffTargets ?? [], [model.handoffTargets]);
  const actions = useOnboardingToneConfigActions(props, model, labels);
  const preview = useOnboardingToneMessages(model, actions.config, props.onSendTestPrompt);
  const currentToneLabel =
    toneOptions.find((item) => item.id === actions.config.tone)?.label ??
    labels.toneProfessionalLabel;
  const currentLengthLabel =
    lengthOptions.find((item) => item.id === actions.config.responseLength)?.label ??
    labels.lengthBalancedLabel;
  const currentHandoffTarget = handoffTargets.find(
    (item) => item.id === actions.config.handoffTargetId,
  );

  return {
    model,
    labels,
    toneOptions,
    lengthOptions,
    handoffTargets,
    ...actions,
    ...preview,
    currentToneLabel,
    currentLengthLabel,
    currentHandoffTarget,
    resolvedStatus: resolveDataStatus(props.status, isOnboardingToneDataEmpty(adapted)),
  };
};

const OnboardingToneLeftPane = <TSource,>({
  state,
  formatValue,
  onBack,
}: {
  state: ReturnType<typeof useOnboardingToneState<TSource>>;
  formatValue?: (value: number) => string;
  onBack?: () => void;
}) => (
  <section
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={cn(
      onboardingToneScrollClass,
      "border-b border-border/60 @[880px]:border-r @[880px]:border-b-0",
    )}
  >
    <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col gap-5">
      <OnboardingToneHeader
        title={state.model.title}
        subtitle={state.model.subtitle}
        stepNumber={state.model.stepNumber ?? 3}
        totalSteps={state.model.totalSteps ?? 4}
        steps={state.model.steps ?? []}
        labels={state.labels}
        formatValue={formatValue}
      />
      <OnboardingToneFormPanel
        config={state.config}
        toneOptions={state.toneOptions}
        lengthOptions={state.lengthOptions}
        handoffTargets={state.handoffTargets}
        labels={state.labels}
        onPatchConfig={state.handlePatchConfig}
      />
      <OnboardingToneFooter
        errorMessage={state.errorMessage}
        labels={state.labels}
        onBack={onBack}
        onContinue={state.handleContinue}
      />
    </div>
  </section>
);

const OnboardingToneBody = <TSource,>({
  state,
  formatValue,
  onBack,
}: {
  state: ReturnType<typeof useOnboardingToneState<TSource>>;
  formatValue?: (value: number) => string;
  onBack?: () => void;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 bg-card @[880px]:grid-cols-[minmax(360px,48%)_minmax(0,1fr)]">
    <OnboardingToneLeftPane state={state} formatValue={formatValue} onBack={onBack} />
    <section className="box-border flex min-h-0 min-w-0 flex-1 flex-col items-center justify-center bg-secondary/35 p-4 @[640px]:p-6 @[880px]:p-8">
      <OnboardingTonePreviewBox
        config={state.config}
        toneLabel={state.currentToneLabel}
        lengthLabel={state.currentLengthLabel}
        handoffTarget={state.currentHandoffTarget}
        messages={state.messages}
        previewReplies={state.model.previewReplies}
        samplePrompts={state.model.samplePrompts ?? []}
        draftPrompt={state.draftPrompt}
        labels={state.labels}
        onDraftPromptChange={state.setDraftPrompt}
        onSendPrompt={state.handleSendPrompt}
        onResetPreview={state.handleResetPreview}
      />
    </section>
  </div>
);

export const OnboardingToneScreen = <TSource = OnboardingToneScreenData,>(
  props: OnboardingToneScreenProps<TSource>,
) => {
  const state = useOnboardingToneState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripOnboardingToneProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="onboarding-tone-screen"
      className={cn(onboardingToneRootVariants({ inShell }), !inShell && props.className)}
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
        <OnboardingToneBody state={state} formatValue={props.formatValue} onBack={props.onBack} />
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
