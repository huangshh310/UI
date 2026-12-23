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
import {
  ArrowUp,
  Bot,
  ChevronDown,
  ClipboardList,
  FileText,
  Home,
  LayoutGrid,
  Mic,
  Paperclip,
  Plus,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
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
        true: "h-full min-h-0",
        false: "h-[740px] min-h-[560px] overflow-hidden rounded-2xl border border-border",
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
        idle: "bg-secondary text-muted-foreground",
        running: "bg-signal/10 text-signal",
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
      running: "bg-signal",
      waiting: "bg-warning",
      done: "bg-success",
      error: "bg-destructive",
    },
  },
  defaultVariants: { status: "idle" },
});

export const agentChatWorkerCardVariants = cva(
  "box-border inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 px-2.5 py-1 text-[11.5px] transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      selected: {
        true: "bg-card font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.05)]",
        false:
          "bg-secondary/65 font-normal text-muted-foreground shadow-[0_0_0_0.5px_transparent] hover:bg-secondary hover:text-foreground",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentChatMessageBubbleVariants = cva(
  "box-border flex flex-col gap-2 text-[13px] leading-[1.6]",
  {
    variants: {
      role: {
        user: "ml-auto max-w-[78%] rounded-2xl bg-secondary px-3.5 py-2 text-foreground",
        orchestrator: "w-full text-foreground",
        agent: "w-full text-foreground",
      },
    },
    defaultVariants: { role: "orchestrator" },
  },
);

export const agentChatHairlineCardClass =
  "rounded-xl bg-card shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.025)]";

export const agentChatComposerCardClass =
  "rounded-2xl bg-card px-3.5 pt-3 pb-2.5 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

export const agentChatComposerIconBtnClass =
  "box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring";

export const agentChatComposerApprovalVariants = cva(
  "box-border inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 px-2 text-[11.5px] transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring",
  {
    variants: {
      active: {
        true: "bg-secondary font-medium text-foreground",
        false: "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentChatComposerSendBtnClass =
  "box-border inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const agentChatInputClass =
  "box-border w-full rounded-lg border-0 bg-card px-2.5 py-1.5 text-[12px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) outline-none placeholder:text-muted-foreground focus:shadow-[0_0_0_1px_var(--ui-ring)]";

export const agentChatScrollClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const agentChatPrimaryButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3 py-1.5 text-[12px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const agentChatSecondaryButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center justify-center gap-1 rounded-lg border-0 bg-card px-2.5 py-1.5 text-[12px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:text-muted-foreground";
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
const AgentMessageArtifacts = ({ artifacts }: { artifacts?: readonly string[] }) => {
  if (!artifacts || artifacts.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-1.5 pt-0.5">
      {artifacts.map((artifact) => (
        <span
          key={artifact}
          className="inline-flex items-center gap-1.5 rounded-lg bg-card px-2 py-1 font-mono text-[11px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <Paperclip className="size-3 text-muted-foreground" aria-hidden="true" />
          <span>{artifact}</span>
        </span>
      ))}
    </div>
  );
};

const AgentMessageRow = ({ message }: { message: AgentChatMessage }) => {
  const isUser = message.role === "user";
  if (isUser) {
    return (
      <article
        data-slot="agent-chat-message"
        data-role="user"
        className="flex flex-col items-end gap-1"
      >
        <div className={agentChatMessageBubbleVariants({ role: "user" })}>
          <p className="m-0 whitespace-pre-wrap">{message.content}</p>
        </div>
      </article>
    );
  }
  return (
    <article
      data-slot="agent-chat-message"
      data-role={message.role}
      className="flex flex-col items-start gap-1.5"
    >
      <div className="flex flex-wrap items-center gap-1.5 text-[11.5px] text-muted-foreground">
        <LayoutGrid className="size-3.5 text-signal" aria-hidden="true" />
        <span className="font-medium text-foreground">{message.sender}</span>
        {message.stepTag && <span>· {message.stepTag}</span>}
        {message.agentRole && <span>· {message.agentRole}</span>}
        <span className="tabular-nums">{message.timestamp}</span>
      </div>
      <div className={agentChatMessageBubbleVariants({ role: message.role })}>
        <p className="m-0 whitespace-pre-wrap">{message.content}</p>
        <AgentMessageArtifacts artifacts={message.artifacts} />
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
    <fieldset className="m-0 flex flex-wrap gap-1.5 border-0 p-0 pb-2.5">
      <legend className="sr-only">{label}</legend>
      {replies.map((reply) => (
        <button
          key={reply}
          type="button"
          onClick={() => onPick(reply)}
          className="box-border cursor-pointer appearance-none rounded-lg border-0 bg-card px-2.5 py-1 text-[11.5px] text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          {reply}
        </button>
      ))}
    </fieldset>
  );
};

const AgentOrchestratorLine = ({ name }: { name: string }) => (
  <div className="mb-1.5 flex items-center gap-1.5 px-1 text-[11.5px]">
    <Sparkles className="size-3.5 text-muted-foreground" aria-hidden="true" />
    <span className="font-medium text-foreground">{name}</span>
    <span className="text-muted-foreground">按需分发并路由各子智能体任务</span>
  </div>
);

interface ComposerToolbarProps {
  canSend: boolean;
  approvalMode: boolean;
  sendLabel: string;
  onToggleApproval: () => void;
  onSend: () => void;
}

const AgentComposerToolbar = (p: ComposerToolbarProps) => (
  <div className="mt-2 flex items-center justify-between gap-2">
    <div className="flex items-center gap-1">
      <button type="button" aria-label="添加上下文" className={agentChatComposerIconBtnClass}>
        <Plus className="size-3.5" aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-pressed={p.approvalMode}
        onClick={p.onToggleApproval}
        className={agentChatComposerApprovalVariants({ active: p.approvalMode })}
      >
        <ShieldCheck className="size-3.5" aria-hidden="true" />
        <span>请求审批</span>
      </button>
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-1 px-1.5 text-[11.5px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <span
        className="inline-flex size-7 items-center justify-center text-muted-foreground"
        aria-hidden="true"
      >
        <Mic className="size-3.5" />
      </span>
      <button
        type="button"
        disabled={!p.canSend}
        aria-label={p.sendLabel}
        data-slot="agent-chat-send"
        onClick={p.onSend}
        className={agentChatComposerSendBtnClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

interface ThreadComposerProps {
  orchestratorName?: string;
  draft: string;
  composerRef: RefObject<HTMLTextAreaElement | null>;
  labels: AgentChatScreenLabels;
  quickReplies: readonly string[];
  onPickReply: (text: string) => void;
  onDraftChange: (value: string) => void;
  onSend: () => void;
}

const AgentThreadComposer = ({
  orchestratorName,
  draft,
  composerRef,
  labels,
  quickReplies,
  onPickReply,
  onDraftChange,
  onSend,
}: ThreadComposerProps) => {
  const [approvalMode, setApprovalMode] = useState(false);
  const canSend = draft.trim().length > 0;
  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === "Enter" && !event.shiftKey && canSend) {
      event.preventDefault();
      onSend();
    }
  };
  return (
    <div className="mx-auto w-full max-w-[620px] shrink-0 px-6 pt-1 pb-4">
      <AgentQuickRepliesBar
        replies={quickReplies}
        label={labels.quickRepliesLabel}
        onPick={onPickReply}
      />
      <AgentOrchestratorLine name={orchestratorName ?? labels.chatPanelLabel} />
      <div className={agentChatComposerCardClass}>
        <textarea
          ref={composerRef}
          rows={2}
          value={draft}
          onChange={(event) => onDraftChange(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={labels.composerPlaceholder}
          aria-label={labels.composerInputLabel}
          className="box-border block w-full resize-none border-0 bg-transparent text-[13px] leading-relaxed text-foreground outline-none placeholder:text-muted-foreground"
        />
        <AgentComposerToolbar
          canSend={canSend}
          approvalMode={approvalMode}
          sendLabel={labels.sendMessageAction}
          onToggleApproval={() => setApprovalMode((prev) => !prev)}
          onSend={onSend}
        />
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
  subagentsSlot?: ReactNode;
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
      className="flex min-h-0 min-w-0 flex-1 flex-col bg-card"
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
        className={`${agentChatScrollClass} px-6 pt-2 pb-4`}
      >
        <div className="mx-auto flex w-full max-w-[580px] flex-col gap-5">
          {p.messages.map((message) => (
            <AgentMessageRow key={message.id} message={message} />
          ))}
          {p.subagentsSlot}
        </div>
      </div>
      <AgentThreadComposer
        orchestratorName={p.orchestratorName}
        draft={p.draft}
        composerRef={p.composerRef}
        labels={p.labels}
        quickReplies={p.quickReplies}
        onPickReply={handlePickReply}
        onDraftChange={p.onDraftChange}
        onSend={p.onSend}
      />
    </section>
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
  <header className="flex h-12 shrink-0 items-center justify-between gap-3 px-4">
    <div className="flex min-w-0 items-center gap-1.5 text-[12.5px]">
      <Home className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <span className="shrink-0 text-muted-foreground">首页</span>
      <span className="shrink-0 text-muted-foreground/60" aria-hidden="true">
        /
      </span>
      <h2 className="m-0 truncate text-[13px] font-medium text-foreground">
        {sessionTitle ?? orchestratorName ?? labels.chatPanelLabel}
      </h2>
      <ChevronDown className="size-3.5 shrink-0 text-muted-foreground/70" aria-hidden="true" />
    </div>
    <span className="inline-flex shrink-0 items-center gap-1.5 text-[11px] text-muted-foreground">
      <span
        aria-hidden="true"
        className={agentChatStatusDotVariants({ status: orchestratorStatus })}
      />
      <span>{labels.statusLabels[orchestratorStatus]}</span>
    </span>
  </header>
);

const AgentSelectedDetail = ({
  agent,
  labels,
  formatValue,
}: {
  agent: AgentWorkerItem;
  labels: AgentChatScreenLabels;
  formatValue?: (value: number) => string;
}) => {
  const progress = clampAgentProgress(agent.progress);
  return (
    <div className="flex flex-col gap-1.5 rounded-xl bg-secondary/45 px-3 py-2 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="flex items-center justify-between gap-2 text-[11.5px]">
        <div className="flex min-w-0 items-center gap-1.5">
          <span className="truncate font-medium text-foreground">{agent.name}</span>
          <span className="truncate text-muted-foreground">· {agent.role}</span>
        </div>
        <span className="shrink-0 text-[11px] text-muted-foreground">
          {labels.statusLabels[agent.status]}
          {agent.updatedAt ? ` · ${agent.updatedAt}` : ""}
        </span>
      </div>
      <p className="m-0 text-[12px] leading-snug text-foreground/90">{agent.currentStep}</p>
      <div className="flex items-center gap-2">
        <div className="h-[3px] flex-1 overflow-hidden rounded-full bg-secondary">
          <div
            className="h-full rounded-full bg-signal transition-[width] duration-(--ui-duration-normal)"
            style={{ width: `${progress}%` }}
          />
        </div>
        <span className="shrink-0 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          {formatAgentNumber(progress, formatValue)}%
        </span>
      </div>
      {agent.summary && <p className="m-0 text-[11px] text-muted-foreground">{agent.summary}</p>}
    </div>
  );
};

interface AgentSubagentsPanelProps {
  subagents: readonly AgentWorkerItem[];
  selectedAgentId: string;
  labels: AgentChatScreenLabels;
  formatValue?: (value: number) => string;
  onSelectAgent: (agent: AgentWorkerItem) => void;
}

const AgentWorkerPill = ({
  agent,
  selected,
  onSelect,
}: {
  agent: AgentWorkerItem;
  selected: boolean;
  onSelect: (agent: AgentWorkerItem) => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agent-chat-worker-card"
    onClick={() => onSelect(agent)}
    className={agentChatWorkerCardVariants({ selected })}
  >
    <Bot className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
    <span>{agent.name}</span>
    <span aria-hidden="true" className={agentChatStatusDotVariants({ status: agent.status })} />
  </button>
);

const AgentSubagentsPanel = ({
  subagents,
  selectedAgentId,
  labels,
  formatValue,
  onSelectAgent,
}: AgentSubagentsPanelProps) => {
  const runningCount = subagents.filter((item) => item.status === "running").length;
  const activeAgent = subagents.find((item) => item.id === selectedAgentId) ?? subagents[0];

  return (
    <section data-slot="agent-chat-subagents" className="flex flex-col gap-2 pt-1">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-[11.5px] font-medium text-muted-foreground">
          {labels.subagentsTitle}
        </h3>
        <span className="text-[11px] text-muted-foreground tabular-nums">
          {labels.subagentsSummary(
            formatAgentNumber(runningCount, formatValue),
            formatAgentNumber(subagents.length, formatValue),
          )}
        </span>
      </div>
      {subagents.length === 0 ? (
        <p className="m-0 py-2 text-xs text-muted-foreground">{labels.subagentsEmpty}</p>
      ) : (
        <>
          <div className="flex flex-wrap gap-1.5">
            {subagents.map((agent) => (
              <AgentWorkerPill
                key={agent.id}
                agent={agent}
                selected={agent.id === selectedAgentId}
                onSelect={onSelectAgent}
              />
            ))}
          </div>
          {activeAgent && (
            <AgentSelectedDetail agent={activeAgent} labels={labels} formatValue={formatValue} />
          )}
        </>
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
          className="inline-flex items-center gap-1 rounded-lg bg-card px-2 py-0.5 text-[11.5px] text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <span>{tag}</span>
          <button
            type="button"
            aria-label={labels.removeTagLabel(tag)}
            onClick={() => onRemove(tag)}
            className="box-border inline-flex size-4 cursor-pointer appearance-none items-center justify-center rounded border-0 bg-transparent p-0 text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
          >
            <X className="size-3" aria-hidden="true" />
          </button>
        </span>
      ))}
    </div>
  );
};

interface AgentBriefTagsEditorProps {
  inputId: string;
  tags: readonly string[];
  labels: AgentChatScreenLabels;
  onChange: (next: readonly string[]) => void;
}

const AgentBriefTagsEditor = ({ inputId, tags, labels, onChange }: AgentBriefTagsEditorProps) => {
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
    <div className="flex flex-col gap-2">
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
        <button
          type="button"
          onClick={commitTag}
          className={`${agentChatSecondaryButtonClass} shrink-0`}
        >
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

const BriefAssetsList = ({ artifacts }: { artifacts: readonly string[] }) => (
  <div className="flex flex-col gap-1.5">
    {artifacts.length === 0 ? (
      <p className="m-0 py-6 text-center text-xs text-muted-foreground">暂无关联产物文件</p>
    ) : (
      artifacts.map((file) => (
        <div
          key={file}
          className={`${agentChatHairlineCardClass} flex items-center gap-2 px-2.5 py-2 text-[12px]`}
        >
          <FileText className="size-3.5 shrink-0 text-signal" aria-hidden="true" />
          <span className="truncate font-mono text-[11.5px] text-foreground">{file}</span>
        </div>
      ))
    )}
  </div>
);

const BriefActivityList = ({
  subagents,
  labels,
}: {
  subagents: readonly AgentWorkerItem[];
  labels: AgentChatScreenLabels;
}) => (
  <div className="flex flex-col gap-2">
    {subagents.map((agent) => {
      const pct = clampAgentProgress(agent.progress);
      return (
        <div key={agent.id} className={`${agentChatHairlineCardClass} flex flex-col gap-1.5 p-2.5`}>
          <div className="flex items-center justify-between gap-2">
            <span className="flex min-w-0 items-center gap-1.5 text-[12px] font-medium text-foreground">
              <span
                aria-hidden="true"
                className={agentChatStatusDotVariants({ status: agent.status })}
              />
              <span className="truncate">{agent.name}</span>
            </span>
            <span className="shrink-0 text-[11px] text-muted-foreground">
              {labels.statusLabels[agent.status]}
            </span>
          </div>
          <p className="m-0 text-[11.5px] leading-snug text-muted-foreground">
            {agent.currentStep}
          </p>
          <div className="h-[3px] overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-signal" style={{ width: `${pct}%` }} />
          </div>
        </div>
      );
    })}
  </div>
);
type BriefPanelTab = "brief" | "assets" | "activity";

const BRIEF_TABS: readonly { id: BriefPanelTab; label: string }[] = [
  { id: "brief", label: "简报" },
  { id: "assets", label: "产物" },
  { id: "activity", label: "动态" },
];

const BriefSegmentedTabs = ({
  active,
  onSelect,
}: {
  active: BriefPanelTab;
  onSelect: (tab: BriefPanelTab) => void;
}) => (
  <div
    role="tablist"
    aria-label="简报视图"
    className="grid grid-cols-3 rounded-lg bg-secondary/80 p-0.5"
  >
    {BRIEF_TABS.map((tab) => {
      const selected = active === tab.id;
      return (
        <button
          key={tab.id}
          type="button"
          role="tab"
          aria-selected={selected}
          onClick={() => onSelect(tab.id)}
          className={
            selected
              ? "box-border cursor-pointer appearance-none rounded-md border-0 bg-card py-1 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.04)] outline-none"
              : "box-border cursor-pointer appearance-none rounded-md border-0 bg-transparent py-1 text-[11.5px] text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:text-foreground"
          }
        >
          {tab.label}
        </button>
      );
    })}
  </div>
);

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
  <div className={`${agentChatHairlineCardClass} flex items-start justify-between gap-2.5 p-2.5`}>
    <div className="flex min-w-0 items-start gap-2">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-secondary text-foreground">
        <ClipboardList className="size-4" aria-hidden="true" />
      </span>
      <div className="min-w-0">
        <h2 className="m-0 truncate text-[12.5px] font-semibold text-foreground">{title}</h2>
        {subtitle && (
          <p className="m-0 mt-0.5 line-clamp-2 text-[11px] leading-snug text-muted-foreground">
            {subtitle}
          </p>
        )}
      </div>
    </div>
    <span
      className={
        dirty
          ? "shrink-0 rounded-full bg-warning/14 px-2 py-0.5 text-[10.5px] font-medium text-warning"
          : "shrink-0 rounded-full bg-success/12 px-2 py-0.5 text-[10.5px] font-medium text-success"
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
    <label htmlFor={inputId} className="text-[11.5px] font-medium text-muted-foreground">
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
      <p className="m-0 text-[10.5px] text-muted-foreground">{field.helperText}</p>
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
  <div className="sticky bottom-0 -mx-4 -mb-3.5 flex items-center justify-between gap-2 border-t border-border/80 bg-card/95 px-4 py-2.5 backdrop-blur-xs">
    <button
      type="button"
      disabled={!dirty}
      data-slot="agent-chat-brief-reset"
      onClick={onReset}
      className={agentChatSecondaryButtonClass}
    >
      <RotateCcw className="size-3" aria-hidden="true" />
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

interface BriefFormBodyProps {
  uid: string;
  brief: AgentBriefConfig;
  values: AgentBriefValues;
  dirty: boolean;
  errorMessage: string;
  labels: AgentChatScreenLabels;
  onFieldChange: (fieldId: string, nextValue: AgentBriefValue) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const BriefFormBody = (p: BriefFormBodyProps) => {
  const handleFormSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    p.onSubmit();
  };
  return (
    <>
      <AgentBriefHeader
        title={p.brief.title ?? p.labels.briefDefaultTitle}
        subtitle={p.brief.subtitle}
        dirty={p.dirty}
        labels={p.labels}
      />
      <form onSubmit={handleFormSubmit} className="flex flex-col gap-3">
        {p.brief.fields.map((field) => (
          <AgentBriefFieldRow
            key={field.id}
            field={field}
            inputId={`${p.uid}-${field.id}`}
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
    </>
  );
};

interface AgentBriefFormProps {
  brief?: AgentBriefConfig;
  values: AgentBriefValues;
  dirty: boolean;
  errorMessage: string;
  labels: AgentChatScreenLabels;
  artifacts?: readonly string[];
  subagents?: readonly AgentWorkerItem[];
  onFieldChange: (fieldId: string, nextValue: AgentBriefValue) => void;
  onSubmit: () => void;
  onReset: () => void;
}

const AgentBriefForm = (p: AgentBriefFormProps) => {
  const uid = useId();
  const [activeTab, setActiveTab] = useState<BriefPanelTab>("brief");
  if (!p.brief || p.brief.fields.length === 0) return null;

  return (
    <section data-slot="agent-chat-brief" className="flex flex-col gap-3">
      <BriefSegmentedTabs active={activeTab} onSelect={setActiveTab} />
      {activeTab === "assets" && <BriefAssetsList artifacts={p.artifacts ?? []} />}
      {activeTab === "activity" && (
        <BriefActivityList subagents={p.subagents ?? []} labels={p.labels} />
      )}
      {activeTab === "brief" && (
        <BriefFormBody
          uid={uid}
          brief={p.brief}
          values={p.values}
          dirty={p.dirty}
          errorMessage={p.errorMessage}
          labels={p.labels}
          onFieldChange={p.onFieldChange}
          onSubmit={p.onSubmit}
          onReset={p.onReset}
        />
      )}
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
