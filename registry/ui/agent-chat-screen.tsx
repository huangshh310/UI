// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  AppShell,
  type AppShellData,
  type AppShellFrameVariant,
} from "@/components/ui/app-shell-inset";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { ArrowUp, Bot, ClipboardList, Cpu, Paperclip, Plus, RotateCcw, X } from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  useCallback,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentChatRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        true: "min-h-full",
        false: "h-[680px] min-h-[560px] overflow-hidden rounded-2xl border border-border",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentChatStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      status: {
        idle: "bg-muted text-muted-foreground",
        running: "bg-secondary text-foreground",
        waiting: "bg-warning/14 text-warning",
        done: "bg-success/12 text-success",
        error: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "idle" },
  },
);

export const agentChatStatusDotVariants = cva("size-1.5 shrink-0 rounded-full", {
  variants: {
    status: {
      idle: "bg-muted-foreground",
      running: "bg-primary",
      waiting: "bg-warning",
      done: "bg-success",
      error: "bg-destructive",
    },
  },
  defaultVariants: { status: "idle" },
});

export const agentChatWorkerCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none flex-col gap-2 rounded-xl border p-3 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "border-border bg-secondary shadow-xs/70",
        false: "border-border bg-card hover:bg-accent/50",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentChatMessageBubbleVariants = cva(
  "box-border flex max-w-[88%] flex-col gap-1.5 rounded-2xl px-3.5 py-2.5 text-[13px] leading-relaxed",
  {
    variants: {
      role: {
        user: "ml-auto bg-primary text-primary-foreground",
        orchestrator: "mr-auto border border-border bg-background text-foreground",
        agent: "mr-auto border border-border bg-secondary/60 text-foreground",
      },
    },
    defaultVariants: { role: "orchestrator" },
  },
);

export const agentChatInputClass =
  "box-border w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs text-foreground transition-colors duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:border-ring/50 focus:ring-2 focus:ring-ring/20";

export const agentChatScrollClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentChatPrimaryButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const agentChatSecondaryButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 py-1.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground";
export type AgentChatRole = "user" | "orchestrator" | "agent";
export type AgentWorkerStatus = "idle" | "running" | "waiting" | "done" | "error";
export type AgentBriefFieldType = "text" | "textarea" | "select" | "tags";
export type AgentBriefValue = string | readonly string[];
export type AgentBriefValues = Record<string, AgentBriefValue>;

export interface AgentChatMessage {
  id: string;
  role: AgentChatRole;
  sender: string;
  content: string;
  timestamp: string;
  agentRole?: string;
  stepTag?: string;
  artifacts?: readonly string[];
}

export interface AgentWorkerItem {
  id: string;
  name: string;
  role: string;
  status: AgentWorkerStatus;
  currentStep: string;
  progress: number;
  updatedAt?: string;
  summary?: string;
}

export interface AgentBriefOption {
  value: string;
  label: string;
}

export interface AgentBriefField {
  id: string;
  label: string;
  type: AgentBriefFieldType;
  value: AgentBriefValue;
  placeholder?: string;
  required?: boolean;
  options?: readonly AgentBriefOption[];
  helperText?: string;
}

export interface AgentBriefConfig {
  title?: string;
  subtitle?: string;
  fields: readonly AgentBriefField[];
}

export interface AgentChatScreenData {
  sessionTitle?: string;
  orchestratorName?: string;
  orchestratorStatus?: AgentWorkerStatus;
  messages?: readonly AgentChatMessage[];
  quickReplies?: readonly string[];
  subagents?: readonly AgentWorkerItem[];
  brief?: AgentBriefConfig;
}

export interface AgentChatScreenLabels extends DataStateLabels {
  chatPanelLabel: string;
  messagesRegionLabel: string;
  composerInputLabel: string;
  composerPlaceholder: string;
  sendMessageAction: string;
  quickRepliesLabel: string;
  userSenderLabel: string;
  justNowLabel: string;
  subagentsTitle: string;
  subagentsSummary: (running: string, total: string) => string;
  subagentsEmpty: string;
  briefDefaultTitle: string;
  briefSubmitAction: string;
  briefResetAction: string;
  briefDirtyBadge: string;
  briefSyncedBadge: string;
  briefRequiredError: (fieldLabel: string) => string;
  addTagPlaceholder: string;
  addTagAction: string;
  removeTagLabel: (tag: string) => string;
  statusLabels: Record<AgentWorkerStatus, string>;
}

export interface AgentChatScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  shell?: AppShellFrameVariant | false;
  shellData?: AppShellData;
  draft?: string;
  defaultDraft?: string;
  onDraftChange?: (value: string) => void;
  selectedAgentId?: string;
  defaultSelectedAgentId?: string;
  onSelectAgent?: (agent: AgentWorkerItem) => void;
  briefValues?: AgentBriefValues;
  defaultBriefValues?: AgentBriefValues;
  onBriefChange?: (values: AgentBriefValues, fieldId: string) => void;
  onSubmitBrief?: (values: AgentBriefValues) => void;
  onResetBrief?: (values: AgentBriefValues) => void;
  onSendMessage?: (content: string) => void;
  formatValue?: (value: number) => string;
  labels?: Partial<AgentChatScreenLabels>;
}

export type AgentChatScreenProps<TSource = AgentChatScreenData> = AgentChatScreenBaseProps &
  DataSourceProps<AgentChatScreenData, TSource>;
const DEFAULT_AGENT_CHAT_LABELS: AgentChatScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  chatPanelLabel: "编排智能体对话区",
  messagesRegionLabel: "多智能体协作消息流",
  composerInputLabel: "向编排智能体发送指令",
  composerPlaceholder: "下达任务调整、补充约束条件或追问子智能体进度…",
  sendMessageAction: "发送指令",
  quickRepliesLabel: "快捷协作指令",
  userSenderLabel: "我",
  justNowLabel: "刚刚",
  subagentsTitle: "协同子智能体",
  subagentsSummary: (running, total) => `${running} 个执行中 · 共 ${total} 个`,
  subagentsEmpty: "暂无协同子智能体运行记录",
  briefDefaultTitle: "结构化任务简报",
  briefSubmitAction: "更新并同步简报",
  briefResetAction: "重置修改",
  briefDirtyBadge: "有未提交修改",
  briefSyncedBadge: "已同步",
  briefRequiredError: (fieldLabel) => `请填写必填字段「${fieldLabel}」`,
  addTagPlaceholder: "输入标签后回车…",
  addTagAction: "添加",
  removeTagLabel: (tag) => `移除标签 ${tag}`,
  statusLabels: {
    idle: "待命",
    running: "运行中",
    waiting: "待确认",
    done: "已完成",
    error: "执行异常",
  },
};

const isAgentChatDataEmpty = (data?: AgentChatScreenData): boolean => {
  if (!data) return true;
  const count =
    (data.messages?.length ?? 0) + (data.subagents?.length ?? 0) + (data.brief?.fields.length ?? 0);
  return count === 0;
};

const formatAgentNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const clampAgentProgress = (progress: number): number =>
  Math.min(100, Math.max(0, Math.round(progress)));

const buildInitialBriefValues = (fields?: readonly AgentBriefField[]): AgentBriefValues => {
  const result: AgentBriefValues = Object.create(null) as AgentBriefValues;
  for (const field of fields ?? []) {
    result[field.id] = Array.isArray(field.value) ? [...field.value] : field.value;
  }
  return result;
};

const findMissingBriefField = (
  fields: readonly AgentBriefField[],
  values: AgentBriefValues,
): AgentBriefField | undefined =>
  fields.find((field) => {
    if (!field.required) return false;
    const val = Object.hasOwn(values, field.id) ? values[field.id] : field.value;
    if (Array.isArray(val)) return val.length === 0;
    return typeof val !== "string" || val.trim().length === 0;
  });

const areBriefValuesEqual = (
  a: AgentBriefValues[string] | undefined,
  b: AgentBriefValues[string] | undefined,
): boolean => {
  if (Array.isArray(a) && Array.isArray(b)) {
    return a.length === b.length && a.every((item, index) => item === b[index]);
  }
  return a === b;
};

const isBriefDirty = (
  fields: readonly AgentBriefField[],
  current: AgentBriefValues,
  baseline: AgentBriefValues,
): boolean =>
  fields.some((field) => {
    const cur = Object.hasOwn(current, field.id) ? current[field.id] : field.value;
    const base = Object.hasOwn(baseline, field.id) ? baseline[field.id] : field.value;
    return !areBriefValuesEqual(cur, base);
  });

const useAgentControlledState = <T,>(
  controlled: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
): readonly [T, (next: T) => void] => {
  const [internal, setInternal] = useState<T>(defaultValue);
  const value = controlled !== undefined ? controlled : internal;
  const setValue = useCallback(
    (next: T) => {
      if (controlled === undefined) setInternal(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [value, setValue] as const;
};

const stripAgentChatProps = (
  props: AgentChatScreenBaseProps & { data?: unknown; adapter?: unknown },
) => {
  const {
    data: _dt,
    adapter: _ad,
    status: _st,
    error: _err,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    shell: _sh,
    shellData: _shd,
    draft: _dr,
    defaultDraft: _ddr,
    onDraftChange: _odc,
    selectedAgentId: _sa,
    defaultSelectedAgentId: _dsa,
    onSelectAgent: _osa,
    briefValues: _bv,
    defaultBriefValues: _dbv,
    onBriefChange: _obc,
    onSubmitBrief: _osb,
    onResetBrief: _orb,
    onSendMessage: _osm,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
const AgentMessageRow = ({ message }: { message: AgentChatMessage }) => {
  const isUser = message.role === "user";
  return (
    <article
      data-slot="agent-chat-message"
      data-role={message.role}
      className={isUser ? "flex flex-col items-end gap-1" : "flex flex-col items-start gap-1"}
    >
      <div className="flex flex-wrap items-center gap-1.5 px-1 text-[11px] text-muted-foreground">
        <span className="font-medium text-foreground">{message.sender}</span>
        {message.agentRole && (
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[10px] font-medium text-foreground">
            {message.agentRole}
          </span>
        )}
        {message.stepTag && (
          <span className="rounded border border-border px-1.5 py-0.5 text-[10px]">
            {message.stepTag}
          </span>
        )}
        <span>{message.timestamp}</span>
      </div>
      <div className={agentChatMessageBubbleVariants({ role: message.role })}>
        <p className="m-0 whitespace-pre-wrap">{message.content}</p>
        {message.artifacts && message.artifacts.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {message.artifacts.map((artifact) => (
              <span
                key={artifact}
                className="inline-flex items-center gap-1 rounded-md border border-border bg-card px-2 py-0.5 font-mono text-[11px] text-foreground"
              >
                <Paperclip className="size-3 text-muted-foreground" aria-hidden="true" />
                <span>{artifact}</span>
              </span>
            ))}
          </div>
        )}
      </div>
    </article>
  );
};

const AgentQuickRepliesBar = ({
  replies,
  label,
  onPick,
}: {
  replies: readonly string[];
  label: string;
  onPick: (text: string) => void;
}) => {
  if (replies.length === 0) return null;
  return (
    <fieldset className="m-0 flex flex-wrap gap-1.5 border-0 px-4 pt-2 pb-1">
      <legend className="sr-only">{label}</legend>
      {replies.map((reply) => (
        <button
          key={reply}
          type="button"
          onClick={() => onPick(reply)}
          className="box-border cursor-pointer appearance-none rounded-lg border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {reply}
        </button>
      ))}
    </fieldset>
  );
};

const AgentThreadHeader = ({
  sessionTitle,
  orchestratorName,
  orchestratorStatus,
  labels,
}: {
  sessionTitle?: string;
  orchestratorName?: string;
  orchestratorStatus: AgentWorkerStatus;
  labels: AgentChatScreenLabels;
}) => (
  <header className="flex items-center justify-between gap-3 border-b border-border px-4 py-3">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-secondary text-info">
        <Bot className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="m-0 truncate text-sm font-semibold text-foreground">
          {sessionTitle ?? orchestratorName ?? labels.chatPanelLabel}
        </h2>
        {orchestratorName && sessionTitle && (
          <p className="m-0 truncate text-xs text-muted-foreground">{orchestratorName}</p>
        )}
      </div>
    </div>
    <span className={agentChatStatusBadgeVariants({ status: orchestratorStatus })}>
      <span
        aria-hidden="true"
        className={agentChatStatusDotVariants({ status: orchestratorStatus })}
      />
      <span>{labels.statusLabels[orchestratorStatus]}</span>
    </span>
  </header>
);

const AgentThreadComposer = ({
  draft,
  composerRef,
  labels,
  onDraftChange,
  onSend,
}: {
  draft: string;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  labels: AgentChatScreenLabels;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}) => {
  const canSend = draft.trim().length > 0;
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && canSend) {
      event.preventDefault();
      onSend();
    }
  };
  return (
    <div className="border-t border-border p-3">
      <div className="flex items-end gap-2 rounded-xl border border-border bg-background px-3 py-2 focus-within:border-ring/50 focus-within:ring-2 focus-within:ring-ring/20">
        <textarea
          ref={composerRef}
          rows={2}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={labels.composerPlaceholder}
          aria-label={labels.composerInputLabel}
          className="box-border min-w-0 flex-1 resize-none border-0 bg-transparent text-xs leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />
        <button
          type="button"
          disabled={!canSend}
          data-slot="agent-chat-send"
          onClick={onSend}
          className={agentChatPrimaryButtonClass}
        >
          <span>{labels.sendMessageAction}</span>
          <ArrowUp className="size-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

interface AgentThreadPaneProps {
  sessionTitle?: string;
  orchestratorName?: string;
  orchestratorStatus: AgentWorkerStatus;
  messages: readonly AgentChatMessage[];
  quickReplies: readonly string[];
  draft: string;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  labels: AgentChatScreenLabels;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}

const AgentThreadPane = (p: AgentThreadPaneProps) => {
  const handlePickReply = (text: string) => {
    p.onDraftChange(text);
    p.composerRef.current?.focus();
  };

  return (
    <section
      data-slot="agent-chat-thread-pane"
      className="flex min-h-0 min-w-0 flex-col border-b border-border @[860px]:border-r @[860px]:border-b-0"
    >
      <AgentThreadHeader
        sessionTitle={p.sessionTitle}
        orchestratorName={p.orchestratorName}
        orchestratorStatus={p.orchestratorStatus}
        labels={p.labels}
      />
      <div
        role="log"
        aria-label={p.labels.messagesRegionLabel}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={`${agentChatScrollClass} flex flex-col gap-4 p-4`}
      >
        {p.messages.map((message) => (
          <AgentMessageRow key={message.id} message={message} />
        ))}
      </div>
      <AgentQuickRepliesBar
        replies={p.quickReplies}
        label={p.labels.quickRepliesLabel}
        onPick={handlePickReply}
      />
      <AgentThreadComposer
        draft={p.draft}
        composerRef={p.composerRef}
        labels={p.labels}
        onDraftChange={p.onDraftChange}
        onSend={p.onSend}
      />
    </section>
  );
};
const AgentWorkerCardMeta = ({ summary, updatedAt }: { summary?: string; updatedAt?: string }) => {
  if (!summary && !updatedAt) return null;
  return (
    <div className="flex w-full items-center justify-between gap-2 text-[11px] text-muted-foreground">
      <span className="truncate">{summary ?? ""}</span>
      {updatedAt && <span className="shrink-0">{updatedAt}</span>}
    </div>
  );
};

const AgentWorkerProgressBar = ({
  progress,
  formatValue,
}: {
  progress: number;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex w-full items-center gap-2">
    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
      <div
        className="h-full rounded-full bg-primary transition-[width] duration-(--ui-duration-normal)"
        style={{ width: `${progress}%` }}
      />
    </div>
    <span className="shrink-0 font-mono text-[11px] text-muted-foreground">
      {formatAgentNumber(progress, formatValue)}%
    </span>
  </div>
);

const AgentWorkerCard = ({
  agent,
  selected,
  labels,
  formatValue,
  onSelect,
}: {
  agent: AgentWorkerItem;
  selected: boolean;
  labels: AgentChatScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: (agent: AgentWorkerItem) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agent-chat-worker-card"
    onClick={() => onSelect(agent)}
    className={agentChatWorkerCardVariants({ selected })}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 truncate text-xs font-semibold text-foreground">{agent.name}</p>
        <p className="m-0 truncate text-[11px] text-muted-foreground">{agent.role}</p>
      </div>
      <span className={agentChatStatusBadgeVariants({ status: agent.status })}>
        <span aria-hidden="true" className={agentChatStatusDotVariants({ status: agent.status })} />
        <span>{labels.statusLabels[agent.status]}</span>
      </span>
    </div>
    <p className="m-0 text-xs leading-snug text-foreground">{agent.currentStep}</p>
    <AgentWorkerProgressBar
      progress={clampAgentProgress(agent.progress)}
      formatValue={formatValue}
    />
    <AgentWorkerCardMeta summary={agent.summary} updatedAt={agent.updatedAt} />
  </button>
);

interface AgentSubagentsPanelProps {
  subagents: readonly AgentWorkerItem[];
  selectedAgentId: string;
  labels: AgentChatScreenLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agent: AgentWorkerItem) => void;
}

const AgentSubagentsPanel = ({
  subagents,
  selectedAgentId,
  labels,
  formatValue,
  onSelectAgent,
}: AgentSubagentsPanelProps) => {
  const runningCount = subagents.filter((item) => item.status === "running").length;

  return (
    <section
      data-slot="agent-chat-subagents"
      className="flex flex-col gap-2.5 border-b border-border p-4"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <Cpu className="size-4 text-info" aria-hidden="true" />
          <h2 className="m-0 text-xs font-semibold text-foreground">{labels.subagentsTitle}</h2>
        </div>
        <span className="text-[11px] text-muted-foreground">
          {labels.subagentsSummary(
            formatAgentNumber(runningCount, formatValue),
            formatAgentNumber(subagents.length, formatValue),
          )}
        </span>
      </div>
      {subagents.length === 0 ? (
        <p className="m-0 py-4 text-center text-xs text-muted-foreground">
          {labels.subagentsEmpty}
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          {subagents.map((agent) => (
            <AgentWorkerCard
              key={agent.id}
              agent={agent}
              selected={agent.id === selectedAgentId}
              labels={labels}
              formatValue={formatValue}
              onSelect={onSelectAgent}
            />
          ))}
        </div>
      )}
    </section>
  );
};
const AgentBriefTagList = ({
  tags,
  labels,
  onRemove,
}: {
  tags: readonly string[];
  labels: AgentChatScreenLabels;
  onRemove: (tag: string) => void;
}) => {
  if (tags.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5">
      {tags.map((tag) => (
        <span
          key={tag}
          className="inline-flex items-center gap-1 rounded-md bg-secondary px-2 py-0.5 text-[11px] font-medium text-foreground"
        >
          <span>{tag}</span>
          <button
            type="button"
            aria-label={labels.removeTagLabel(tag)}
            onClick={() => onRemove(tag)}
            className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
};

const AgentBriefTagsEditor = ({
  inputId,
  tags,
  labels,
  onChange,
}: {
  inputId: string;
  tags: readonly string[];
  labels: AgentChatScreenLabels;
  onChange: (next: readonly string[]) => void;
}) => {
  const [tagDraft, setTagDraft] = useState("");
  const commitTag = () => {
    const trimmed = tagDraft.trim();
    if (trimmed && !tags.includes(trimmed)) onChange([...tags, trimmed]);
    setTagDraft("");
  };
  const handleKey = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commitTag();
    }
  };

  return (
    <div className="flex flex-col gap-1.5">
      <AgentBriefTagList
        tags={tags}
        labels={labels}
        onRemove={(tag) => onChange(tags.filter((item) => item !== tag))}
      />
      <div className="flex items-center gap-1.5">
        <input
          id={inputId}
          type="text"
          value={tagDraft}
          onChange={(event) => setTagDraft(event.target.value)}
          onKeyDown={handleKey}
          placeholder={labels.addTagPlaceholder}
          className={agentChatInputClass}
        />
        <button type="button" onClick={commitTag} className={agentChatSecondaryButtonClass}>
          <Plus className="size-3" aria-hidden="true" />
          <span>{labels.addTagAction}</span>
        </button>
      </div>
    </div>
  );
};

const AgentBriefScalarControl = ({
  field,
  inputId,
  value,
  onChange,
}: {
  field: AgentBriefField;
  inputId: string;
  value: string;
  onChange: (next: string) => void;
}) => {
  if (field.type === "textarea") {
    return (
      <textarea
        id={inputId}
        rows={3}
        value={value}
        placeholder={field.placeholder}
        onChange={(event) => onChange(event.target.value)}
        className={`${agentChatInputClass} resize-y leading-relaxed`}
      />
    );
  }
  if (field.type === "select") {
    return (
      <select
        id={inputId}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className={agentChatInputClass}
      >
        {(field.options ?? []).map((opt) => (
          <option key={opt.value} value={opt.value}>
            {opt.label}
          </option>
        ))}
      </select>
    );
  }
  return (
    <input
      id={inputId}
      type="text"
      value={value}
      placeholder={field.placeholder}
      onChange={(event) => onChange(event.target.value)}
      className={agentChatInputClass}
    />
  );
};

const AgentBriefFieldControl = ({
  field,
  inputId,
  value,
  labels,
  onChange,
}: {
  field: AgentBriefField;
  inputId: string;
  value: AgentBriefValue;
  labels: AgentChatScreenLabels;
  onChange: (next: AgentBriefValue) => void;
}) => {
  if (field.type === "tags") {
    return (
      <AgentBriefTagsEditor
        inputId={inputId}
        tags={Array.isArray(value) ? value : []}
        labels={labels}
        onChange={onChange}
      />
    );
  }
  return (
    <AgentBriefScalarControl
      field={field}
      inputId={inputId}
      value={typeof value === "string" ? value : ""}
      onChange={onChange}
    />
  );
};
const AgentBriefHeader = ({
  title,
  subtitle,
  dirty,
  labels,
}: {
  title: string;
  subtitle?: string;
  dirty: boolean;
  labels: AgentChatScreenLabels;
}) => (
  <div className="flex flex-wrap items-start justify-between gap-2">
    <div className="min-w-0">
      <div className="flex items-center gap-1.5">
        <ClipboardList className="size-4 text-info" aria-hidden="true" />
        <h2 className="m-0 text-xs font-semibold text-foreground">{title}</h2>
      </div>
      {subtitle && <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">{subtitle}</p>}
    </div>
    <span
      className={
        dirty
          ? "rounded-full bg-warning/14 px-2 py-0.5 text-[11px] font-medium text-warning"
          : "rounded-full bg-success/12 px-2 py-0.5 text-[11px] font-medium text-success"
      }
    >
      {dirty ? labels.briefDirtyBadge : labels.briefSyncedBadge}
    </span>
  </div>
);

const AgentBriefFieldRow = ({
  field,
  inputId,
  value,
  labels,
  onChange,
}: {
  field: AgentBriefField;
  inputId: string;
  value: AgentBriefValue;
  labels: AgentChatScreenLabels;
  onChange: (next: AgentBriefValue) => void;
}) => (
  <div className="flex flex-col gap-1">
    <label htmlFor={inputId} className="text-xs font-medium text-foreground">
      {field.label}
      {field.required && (
        <span className="ml-0.5 text-destructive" aria-hidden="true">
          *
        </span>
      )}
    </label>
    <AgentBriefFieldControl
      field={field}
      inputId={inputId}
      value={value}
      labels={labels}
      onChange={onChange}
    />
    {field.helperText && (
      <p className="m-0 text-[11px] text-muted-foreground">{field.helperText}</p>
    )}
  </div>
);

const AgentBriefActions = ({
  dirty,
  resetLabel,
  submitLabel,
  onReset,
}: {
  dirty: boolean;
  resetLabel: string;
  submitLabel: string;
  onReset: () => void;
}) => (
  <div className="flex flex-wrap items-center justify-end gap-2 pt-1">
    <button
      type="button"
      disabled={!dirty}
      data-slot="agent-chat-brief-reset"
      onClick={onReset}
      className={agentChatSecondaryButtonClass}
    >
      <RotateCcw className="size-3.5" aria-hidden="true" />
      <span>{resetLabel}</span>
    </button>
    <button
      type="submit"
      data-slot="agent-chat-brief-submit"
      className={agentChatPrimaryButtonClass}
    >
      {submitLabel}
    </button>
  </div>
);

interface AgentBriefFormProps {
  brief?: AgentBriefConfig;
  values: AgentBriefValues;
  dirty: boolean;
  errorMessage: string;
  labels: AgentChatScreenLabels;
  onFieldChange: (fieldId: string, nextValue: AgentBriefValue) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const AgentBriefForm = (p: AgentBriefFormProps) => {
  const uid = useId();
  if (!p.brief || p.brief.fields.length === 0) return null;
  const title = p.brief.title ?? p.labels.briefDefaultTitle;
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    p.onSubmit();
  };

  return (
    <section data-slot="agent-chat-brief" className="flex flex-col gap-3 p-4">
      <AgentBriefHeader
        title={title}
        subtitle={p.brief.subtitle}
        dirty={p.dirty}
        labels={p.labels}
      />
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
        {p.brief.fields.map((field) => (
          <AgentBriefFieldRow
            key={field.id}
            field={field}
            inputId={`${uid}-${field.id}`}
            value={Object.hasOwn(p.values, field.id) ? p.values[field.id]! : field.value}
            labels={p.labels}
            onChange={(next) => p.onFieldChange(field.id, next)}
          />
        ))}
        {p.errorMessage && (
          <p
            role="alert"
            className="m-0 rounded-lg bg-destructive/12 px-2.5 py-1.5 text-xs text-destructive"
          >
            {p.errorMessage}
          </p>
        )}
        <AgentBriefActions
          dirty={p.dirty}
          resetLabel={p.labels.briefResetAction}
          submitLabel={p.labels.briefSubmitAction}
          onReset={p.onReset}
        />
      </form>
    </section>
  );
};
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
