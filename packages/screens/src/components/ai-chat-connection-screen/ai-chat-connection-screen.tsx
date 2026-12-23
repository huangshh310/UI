"use client";

/**
 * AiChatConnectionScreen：对话式连接故障诊断与修复页。
 * 左侧窄对话栏呈现根因说明与修复确认卡，右侧居中展示连接参数、统一检查清单与保存门禁。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "@matt-ui/ui/data-state";
import {
  collectChatReferencedRepairIds,
  DEFAULT_AI_CHAT_CONNECTION_LABELS,
  deriveConnectionState,
  isAiChatConnectionDataEmpty,
  stripConnectionScreenProps,
  useConnectionControlledState,
} from "./ai-chat-connection-screen.a-model.js";
import { ConnectionChatPane } from "./ai-chat-connection-screen.b-chat.js";
import { ConnectionChecksPane } from "./ai-chat-connection-screen.c-checks.js";
import type {
  AiChatConnectionData,
  AiChatConnectionScreenProps,
  AiConnectionChatMessage,
} from "./ai-chat-connection-screen.types.js";
import { aiChatConnectionRootVariants } from "./ai-chat-connection-screen.variants.js";

const EMPTY_CONNECTION_DATA: AiChatConnectionData = {
  connectionName: "",
  messages: [],
  checks: [],
};

const useConnectionScreenState = <TSource,>(props: AiChatConnectionScreenProps<TSource>) => {
  const adapted = useAdaptedData<AiChatConnectionData, TSource>(props);
  const model = adapted ?? EMPTY_CONNECTION_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_CHAT_CONNECTION_LABELS, ...props.labels }),
    [props.labels],
  );
  const [selectedCheckId, setSelectedCheckId] = useConnectionControlledState(
    props.selectedCheckId,
    props.defaultSelectedCheckId ?? model.checks[0]?.id ?? "",
    props.onSelectCheck,
  );
  const [appliedRepairIds, setAppliedRepairIds] = useConnectionControlledState<readonly string[]>(
    props.appliedRepairIds,
    props.defaultAppliedRepairIds ?? [],
  );
  const [saved, setSaved] = useConnectionControlledState(
    props.saved,
    props.defaultSaved ?? Boolean(model.saved),
  );
  const [passedCheckIds, setPassedCheckIds] = useState<readonly string[]>([]);
  const [extraMessages, setExtraMessages] = useState<readonly AiConnectionChatMessage[]>([]);
  const derived = useMemo(
    () => deriveConnectionState(model, appliedRepairIds, passedCheckIds, saved),
    [model, appliedRepairIds, passedCheckIds, saved],
  );
  const messages = useMemo(
    () => [...model.messages, ...extraMessages],
    [model.messages, extraMessages],
  );
  const chatReferencedRepairIds = useMemo(
    () => collectChatReferencedRepairIds(messages),
    [messages],
  );

  return {
    model,
    labels,
    derived,
    messages,
    chatReferencedRepairIds,
    resolvedStatus: resolveDataStatus(props.status, isAiChatConnectionDataEmpty(adapted)),
    selectedCheckId,
    setSelectedCheckId,
    appliedRepairIds,
    setAppliedRepairIds,
    setPassedCheckIds,
    setSaved,
    setExtraMessages,
  };
};

const useConnectionScreenActions = <TSource,>(
  props: AiChatConnectionScreenProps<TSource>,
  state: ReturnType<typeof useConnectionScreenState>,
) => ({
  onApplyRepair: (repairId: string) => {
    if (!state.appliedRepairIds.includes(repairId)) {
      state.setAppliedRepairIds([...state.appliedRepairIds, repairId]);
    }
    const repair = state.derived.repairById.get(repairId);
    if (repair?.autoRetest) {
      state.setPassedCheckIds((prev) => [...new Set([...prev, repair.targetCheckId])]);
    }
    props.onApplyRepair?.(repairId);
  },
  onRetestCheck: (checkId: string) => {
    const target = state.derived.checks.find((item) => item.id === checkId);
    if (target && !target.hasUnappliedRepair) {
      state.setPassedCheckIds((prev) => [...new Set([...prev, checkId])]);
    }
    props.onRetestCheck?.(checkId);
  },
  onRetestAll: () => {
    const passable = state.derived.checks
      .filter((item) => !item.hasUnappliedRepair)
      .map((item) => item.id);
    state.setPassedCheckIds((prev) => [...new Set([...prev, ...passable])]);
    props.onRetestAll?.();
  },
  onSaveConnection: () => {
    if (!state.derived.canSave || state.derived.isSaved) return;
    state.setSaved(true);
    props.onSaveConnection?.();
  },
  onSendMessage: (content: string) => {
    state.setExtraMessages((prev) => [
      ...prev,
      { id: `local-conn-msg-${prev.length + 1}`, role: "user", content },
    ]);
    props.onSendMessage?.(content);
  },
});

const ConnectionWorkbenchBody = <TSource,>(p: {
  uid: string;
  props: AiChatConnectionScreenProps<TSource>;
  state: ReturnType<typeof useConnectionScreenState>;
  actions: ReturnType<typeof useConnectionScreenActions>;
}) => (
  <div className="grid min-h-0 flex-1 grid-cols-1 @[820px]:grid-cols-[316px_minmax(0,1fr)]">
    <ConnectionChatPane
      regionLabel={`${p.state.labels.chatRegionLabel} (${p.uid})`}
      messages={p.state.messages}
      derived={p.state.derived}
      quickPrompts={p.state.model.quickPrompts ?? []}
      composerPlaceholder={p.state.model.composerPlaceholder}
      labels={p.state.labels}
      onApplyRepair={p.actions.onApplyRepair}
      onSendMessage={p.actions.onSendMessage}
    />
    <ConnectionChecksPane
      regionLabel={`${p.state.labels.checksRegionLabel} (${p.uid})`}
      model={p.state.model}
      derived={p.state.derived}
      chatReferencedRepairIds={p.state.chatReferencedRepairIds}
      selectedCheckId={p.state.selectedCheckId}
      labels={p.state.labels}
      formatValue={p.props.formatValue}
      onSelectCheck={p.state.setSelectedCheckId}
      onRetestCheck={p.actions.onRetestCheck}
      onRetestAll={p.actions.onRetestAll}
      onApplyRepair={p.actions.onApplyRepair}
      onSaveConnection={p.actions.onSaveConnection}
    />
  </div>
);

const wrapConnectionShell = <TSource,>(
  props: AiChatConnectionScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
      defaultSidebarCollapsed
      showWorkspace={false}
      header={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AiChatConnectionScreen = <TSource = AiChatConnectionData,>(
  props: AiChatConnectionScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useConnectionScreenState(props);
  const actions = useConnectionScreenActions(props, state);
  const isEmbedded = Boolean(props.shell);
  const content = (
    <div
      {...stripConnectionScreenProps(props)}
      data-slot="ai-chat-connection-screen"
      data-ready={state.derived.canSave ? "true" : "false"}
      className={cn(
        aiChatConnectionRootVariants({ embedded: isEmbedded }),
        isEmbedded ? undefined : props.className,
      )}
      style={isEmbedded ? undefined : props.style}
    >
      <DataState
        status={state.resolvedStatus}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={state.labels}
        className="min-h-full flex-1"
      >
        <ConnectionWorkbenchBody uid={uid} props={props} state={state} actions={actions} />
      </DataState>
    </div>
  );

  return wrapConnectionShell(props, content);
};
