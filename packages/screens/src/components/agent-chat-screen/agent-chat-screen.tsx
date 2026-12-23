"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef, useState, type ReactNode, type RefObject } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  buildInitialBriefValues,
  DEFAULT_AGENT_CHAT_LABELS,
  findMissingBriefField,
  isAgentChatDataEmpty,
  isBriefDirty,
  stripAgentChatProps,
  useAgentControlledState,
} from "./agent-chat-screen.a-model.js";
import { AgentThreadPane } from "./agent-chat-screen.b-thread.js";
import { AgentSubagentsPanel } from "./agent-chat-screen.c-subagents.js";
import { AgentBriefForm } from "./agent-chat-screen.e-brief.js";
import type {
  AgentBriefValue,
  AgentBriefValues,
  AgentChatMessage,
  AgentChatScreenData,
  AgentChatScreenLabels,
  AgentChatScreenProps,
  AgentWorkerItem,
} from "./agent-chat-screen.types.js";
import { agentChatRootVariants, agentChatScrollClass } from "./agent-chat-screen.variants.js";

const mergeAgentChatLabels = (custom?: Partial<AgentChatScreenLabels>): AgentChatScreenLabels => ({
  ...DEFAULT_AGENT_CHAT_LABELS,
  ...custom,
  statusLabels: {
    ...DEFAULT_AGENT_CHAT_LABELS.statusLabels,
    ...custom?.statusLabels,
  },
});

const collectUniqueArtifacts = (messages: readonly AgentChatMessage[]): readonly string[] => {
  const seen = new Set<string>();
  const list: string[] = [];
  for (const msg of messages) {
    for (const file of msg.artifacts ?? []) {
      if (!seen.has(file)) {
        seen.add(file);
        list.push(file);
      }
    }
  }
  return list;
};

const useAgentBriefController = <TSource,>(
  props: AgentChatScreenProps<TSource>,
  model: AgentChatScreenData,
  requiredError: (fieldLabel: string) => string,
) => {
  const initialValues = useMemo(
    () => props.defaultBriefValues ?? buildInitialBriefValues(model.brief?.fields),
    [props.defaultBriefValues, model.brief?.fields],
  );
  const [internalValues, setInternalValues] = useState<AgentBriefValues>(initialValues);
  const [syncedBaseline, setSyncedBaseline] = useState<AgentBriefValues>(initialValues);
  const [errorMessage, setErrorMessage] = useState("");
  const values = props.briefValues ?? internalValues;
  const fields = model.brief?.fields ?? [];
  const dirty = isBriefDirty(fields, values, syncedBaseline);

  const handleFieldChange = (fieldId: string, nextValue: AgentBriefValue) => {
    const next: AgentBriefValues = { ...values, [fieldId]: nextValue };
    if (props.briefValues === undefined) setInternalValues(next);
    setErrorMessage("");
    props.onBriefChange?.(next, fieldId);
  };
  const handleSubmit = () => {
    const missing = findMissingBriefField(fields, values);
    if (missing) {
      setErrorMessage(requiredError(missing.label));
      return;
    }
    setErrorMessage("");
    setSyncedBaseline(values);
    props.onSubmitBrief?.(values);
  };
  const handleReset = () => {
    if (props.briefValues === undefined) setInternalValues(syncedBaseline);
    setErrorMessage("");
    props.onResetBrief?.(syncedBaseline);
  };
  return { values, dirty, errorMessage, handleFieldChange, handleSubmit, handleReset };
};

const buildUserMessage = (
  index: number,
  content: string,
  labels: AgentChatScreenLabels,
): AgentChatMessage => ({
  id: `local-${index}`,
  role: "user",
  sender: labels.userSenderLabel,
  content,
  timestamp: labels.justNowLabel,
});

const useAgentChatState = <TSource,>(props: AgentChatScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentChatScreenData, TSource>(props);
  const model = useMemo<AgentChatScreenData>(() => adapted ?? {}, [adapted]);
  const labels = useMemo(() => mergeAgentChatLabels(props.labels), [props.labels]);
  const [draft, setDraft] = useAgentControlledState(
    props.draft,
    props.defaultDraft ?? "",
    props.onDraftChange,
  );
  const [selectedAgentId, setSelectedAgentId] = useAgentControlledState(
    props.selectedAgentId,
    props.defaultSelectedAgentId ?? model.subagents?.[0]?.id ?? "",
  );
  const [localMessages, setLocalMessages] = useState<AgentChatMessage[]>([]);
  const briefCtrl = useAgentBriefController(props, model, labels.briefRequiredError);
  const messages = useMemo(
    () => [...(model.messages ?? []), ...localMessages],
    [model.messages, localMessages],
  );
  const artifacts = useMemo(() => collectUniqueArtifacts(messages), [messages]);
  const onSendMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setLocalMessages((prev) => [...prev, buildUserMessage(prev.length + 1, trimmed, labels)]);
    props.onSendMessage?.(trimmed);
    setDraft("");
  };
  const onSelectAgent = (agent: AgentWorkerItem) => {
    setSelectedAgentId(agent.id);
    props.onSelectAgent?.(agent);
  };
  return {
    model,
    labels,
    draft,
    setDraft,
    selectedAgentId,
    messages,
    artifacts,
    onSendMessage,
    onSelectAgent,
    briefCtrl,
    resolvedStatus: resolveDataStatus(props.status, isAgentChatDataEmpty(adapted)),
  };
};

interface AgentChatLayoutProps {
  inShell: boolean;
  state: ReturnType<typeof useAgentChatState>;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  formatValue?: (value: number) => string;
  briefNode: ReactNode;
}

const AgentChatLayout = ({
  inShell,
  state,
  composerRef,
  formatValue,
  briefNode,
}: AgentChatLayoutProps) => {
  const asideId = useId();
  const thread = (
    <AgentThreadPane
      sessionTitle={state.model.sessionTitle}
      orchestratorName={state.model.orchestratorName}
      orchestratorStatus={state.model.orchestratorStatus ?? "running"}
      messages={state.messages}
      quickReplies={state.model.quickReplies ?? []}
      draft={state.draft}
      composerRef={composerRef}
      labels={state.labels}
      subagentsSlot={
        <AgentSubagentsPanel
          subagents={state.model.subagents ?? []}
          selectedAgentId={state.selectedAgentId}
          labels={state.labels}
          formatValue={formatValue}
          onSelectAgent={state.onSelectAgent}
        />
      }
      onDraftChange={state.setDraft}
      onSend={state.onSendMessage}
    />
  );

  if (inShell || !briefNode) return thread;
  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 @[840px]:grid-cols-[minmax(0,1.45fr)_minmax(310px,0.85fr)]">
      <div className="flex min-h-0 min-w-0 flex-col border-b border-border @[840px]:border-r @[840px]:border-b-0">
        {thread}
      </div>
      <aside
        aria-label={`${state.labels.briefDefaultTitle} (${asideId})`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${agentChatScrollClass} bg-card px-4 py-3.5`}
      >
        {briefNode}
      </aside>
    </div>
  );
};

const renderBriefNode = (s: ReturnType<typeof useAgentChatState>) => {
  if (s.resolvedStatus !== "success" || !s.model.brief || s.model.brief.fields.length === 0) {
    return null;
  }
  return (
    <AgentBriefForm
      brief={s.model.brief}
      values={s.briefCtrl.values}
      dirty={s.briefCtrl.dirty}
      errorMessage={s.briefCtrl.errorMessage}
      labels={s.labels}
      artifacts={s.artifacts}
      subagents={s.model.subagents}
      onFieldChange={s.briefCtrl.handleFieldChange}
      onSubmit={s.briefCtrl.handleSubmit}
      onReset={s.briefCtrl.handleReset}
    />
  );
};

export const AgentChatScreen = <TSource = AgentChatScreenData,>(
  props: AgentChatScreenProps<TSource>,
) => {
  const s = useAgentChatState(props);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const inShell = Boolean(props.shell);
  const briefNode = renderBriefNode(s);
  const content = (
    <div
      {...stripAgentChatProps(props)}
      data-slot="agent-chat-screen"
      className={cn(agentChatRootVariants({ inShell }), props.className)}
      style={props.style}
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
        <AgentChatLayout
          inShell={inShell}
          state={s}
          composerRef={composerRef}
          formatValue={props.formatValue}
          briefNode={briefNode}
        />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      defaultWorkspaceOpen={Boolean(briefNode)}
      defaultWorkspaceWidth={340}
      workspaceContent={briefNode ?? undefined}
    >
      {content}
    </AppShell>
  ) : (
    content
  );
};
