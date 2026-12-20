"use client";

/**
 * AiWorkspaceBlock：多会话 AI 助手工作台区块。会话与消息由使用者提供（data，可经 adapter 转换），
 * 组件负责会话切换、模型选择、输入草稿与加载 / 空 / 错误状态；发送与新建只经回调上报，
 * 回复内容由使用者写回 data，组件不生成任何消息。
 */
import { cn } from "@matt-ui/utils";
import { useMemo, useState } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { ChatPane } from "./ai-workspace-chat.js";
import { ThreadSidebar } from "./ai-workspace-parts.js";
import type {
  AiWorkspaceBlockBaseProps,
  AiWorkspaceBlockData,
  AiWorkspaceBlockProps,
} from "./ai-workspace-block.types.js";
import {
  AI_WORKSPACE_SHELL_CLASS,
  DEFAULT_AI_WORKSPACE_BLOCK_LABELS,
} from "./ai-workspace-block.variants.js";

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TSource>(props: AiWorkspaceBlockProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    variant: _variant,
    activeThreadId: _activeThreadId,
    defaultActiveThreadId: _defaultActiveThreadId,
    onActiveThreadChange: _onActiveThreadChange,
    onNewThread: _onNewThread,
    models: _models,
    model: _model,
    defaultModel: _defaultModel,
    onModelChange: _onModelChange,
    suggestions: _suggestions,
    draft: _draft,
    defaultDraft: _defaultDraft,
    onDraftChange: _onDraftChange,
    onSend: _onSend,
    sending: _sending,
    showTimestamps: _showTimestamps,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

/** 受控 / 非受控二合一状态 */
function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value ?? inner, set] as const;
}

function useWorkspaceState(props: AiWorkspaceBlockBaseProps, threads: AiWorkspaceBlockData) {
  const [activeId, setActiveId] = useControlled(
    props.activeThreadId,
    props.defaultActiveThreadId ?? "",
    props.onActiveThreadChange,
  );
  const [model, setModel] = useControlled(
    props.model,
    props.defaultModel ?? props.models?.[0]?.id ?? "",
    props.onModelChange,
  );
  const [draft, setDraft] = useControlled(
    props.draft,
    props.defaultDraft ?? "",
    props.onDraftChange,
  );
  const activeThread = threads.find((t) => t.id === activeId) ?? threads[0];
  const { onSend } = props;

  const handleSubmit = onSend
    ? (text: string) => {
        const trimmed = text.trim();
        if (!trimmed || !activeThread) return;
        setDraft("");
        onSend({ text: trimmed, model, threadId: activeThread.id });
      }
    : undefined;

  return { activeThread, setActiveId, model, setModel, draft, setDraft, handleSubmit };
}

function WorkspaceMain<TSource>({
  props,
  status,
  labels,
  state,
}: {
  props: AiWorkspaceBlockProps<TSource>;
  status: ReturnType<typeof resolveDataStatus>;
  labels: typeof DEFAULT_AI_WORKSPACE_BLOCK_LABELS;
  state: ReturnType<typeof useWorkspaceState>;
}) {
  return (
    <div className="flex min-w-0 flex-1 flex-col justify-center">
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        {state.activeThread && (
          <ChatPane
            thread={state.activeThread}
            models={props.models}
            model={state.model}
            suggestions={props.suggestions}
            draft={state.draft}
            sending={props.sending ?? false}
            showTimestamps={props.showTimestamps ?? true}
            labels={labels}
            onModelChange={state.setModel}
            onDraftChange={state.setDraft}
            onSubmit={state.handleSubmit}
          />
        )}
      </DataState>
    </div>
  );
}

export function AiWorkspaceBlock<TSource = AiWorkspaceBlockData>(
  props: AiWorkspaceBlockProps<TSource>,
) {
  const threads = useAdaptedData(props) ?? [];
  const status = resolveDataStatus(props.status, threads.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_WORKSPACE_BLOCK_LABELS, ...props.labels }),
    [props.labels],
  );
  const variant = props.variant ?? "split";
  const state = useWorkspaceState(props, threads);
  const settled = status === "success" ? threads : undefined;

  return (
    <div
      data-slot="ai-workspace-block"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn("@container w-full", props.className)}
      {...nativeDivProps(props)}
    >
      <div
        data-slot="ai-workspace-shell"
        className={cn(
          "flex w-full flex-col overflow-hidden rounded-xl border border-solid border-border bg-card shadow-xs",
          AI_WORKSPACE_SHELL_CLASS[variant],
        )}
      >
        <ThreadSidebar
          title={props.title ?? labels.title}
          variant={variant}
          threads={settled}
          activeId={state.activeThread?.id ?? ""}
          labels={labels}
          onSelect={state.setActiveId}
          onNew={props.onNewThread}
        />
        <WorkspaceMain props={props} status={status} labels={labels} state={state} />
      </div>
    </div>
  );
}
