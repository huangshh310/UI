// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiWorkspaceBlock：多会话 AI 助手工作台区块。会话与消息由使用者提供（data，可经 adapter 转换），
 * 组件负责会话切换、模型选择、输入草稿与加载 / 空 / 错误状态；发送与新建只经回调上报，
 * 回复内容由使用者写回 data，组件不生成任何消息。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { PromptInput } from "@/components/ui/prompt-input";
import { cn } from "@/lib/utils";
import { ScrollArea } from "@base-ui/react/scroll-area";
import { MessageSquare, Plus } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const DEFAULT_AI_WORKSPACE_BLOCK_LABELS: AiWorkspaceBlockLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有对话",
  title: "AI 助手",
  newThread: "新建对话",
  threadList: "会话列表",
  messageCount: (count) => `${count} 条消息`,
  user: "你",
  assistant: "助手",
  emptyThread: "这个对话还没有消息",
  placeholder: "输入问题或指令…",
  composer: "向 AI 助手发送消息",
};

export const AI_WORKSPACE_SHELL_CLASS: Record<AiWorkspaceVariant, string> = {
  split: "@2xl:min-h-[450px] @2xl:flex-row",
  compact: "min-h-[400px] flex-col",
};

export const AI_WORKSPACE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
export type AiWorkspaceVariant = "split" | "compact";

export interface AiMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** 已格式化的时间戳文字 */
  timestamp: string;
}

export interface AiThread {
  id: string;
  title: string;
  /** 已格式化的最近更新时间文字 */
  updatedAt: string;
  messages: AiMessage[];
}

/** 组件数据模型：会话线程列表，由使用者提供或经 adapter 从自有接口转换 */
export type AiWorkspaceBlockData = AiThread[];

/** 输入框可切换的模型选项 */
export interface AiWorkspaceModel {
  id: string;
  label: string;
}

/** 发送消息事件载荷 */
export interface AiWorkspaceSendPayload {
  text: string;
  model: string;
  threadId: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiWorkspaceBlockLabels extends DataStateLabels {
  /** 未传 title 时的工作台标题 */
  title: string;
  /** 新建对话按钮的无障碍名称 */
  newThread: string;
  /** 会话列表的无障碍名称 */
  threadList: string;
  /** 会话头部消息计数 */
  messageCount: (count: number) => string;
  /** 时间戳前的角色名 */
  user: string;
  assistant: string;
  /** 当前会话还没有消息时的提示 */
  emptyThread: string;
  /** 输入框占位提示 */
  placeholder: string;
  /** 输入框的无障碍名称 */
  composer: string;
}

export interface AiWorkspaceBlockBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 工作台标题 */
  title?: ReactNode;
  /** 布局变体：分栏侧边栏或紧凑顶部会话条 */
  variant?: AiWorkspaceVariant;
  /** 受控当前激活线程 ID */
  activeThreadId?: string;
  /** 非受控的初始激活线程 ID，默认第一个线程 */
  defaultActiveThreadId?: string;
  /** 切换激活线程回调 */
  onActiveThreadChange?: (threadId: string) => void;
  /** 新建会话回调；未提供时不渲染新建按钮 */
  onNewThread?: () => void;
  /** 输入框可切换的模型；未提供时不渲染模型胶囊 */
  models?: AiWorkspaceModel[];
  /** 受控模型标识 */
  model?: string;
  /** 非受控的初始模型标识，默认 models[0].id */
  defaultModel?: string;
  /** 模型变更回调 */
  onModelChange?: (model: string) => void;
  /** 输入框下方的快捷提示词 */
  suggestions?: string[];
  /** 受控输入草稿 */
  draft?: string;
  /** 非受控的初始输入草稿 */
  defaultDraft?: string;
  /** 输入草稿变化回调 */
  onDraftChange?: (draft: string) => void;
  /** 发送消息回调；消息与助手回复由使用者写回 data。未提供时不渲染输入框 */
  onSend?: (payload: AiWorkspaceSendPayload) => void;
  /** 使用者正在处理发送（等待助手回复）时为 true，输入框进入提交中状态 */
  sending?: boolean;
  /** 是否显示消息时间戳 */
  showTimestamps?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiWorkspaceBlockLabels>;
}

export type AiWorkspaceBlockProps<TSource = AiWorkspaceBlockData> = AiWorkspaceBlockBaseProps &
  DataSourceProps<AiWorkspaceBlockData, TSource>;
const MessageRow = ({
  msg,
  showTimestamps,
  labels,
}: {
  msg: AiMessage;
  showTimestamps: boolean;
  labels: AiWorkspaceBlockLabels;
}) => {
  if (msg.role === "user") {
    return (
      <div
        data-slot="ai-workspace-message"
        data-role="user"
        className="flex flex-col items-end gap-1"
      >
        <div className="max-w-[82%] rounded-xl bg-secondary/80 px-3.5 py-2.5 text-[13.5px] leading-relaxed text-foreground">
          <p className="m-0">{msg.content}</p>
        </div>
        {showTimestamps && (
          <span className="pr-1 font-mono text-[11px] text-muted-foreground tabular-nums">
            {labels.user} · {msg.timestamp}
          </span>
        )}
      </div>
    );
  }
  return (
    <div
      data-slot="ai-workspace-message"
      data-role="assistant"
      className="flex flex-col items-start gap-1"
    >
      <p className="m-0 text-[13.5px] leading-[1.7] text-foreground/92">{msg.content}</p>
      {showTimestamps && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {labels.assistant} · {msg.timestamp}
        </span>
      )}
    </div>
  );
};

const ChatHeader = ({
  thread,
  modelLabel,
  labels,
}: {
  thread: AiThread;
  modelLabel?: string;
  labels: AiWorkspaceBlockLabels;
}) => (
  <div
    data-slot="ai-workspace-chat-header"
    className="flex flex-wrap items-center justify-between gap-2 border-b border-solid border-border/75 px-4 py-2.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <p className="m-0 truncate text-xs font-semibold tracking-tight text-foreground">
        {thread.title}
      </p>
      <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums sm:inline">
        {labels.messageCount(thread.messages.length)}
      </span>
    </div>
    {modelLabel && (
      <span className="inline-flex items-center gap-1.5 font-mono text-[11px] text-muted-foreground tabular-nums">
        <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
        {modelLabel}
      </span>
    )}
  </div>
);

interface ChatPaneProps {
  thread: AiThread;
  models?: AiWorkspaceModel[];
  model: string;
  suggestions?: string[];
  draft: string;
  sending: boolean;
  showTimestamps: boolean;
  labels: AiWorkspaceBlockLabels;
  onModelChange: (id: string) => void;
  onDraftChange: (text: string) => void;
  /** 未提供时不渲染输入框 */
  onSubmit?: (text: string) => void;
}

const MessageList = ({ thread, showTimestamps, labels }: ChatPaneProps) => (
  <ScrollArea.Root className="flex min-h-0 flex-1 flex-col">
    <ScrollArea.Viewport
      data-slot="ai-workspace-messages"
      tabIndex={0}
      role="log"
      aria-label={thread.title}
      className="flex flex-1 flex-col gap-4 overflow-y-auto px-5 py-4 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      {thread.messages.length === 0 ? (
        <p className="m-0 text-[13px] text-muted-foreground">{labels.emptyThread}</p>
      ) : (
        thread.messages.map((msg) => (
          <MessageRow key={msg.id} msg={msg} showTimestamps={showTimestamps} labels={labels} />
        ))
      )}
    </ScrollArea.Viewport>
  </ScrollArea.Root>
);

const ChatPane = (props: ChatPaneProps) => {
  const { models, model, labels, onSubmit } = props;
  const modelLabel = models?.find((m) => m.id === model)?.label ?? (model || undefined);
  return (
    <div data-slot="ai-workspace-chat" className="flex min-w-0 flex-1 flex-col">
      <ChatHeader thread={props.thread} modelLabel={modelLabel} labels={labels} />
      <MessageList {...props} />
      {onSubmit && (
        <div className="border-t border-solid border-border/75 px-4 py-3">
          <PromptInput
            className="max-w-none"
            size="sm"
            radius="lg"
            status={props.sending ? "submitting" : "idle"}
            value={props.draft}
            onValueChange={props.onDraftChange}
            onSubmit={onSubmit}
            models={models}
            selectedModel={model}
            onModelChange={props.onModelChange}
            suggestions={props.suggestions}
            onSelectSuggestion={props.onDraftChange}
            placeholder={labels.placeholder}
            aria-label={labels.composer}
          />
        </div>
      )}
    </div>
  );
};
const ThreadButton = ({
  thread,
  active,
  compact,
  onSelect,
}: {
  thread: AiThread;
  active: boolean;
  compact: boolean;
  onSelect: () => void;
}) => (
  <button
    type="button"
    data-slot="ai-workspace-thread"
    aria-current={active ? "true" : undefined}
    onClick={onSelect}
    className={cn(
      "flex shrink-0 cursor-pointer items-center justify-between gap-2 rounded-lg border border-solid border-transparent px-2.5 py-1.5 text-left text-xs transition-colors",
      AI_WORKSPACE_FOCUS_RING,
      active
        ? "bg-accent/70 font-medium text-foreground"
        : "bg-transparent text-muted-foreground hover:bg-accent/40 hover:text-foreground",
    )}
  >
    <span className="flex min-w-0 items-center gap-2">
      <MessageSquare aria-hidden="true" className="size-3.5 shrink-0 opacity-75" />
      <span className="truncate">{thread.title}</span>
    </span>
    {!compact && (
      <span className="hidden shrink-0 font-mono text-[10px] text-muted-foreground tabular-nums @2xl:inline">
        {thread.updatedAt}
      </span>
    )}
  </button>
);

const SidebarHeader = ({
  title,
  count,
  labels,
  onNew,
}: {
  title: ReactNode;
  count?: number;
  labels: AiWorkspaceBlockLabels;
  onNew?: () => void;
}) => (
  <div
    data-slot="ai-workspace-sidebar-header"
    className="flex items-center justify-between gap-2 px-1"
  >
    <div className="flex min-w-0 items-center gap-2">
      <span className="truncate text-xs font-semibold tracking-tight text-foreground">{title}</span>
      {count !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">{count}</span>
      )}
    </div>
    {onNew && (
      <button
        type="button"
        aria-label={labels.newThread}
        onClick={onNew}
        className={cn(
          "inline-flex size-7 shrink-0 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
          AI_WORKSPACE_FOCUS_RING,
        )}
      >
        <Plus aria-hidden="true" className="size-3.5" />
      </button>
    )}
  </div>
);

interface ThreadSidebarProps {
  title: ReactNode;
  variant: AiWorkspaceVariant;
  /** 非成功态传 undefined：只保留标题与新建入口 */
  threads: AiThread[] | undefined;
  activeId: string;
  labels: AiWorkspaceBlockLabels;
  onSelect: (id: string) => void;
  onNew?: () => void;
}

const ThreadSidebar = ({
  title,
  variant,
  threads,
  activeId,
  labels,
  onSelect,
  onNew,
}: ThreadSidebarProps) => {
  const isCompact = variant === "compact";
  return (
    <div
      data-slot="ai-workspace-sidebar"
      className={cn(
        "flex shrink-0 flex-col gap-2.5 border-b border-solid border-border/75 bg-muted/35 p-3",
        !isCompact && "@2xl:w-60 @2xl:border-r @2xl:border-b-0",
      )}
    >
      <SidebarHeader title={title} count={threads?.length} labels={labels} onNew={onNew} />
      {threads && threads.length > 0 && (
        <fieldset
          aria-label={labels.threadList}
          className={cn(
            "m-0 flex min-w-0 flex-row gap-1 overflow-x-auto border-0 p-0",
            !isCompact && "@2xl:flex-col",
          )}
        >
          {threads.map((thread) => (
            <ThreadButton
              key={thread.id}
              thread={thread}
              active={activeId === thread.id}
              compact={isCompact}
              onSelect={() => onSelect(thread.id)}
            />
          ))}
        </fieldset>
      )}
    </div>
  );
};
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
