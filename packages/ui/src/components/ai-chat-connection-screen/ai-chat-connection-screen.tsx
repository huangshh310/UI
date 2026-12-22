"use client";

/**
 * AiChatConnectionScreen：对话式连接故障诊断与修复页。
 * 左侧呈现诊断对话与自动修复说明，右侧呈现逐步检查清单，底部保存按钮受全项通过门禁约束。
 */
import { cn } from "@matt-ui/utils";
import { PlugZap, RefreshCw } from "lucide-react";
import { useId, useMemo, useState, type ReactNode } from "react";
import { AppShell } from "../app-shell-inset/index.js";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import {
  collectChatReferencedRepairIds,
  DEFAULT_AI_CHAT_CONNECTION_LABELS,
  deriveConnectionState,
  formatConnectionNumber,
  isAiChatConnectionDataEmpty,
  stripConnectionScreenProps,
  useConnectionControlledState,
  type ConnectionDerivedState,
} from "./ai-chat-connection-screen.a-model.js";
import { ConnectionChatPane } from "./ai-chat-connection-screen.b-chat.js";
import { ConnectionChecksPane } from "./ai-chat-connection-screen.c-checks.js";
import type {
  AiChatConnectionData,
  AiChatConnectionLabels,
  AiChatConnectionScreenProps,
  AiConnectionChatMessage,
} from "./ai-chat-connection-screen.types.js";
import {
  aiChatConnectionRootVariants,
  aiChatConnectionStatusVariants,
  connectionSecondaryButtonClass,
} from "./ai-chat-connection-screen.variants.js";

const EMPTY_CONNECTION_DATA: AiChatConnectionData = {
  connectionName: "",
  messages: [],
  checks: [],
};

interface ConnectionTopBarProps {
  model: AiChatConnectionData;
  derived: ConnectionDerivedState;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onRetestAll: () => void;
}

const ConnectionTitleGroup = ({ model }: { model: AiChatConnectionData }) => (
  <div className="flex min-w-0 items-center gap-2.5">
    <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
      <PlugZap className="size-4" aria-hidden="true" />
    </span>
    <div className="min-w-0">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">
          {model.connectionName}
        </h2>
        {model.connectorType && (
          <span className="rounded-md bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground">
            {model.connectorType}
          </span>
        )}
      </div>
      {model.endpoint && (
        <p className="m-0 truncate font-mono text-[11px] text-muted-foreground">{model.endpoint}</p>
      )}
    </div>
  </div>
);

const ConnectionTopBar = ({
  model,
  derived,
  labels,
  formatValue,
  onRetestAll,
}: ConnectionTopBarProps) => {
  const remainingText = formatConnectionNumber(derived.remainingCount, formatValue);

  return (
    <header
      data-slot="connection-header"
      className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border bg-card px-4 py-3"
    >
      <ConnectionTitleGroup model={model} />
      <div className="flex items-center gap-2">
        <span
          className={aiChatConnectionStatusVariants({
            tone: derived.canSave ? "passed" : "failed",
          })}
        >
          {derived.canSave ? labels.readyBadge : labels.pendingCountBadge(remainingText)}
        </span>
        <button type="button" onClick={onRetestAll} className={connectionSecondaryButtonClass}>
          <RefreshCw className="size-3.5" aria-hidden="true" />
          {labels.retestAll}
        </button>
      </div>
    </header>
  );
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

interface ConnectionScreenLayoutProps {
  uid: string;
  state: ReturnType<typeof useConnectionScreenState>;
  actions: ReturnType<typeof useConnectionScreenActions>;
  formatValue?: (value: number) => string;
}

const ConnectionScreenLayout = ({
  uid,
  state,
  actions,
  formatValue,
}: ConnectionScreenLayoutProps) => (
  <>
    <ConnectionTopBar
      model={state.model}
      derived={state.derived}
      labels={state.labels}
      formatValue={formatValue}
      onRetestAll={actions.onRetestAll}
    />
    <div className="grid min-h-0 flex-1 grid-cols-1 @[820px]:grid-cols-[minmax(300px,380px)_minmax(0,1fr)]">
      <ConnectionChatPane
        regionLabel={`${state.labels.chatRegionLabel} (${uid})`}
        diagnosisSummary={state.model.diagnosisSummary}
        lastCheckedAt={state.model.lastCheckedAt}
        messages={state.messages}
        derived={state.derived}
        quickPrompts={state.model.quickPrompts ?? []}
        composerPlaceholder={state.model.composerPlaceholder}
        labels={state.labels}
        onApplyRepair={actions.onApplyRepair}
        onSendMessage={actions.onSendMessage}
      />
      <ConnectionChecksPane
        regionLabel={`${state.labels.checksRegionLabel} (${uid})`}
        derived={state.derived}
        chatReferencedRepairIds={state.chatReferencedRepairIds}
        selectedCheckId={state.selectedCheckId}
        labels={state.labels}
        formatValue={formatValue}
        onSelectCheck={state.setSelectedCheckId}
        onRetestCheck={actions.onRetestCheck}
        onApplyRepair={actions.onApplyRepair}
        onSaveConnection={actions.onSaveConnection}
      />
    </div>
  </>
);

const wrapConnectionShell = <TSource,>(
  props: AiChatConnectionScreenProps<TSource>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      frame={props.shell}
      data={props.shellData}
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
        <ConnectionScreenLayout
          uid={uid}
          state={state}
          actions={actions}
          formatValue={props.formatValue}
        />
      </DataState>
    </div>
  );

  return wrapConnectionShell(props, content);
};
