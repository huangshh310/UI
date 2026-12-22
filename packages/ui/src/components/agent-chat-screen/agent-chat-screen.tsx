"use client";

import { cn } from "@matt-ui/utils";
import { useId, useMemo, useRef, useState, type RefObject } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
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
  const onSendMessage = () => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    setLocalMessages((prev) => [
      ...prev,
      {
        id: `local-${prev.length + 1}`,
        role: "user",
        sender: labels.userSenderLabel,
        content: trimmed,
        timestamp: labels.justNowLabel,
      },
    ]);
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
    messages: [...(model.messages ?? []), ...localMessages],
    onSendMessage,
    onSelectAgent,
    briefCtrl,
    resolvedStatus: resolveDataStatus(props.status, isAgentChatDataEmpty(adapted)),
  };
};

interface AgentChatWorkspaceGridProps {
  model: AgentChatScreenData;
  labels: AgentChatScreenLabels;
  messages: readonly AgentChatMessage[];
  draft: string;
  selectedAgentId: string;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  formatValue?: (value: number) => string;
  briefCtrl: {
    values: AgentBriefValues;
    dirty: boolean;
    errorMessage: string;
    handleFieldChange: (fieldId: string, nextValue: AgentBriefValue) => void;
    handleSubmit: () => void;
    handleReset: () => void;
  };
  onDraftChange: (value: string) => void;
  onSendMessage: () => void;
  onSelectAgent: (agent: AgentWorkerItem) => void;
}

const AgentChatWorkspaceGrid = (p: AgentChatWorkspaceGridProps) => {
  const asideId = useId();
  return (
    <div className="grid min-h-0 flex-1 grid-cols-1 @[860px]:grid-cols-[minmax(0,1.25fr)_minmax(320px,0.95fr)]">
      <AgentThreadPane
        sessionTitle={p.model.sessionTitle}
        orchestratorName={p.model.orchestratorName}
        orchestratorStatus={p.model.orchestratorStatus ?? "running"}
        messages={p.messages}
        quickReplies={p.model.quickReplies ?? []}
        draft={p.draft}
        composerRef={p.composerRef}
        labels={p.labels}
        onDraftChange={p.onDraftChange}
        onSend={p.onSendMessage}
      />
      <aside
        aria-label={`${p.labels.subagentsTitle} (${asideId})`}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${agentChatScrollClass} flex flex-col bg-background/50`}
      >
        <AgentSubagentsPanel
          subagents={p.model.subagents ?? []}
          selectedAgentId={p.selectedAgentId}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectAgent={p.onSelectAgent}
        />
        <AgentBriefForm
          brief={p.model.brief}
          values={p.briefCtrl.values}
          dirty={p.briefCtrl.dirty}
          errorMessage={p.briefCtrl.errorMessage}
          labels={p.labels}
          onFieldChange={p.briefCtrl.handleFieldChange}
          onSubmit={p.briefCtrl.handleSubmit}
          onReset={p.briefCtrl.handleReset}
        />
      </aside>
    </div>
  );
};

export const AgentChatScreen = <TSource = AgentChatScreenData,>(
  props: AgentChatScreenProps<TSource>,
) => {
  const s = useAgentChatState(props);
  const composerRef = useRef<HTMLTextAreaElement>(null);
  const content = (
    <div
      {...stripAgentChatProps(props)}
      data-slot="agent-chat-screen"
      className={cn(agentChatRootVariants({ inShell: Boolean(props.shell) }), props.className)}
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
        <AgentChatWorkspaceGrid
          model={s.model}
          labels={s.labels}
          messages={s.messages}
          draft={s.draft}
          selectedAgentId={s.selectedAgentId}
          composerRef={composerRef}
          formatValue={props.formatValue}
          briefCtrl={s.briefCtrl}
          onDraftChange={s.setDraft}
          onSendMessage={s.onSendMessage}
          onSelectAgent={s.onSelectAgent}
        />
      </DataState>
    </div>
  );
  return props.shell ? (
    <AppShell frame={props.shell} data={props.shellData}>
      {content}
    </AppShell>
  ) : (
    content
  );
};
