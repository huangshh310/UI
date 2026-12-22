"use client";

/**
 * AgentChatProgressScreen：对话与内嵌执行进度面板并排工作台（分步清单、产物输出预览与分类上下文来源芯片）。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  DEFAULT_AGENT_CHAT_PROGRESS_LABELS,
  firstProgressItemId,
  isAgentChatProgressDataEmpty,
  stripProgressScreenProps,
  useProgressControlledState,
} from "./agent-chat-progress-screen.a-model.js";
import { ProgressChatPane } from "./agent-chat-progress-screen.b-chat.js";
import { ProgressRightPanel } from "./agent-chat-progress-screen.e-panel.js";
import type {
  AgentChatProgressData,
  AgentChatProgressMessage,
  AgentChatProgressRunStatus,
  AgentChatProgressScreenProps,
} from "./agent-chat-progress-screen.types.js";
import { agentChatProgressRootVariants } from "./agent-chat-progress-screen.variants.js";

const useProgressSelection = <TSource,>(
  props: AgentChatProgressScreenProps<TSource>,
  model: AgentChatProgressData,
) => {
  const [selectedStepId, setSelectedStepId] = useProgressControlledState(
    props.selectedStepId,
    props.defaultSelectedStepId ?? firstProgressItemId(model.steps),
    props.onSelectStep,
  );
  const [selectedArtifactId, setSelectedArtifactId] = useProgressControlledState(
    props.selectedArtifactId,
    props.defaultSelectedArtifactId ?? firstProgressItemId(model.artifacts),
    props.onSelectArtifact,
  );
  const [selectedContextId, setSelectedContextId] = useProgressControlledState(
    props.selectedContextId,
    props.defaultSelectedContextId ?? "",
    props.onSelectContextSource,
  );
  const [progressOpen, setProgressOpen] = useProgressControlledState(
    props.progressOpen,
    props.defaultProgressOpen ?? true,
    props.onProgressOpenChange,
  );
  return {
    selectedStepId,
    setSelectedStepId,
    selectedArtifactId,
    setSelectedArtifactId,
    selectedContextId,
    setSelectedContextId,
    progressOpen,
    setProgressOpen,
  };
};

const useProgressBindings = <TSource,>(props: AgentChatProgressScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentChatProgressData, TSource>(props);
  const model = useMemo<AgentChatProgressData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_CHAT_PROGRESS_LABELS, ...props.labels }),
    [props.labels],
  );
  const resolvedStatus = resolveDataStatus(props.status, isAgentChatProgressDataEmpty(adapted));
  const selection = useProgressSelection(props, model);
  const [composerValue, setComposerValue] = useState("");
  const [localMessages, setLocalMessages] = useState<AgentChatProgressMessage[]>([]);
  const messages = useMemo(
    () => [...(model.messages ?? []), ...localMessages],
    [model.messages, localMessages],
  );
  return {
    model,
    labels,
    resolvedStatus,
    messages,
    ...selection,
    composerValue,
    setComposerValue,
    setLocalMessages,
  };
};

type ProgressBindings = ReturnType<typeof useProgressBindings>;

const ProgressLeftChatColumn = <TSource,>({
  props,
  b,
  uid,
  runStatus,
}: {
  props: AgentChatProgressScreenProps<TSource>;
  b: ProgressBindings;
  uid: string;
  runStatus: AgentChatProgressRunStatus;
}) => {
  const handleSubmit = () => {
    const trimmed = b.composerValue.trim();
    if (!trimmed) return;
    b.setLocalMessages((prev) => [
      ...prev,
      { id: `local-msg-${prev.length + 1}`, role: "user", content: trimmed },
    ]);
    props.onSendMessage?.(trimmed);
    b.setComposerValue("");
  };
  return (
    <ProgressChatPane
      title={b.model.title ?? b.labels.assistantRoleLabel}
      subtitle={b.model.subtitle}
      runStatus={runStatus}
      elapsedLabel={b.model.elapsedLabel}
      messages={b.messages}
      suggestedPrompts={b.model.suggestedPrompts ?? []}
      selectedStepId={b.selectedStepId}
      progressOpen={b.progressOpen}
      composerValue={b.composerValue}
      regionAriaLabel={`${b.labels.chatRegionLabel} (${uid})`}
      labels={b.labels}
      onToggleProgress={() => b.setProgressOpen(!b.progressOpen)}
      onSelectStep={b.setSelectedStepId}
      onComposerChange={b.setComposerValue}
      onSubmit={handleSubmit}
      onStopRun={props.onStopRun}
    />
  );
};

const ProgressSplitContent = <TSource,>({
  props,
  b,
  uid,
}: {
  props: AgentChatProgressScreenProps<TSource>;
  b: ProgressBindings;
  uid: string;
}) => {
  const runStatus: AgentChatProgressRunStatus = b.model.runStatus ?? "running";
  return (
    <>
      <ProgressLeftChatColumn props={props} b={b} uid={uid} runStatus={runStatus} />
      {b.progressOpen && (
        <ProgressRightPanel
          model={b.model}
          runStatus={runStatus}
          selectedStepId={b.selectedStepId}
          selectedArtifactId={b.selectedArtifactId}
          selectedContextId={b.selectedContextId}
          panelAriaLabel={`${b.labels.progressPanelLabel} (${uid})`}
          labels={b.labels}
          formatValue={props.formatValue}
          onSelectStep={b.setSelectedStepId}
          onSelectArtifact={b.setSelectedArtifactId}
          onOpenArtifactLink={props.onOpenArtifactLink}
          onSelectContextSource={b.setSelectedContextId}
          onClose={() => b.setProgressOpen(false)}
        />
      )}
    </>
  );
};

export const AgentChatProgressScreen = <TSource = AgentChatProgressData,>(
  props: AgentChatProgressScreenProps<TSource>,
) => {
  const uid = useId();
  const b = useProgressBindings(props);
  const inShell = Boolean(props.shell);
  const domProps = stripProgressScreenProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-chat-progress-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentChatProgressRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
    >
      <DataState
        status={b.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={b.labels}
        className="flex h-full min-h-0 w-full min-w-0"
      >
        <ProgressSplitContent props={props} b={b} uid={uid} />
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
