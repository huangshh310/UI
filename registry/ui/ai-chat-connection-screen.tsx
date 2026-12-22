// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatConnectionScreen：对话式连接故障诊断与修复页。
 * 左侧呈现诊断对话与自动修复说明，右侧呈现逐步检查清单，底部保存按钮受全项通过门禁约束。
 */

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
  AlertCircle,
  CheckCircle2,
  Clock,
  PlugZap,
  RefreshCw,
  Save,
  SendHorizontal,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Wrench,
  XCircle,
} from "lucide-react";
import {
  type ComponentProps,
  type FormEvent,
  type ReactNode,
  useCallback,
  useId,
  useMemo,
  useState,
} from "react";

export const aiChatConnectionRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      embedded: {
        false: "h-[680px] min-h-[540px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-[540px]",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const aiChatConnectionStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium",
  {
    variants: {
      tone: {
        passed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
        warning: "bg-warning/14 text-warning",
        pending: "bg-muted text-muted-foreground",
        running: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { tone: "pending" },
  },
);

export const connectionStepIndexVariants = cva(
  "inline-flex size-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold",
  {
    variants: {
      tone: {
        passed: "bg-success/12 text-success",
        failed: "bg-destructive/12 text-destructive",
        warning: "bg-warning/14 text-warning",
        pending: "bg-muted text-muted-foreground",
        running: "bg-secondary text-foreground",
      },
    },
    defaultVariants: { tone: "pending" },
  },
);

export const connectionPrimaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-3.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const connectionSecondaryButtonClass =
  "box-border inline-flex h-8 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-card px-3 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const connectionCompactButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border border-border bg-secondary px-2.5 text-xs font-medium text-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground";

export const connectionChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-full border border-border bg-card px-2.5 py-1 text-[11px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const connectionScrollAreaClass =
  "min-h-0 flex-1 overflow-y-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 单步连接诊断检查状态 */
export type AiConnectionCheckStatus = "passed" | "failed" | "warning" | "pending" | "running";

/** 自动修复操作项 */
export interface AiConnectionRepairAction {
  id: string;
  title: string;
  description: string;
  targetCheckId: string;
  commandHint?: string;
  applied?: boolean;
  autoRetest?: boolean;
}

/** 诊断对话消息 */
export interface AiConnectionChatMessage {
  id: string;
  role: "user" | "assistant";
  author?: string;
  timestamp?: string;
  content: string;
  repairId?: string;
  repair?: AiConnectionRepairAction;
}

/** 逐步诊断检查条目 */
export interface AiConnectionCheckItem {
  id: string;
  step?: number;
  title: string;
  description?: string;
  status: AiConnectionCheckStatus;
  detail?: string;
  latencyMs?: number;
  repairId?: string;
}

/** AiChatConnectionScreen 数据模型 */
export interface AiChatConnectionData {
  connectionName: string;
  connectorType?: string;
  endpoint?: string;
  lastCheckedAt?: string;
  diagnosisSummary?: string;
  saved?: boolean;
  messages: readonly AiConnectionChatMessage[];
  repairs?: readonly AiConnectionRepairAction[];
  checks: readonly AiConnectionCheckItem[];
  composerPlaceholder?: string;
  quickPrompts?: readonly string[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AiChatConnectionLabels extends DataStateLabels {
  chatRegionLabel: string;
  checksRegionLabel: string;
  composerLabel: string;
  composerPlaceholder: string;
  sendAction: string;
  userAuthor: string;
  assistantAuthor: string;
  retestCheck: string;
  retestAll: string;
  applyRepair: string;
  repairApplied: string;
  retestRequiredHint: string;
  saveConnection: string;
  connectionSaved: string;
  checklistTitle: string;
  checklistSummary: (passed: string, total: string) => string;
  pendingCountBadge: (remaining: string) => string;
  readyBadge: string;
  gateBlockedNotice: (remaining: string) => string;
  gateReadyNotice: (total: string) => string;
  gateSavedNotice: string;
  gateEmptyNotice: string;
  lastCheckedPrefix: (time: string) => string;
  statusPassed: string;
  statusFailed: string;
  statusWarning: string;
  statusPending: string;
  statusRunning: string;
  latencyUnit: (ms: string) => string;
}

export interface AiChatConnectionScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前聚焦检查项 ID */
  selectedCheckId?: string;
  /** 非受控初始聚焦检查项 ID */
  defaultSelectedCheckId?: string;
  /** 选中检查项回调 */
  onSelectCheck?: (checkId: string) => void;
  /** 受控已应用自动修复 ID 列表 */
  appliedRepairIds?: readonly string[];
  /** 非受控初始已应用自动修复 ID 列表 */
  defaultAppliedRepairIds?: readonly string[];
  /** 受控保存完成状态 */
  saved?: boolean;
  /** 非受控初始保存完成状态 */
  defaultSaved?: boolean;
  /** 发送诊断追问或说明回调 */
  onSendMessage?: (content: string) => void;
  /** 单步重新测试回调 */
  onRetestCheck?: (checkId: string) => void;
  /** 全部重测回调 */
  onRetestAll?: () => void;
  /** 应用自动修复项回调 */
  onApplyRepair?: (repairId: string) => void;
  /** 全部检查通过后保存连接配置回调 */
  onSaveConnection?: () => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AiChatConnectionLabels>;
}

export type AiChatConnectionScreenProps<TSource = AiChatConnectionData> =
  AiChatConnectionScreenBaseProps & DataSourceProps<AiChatConnectionData, TSource>;
const DEFAULT_AI_CHAT_CONNECTION_LABELS: AiChatConnectionLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  chatRegionLabel: "连接故障诊断对话与修复说明",
  checksRegionLabel: "逐步连接诊断检查清单",
  composerLabel: "补充故障现象或提问诊断建议",
  composerPlaceholder: "输入错误日志、网关配置或继续追问修复步骤…",
  sendAction: "发送",
  userAuthor: "操作员",
  assistantAuthor: "诊断助手",
  retestCheck: "重新测试",
  retestAll: "全部重测",
  applyRepair: "应用自动修复",
  repairApplied: "已应用修复",
  retestRequiredHint: "修复已应用，请点击重新测试以确认通过",
  saveConnection: "保存连接配置",
  connectionSaved: "已保存连接配置",
  checklistTitle: "逐步诊断检查清单",
  checklistSummary: (passed, total) => `已通过 ${passed}/${total}`,
  pendingCountBadge: (remaining) => `待修复 ${remaining} 项`,
  readyBadge: "全部检查通过",
  gateBlockedNotice: (remaining) => `待修复 ${remaining} 项检查，全部通过后才可保存连接配置`,
  gateReadyNotice: (total) => `全部 ${total} 项诊断检查已通过，可以保存连接配置`,
  gateSavedNotice: "连接配置已保存并生效",
  gateEmptyNotice: "暂无诊断检查项，无法保存连接配置",
  lastCheckedPrefix: (time) => `最近检测：${time}`,
  statusPassed: "已通过",
  statusFailed: "检查失败",
  statusWarning: "需关注",
  statusPending: "待测试",
  statusRunning: "检测中",
  latencyUnit: (ms) => `${ms} ms`,
};

interface ResolvedConnectionCheck extends AiConnectionCheckItem {
  stepNumber: number;
  effectiveStatus: AiConnectionCheckStatus;
  linkedRepairs: readonly AiConnectionRepairAction[];
  hasUnappliedRepair: boolean;
  needsRetest: boolean;
}

interface ConnectionDerivedState {
  repairs: readonly AiConnectionRepairAction[];
  repairById: ReadonlyMap<string, AiConnectionRepairAction>;
  appliedRepairSet: ReadonlySet<string>;
  checks: readonly ResolvedConnectionCheck[];
  passedCount: number;
  remainingCount: number;
  canSave: boolean;
  isSaved: boolean;
}

const formatConnectionNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const isAiChatConnectionDataEmpty = (data?: AiChatConnectionData): boolean => {
  if (!data) return true;
  return data.checks.length === 0 && data.messages.length === 0;
};

const collectConnectionRepairs = (
  model: AiChatConnectionData,
): readonly AiConnectionRepairAction[] => {
  const map = new Map<string, AiConnectionRepairAction>();
  for (const repair of model.repairs ?? []) {
    map.set(repair.id, repair);
  }
  for (const msg of model.messages) {
    if (msg.repair && !map.has(msg.repair.id)) map.set(msg.repair.id, msg.repair);
  }
  return [...map.values()];
};

const getLinkedRepairs = (
  check: AiConnectionCheckItem,
  repairs: readonly AiConnectionRepairAction[],
): readonly AiConnectionRepairAction[] =>
  repairs.filter((repair) => repair.id === check.repairId || repair.targetCheckId === check.id);

const resolveCheckItem = (
  check: AiConnectionCheckItem,
  index: number,
  repairs: readonly AiConnectionRepairAction[],
  appliedSet: ReadonlySet<string>,
  passedCheckSet: ReadonlySet<string>,
): ResolvedConnectionCheck => {
  const linkedRepairs = getLinkedRepairs(check, repairs);
  const hasUnappliedRepair = linkedRepairs.some((repair) => !appliedSet.has(repair.id));
  const allRepairsApplied = linkedRepairs.length > 0 && !hasUnappliedRepair;
  let effectiveStatus: AiConnectionCheckStatus = check.status;
  if (check.status === "passed" || passedCheckSet.has(check.id)) {
    effectiveStatus = "passed";
  } else if (allRepairsApplied) {
    effectiveStatus = "pending";
  }

  return {
    ...check,
    stepNumber: check.step ?? index + 1,
    effectiveStatus,
    linkedRepairs,
    hasUnappliedRepair,
    needsRetest: effectiveStatus !== "passed" && allRepairsApplied,
  };
};

const deriveConnectionState = (
  model: AiChatConnectionData,
  appliedRepairIds: readonly string[],
  passedCheckIds: readonly string[],
  saved: boolean,
): ConnectionDerivedState => {
  const repairs = collectConnectionRepairs(model);
  const repairById = new Map(repairs.map((item) => [item.id, item]));
  const appliedRepairSet = new Set<string>(appliedRepairIds);
  for (const repair of repairs) {
    if (repair.applied) appliedRepairSet.add(repair.id);
  }
  const passedCheckSet = new Set<string>(passedCheckIds);
  const checks = model.checks.map((item, index) =>
    resolveCheckItem(item, index, repairs, appliedRepairSet, passedCheckSet),
  );
  const passedCount = checks.filter((item) => item.effectiveStatus === "passed").length;
  const remainingCount = checks.length - passedCount;

  return {
    repairs,
    repairById,
    appliedRepairSet,
    checks,
    passedCount,
    remainingCount,
    canSave: checks.length > 0 && remainingCount === 0,
    isSaved: Boolean(saved || model.saved),
  };
};

const getConnectionStatusLabel = (
  status: AiConnectionCheckStatus,
  labels: AiChatConnectionLabels,
): string => {
  if (status === "passed") return labels.statusPassed;
  if (status === "failed") return labels.statusFailed;
  if (status === "warning") return labels.statusWarning;
  if (status === "running") return labels.statusRunning;
  return labels.statusPending;
};

const collectChatReferencedRepairIds = (
  messages: AiChatConnectionData["messages"],
): ReadonlySet<string> => {
  const ids = new Set<string>();
  for (const msg of messages) {
    const id = msg.repairId ?? msg.repair?.id;
    if (id) ids.add(id);
  }
  return ids;
};

const useConnectionControlledState = <T,>(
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

const stripConnectionScreenProps = (
  props: AiChatConnectionScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    shellData: _sd,
    selectedCheckId: _sci,
    defaultSelectedCheckId: _dsci,
    onSelectCheck: _osc,
    appliedRepairIds: _ari,
    defaultAppliedRepairIds: _dari,
    saved: _sv,
    defaultSaved: _dsv,
    onSendMessage: _osm,
    onRetestCheck: _orc,
    onRetestAll: _ora,
    onApplyRepair: _oar,
    onSaveConnection: _osvc,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface ConnectionChatPaneProps {
  regionLabel: string;
  diagnosisSummary?: string;
  lastCheckedAt?: string;
  messages: readonly AiConnectionChatMessage[];
  derived: ConnectionDerivedState;
  quickPrompts: readonly string[];
  composerPlaceholder?: string;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
  onSendMessage: (content: string) => void;
}

interface ConnectionRepairCardProps {
  repair: AiConnectionRepairAction;
  applied: boolean;
  labels: AiChatConnectionLabels;
  onApply: (repairId: string) => void;
}

const ConnectionRepairCard = ({ repair, applied, labels, onApply }: ConnectionRepairCardProps) => (
  <div
    data-slot="connection-repair-card"
    data-repair-id={repair.id}
    data-applied={applied ? "true" : "false"}
    className="mt-2.5 flex flex-col gap-2 rounded-xl border border-border bg-background p-3"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-xs font-semibold text-foreground">{repair.title}</p>
        <p className="m-0 mt-0.5 text-xs text-muted-foreground">{repair.description}</p>
      </div>
      {applied && (
        <span className={aiChatConnectionStatusVariants({ tone: "passed" })}>
          <CheckCircle2 className="size-3" aria-hidden="true" />
          {labels.repairApplied}
        </span>
      )}
    </div>
    {repair.commandHint && (
      <pre className="m-0 overflow-x-auto rounded-lg border border-border bg-muted px-2.5 py-1.5 font-mono text-[11px] text-foreground">
        {repair.commandHint}
      </pre>
    )}
    <div className="flex items-center justify-end">
      <button
        type="button"
        disabled={applied}
        aria-label={`${labels.applyRepair}：${repair.title}`}
        onClick={() => onApply(repair.id)}
        className={connectionCompactButtonClass}
      >
        {applied ? (
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Wrench className="size-3.5" aria-hidden="true" />
        )}
        {applied ? labels.repairApplied : labels.applyRepair}
      </button>
    </div>
  </div>
);

interface ConnectionChatBubbleProps {
  message: AiConnectionChatMessage;
  repair?: AiConnectionRepairAction;
  repairApplied: boolean;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
}

const ConnectionChatBubble = ({
  message,
  repair,
  repairApplied,
  labels,
  onApplyRepair,
}: ConnectionChatBubbleProps) => {
  const isUser = message.role === "user";
  const author = message.author ?? (isUser ? labels.userAuthor : labels.assistantAuthor);

  return (
    <article
      data-slot="connection-chat-message"
      data-role={message.role}
      className={cn("rounded-xl border border-border p-3", isUser ? "bg-secondary" : "bg-card")}
    >
      <div className="mb-1.5 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
        <span className="inline-flex items-center gap-1.5 font-medium text-foreground">
          {!isUser && <Sparkles className="size-3.5 text-info" aria-hidden="true" />}
          {author}
        </span>
        {message.timestamp && <span>{message.timestamp}</span>}
      </div>
      <p className="m-0 text-[13px] leading-relaxed text-foreground">{message.content}</p>
      {repair && (
        <ConnectionRepairCard
          repair={repair}
          applied={repairApplied}
          labels={labels}
          onApply={onApplyRepair}
        />
      )}
    </article>
  );
};

const ConnectionQuickPromptRow = ({
  prompts,
  onPick,
}: {
  prompts: readonly string[];
  onPick: (prompt: string) => void;
}) => {
  if (prompts.length === 0) return null;
  return (
    <div className="mb-2 flex flex-wrap gap-1.5">
      {prompts.map((prompt) => (
        <button
          key={prompt}
          type="button"
          onClick={() => onPick(prompt)}
          className={connectionChipButtonClass}
        >
          {prompt}
        </button>
      ))}
    </div>
  );
};

interface ConnectionComposerProps {
  quickPrompts: readonly string[];
  placeholder: string;
  labels: AiChatConnectionLabels;
  onSendMessage: (content: string) => void;
}

const ConnectionComposer = ({
  quickPrompts,
  placeholder,
  labels,
  onSendMessage,
}: ConnectionComposerProps) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSendMessage(text);
    setDraft("");
  };

  return (
    <div className="shrink-0 border-t border-border bg-background p-3">
      <ConnectionQuickPromptRow prompts={quickPrompts} onPick={onSendMessage} />
      <form onSubmit={handleSubmit} className="flex items-center gap-2">
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={placeholder}
          aria-label={labels.composerLabel}
          className="box-border h-9 min-w-0 flex-1 rounded-lg border border-border shadow-xs bg-card px-3 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring"
        />
        <button
          type="submit"
          disabled={!draft.trim()}
          aria-label={labels.sendAction}
          className="box-border inline-flex size-9 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-primary p-0 text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground"
        >
          <SendHorizontal className="size-4" aria-hidden="true" />
        </button>
      </form>
    </div>
  );
};

const ConnectionDiagnosisBanner = ({
  summary,
  lastCheckedAt,
  labels,
}: {
  summary?: string;
  lastCheckedAt?: string;
  labels: AiChatConnectionLabels;
}) => {
  if (!summary && !lastCheckedAt) return null;
  return (
    <div className="border-b border-border bg-card px-4 py-2.5">
      {summary && <p className="m-0 text-xs font-medium text-foreground">{summary}</p>}
      {lastCheckedAt && (
        <p className="m-0 mt-0.5 text-[11px] text-muted-foreground">
          {labels.lastCheckedPrefix(lastCheckedAt)}
        </p>
      )}
    </div>
  );
};

const ConnectionChatPane = ({
  regionLabel,
  diagnosisSummary,
  lastCheckedAt,
  messages,
  derived,
  quickPrompts,
  composerPlaceholder,
  labels,
  onApplyRepair,
  onSendMessage,
}: ConnectionChatPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="connection-chat-pane"
    className="flex min-h-0 flex-col border-b border-border bg-background @[820px]:border-r @[820px]:border-b-0"
  >
    <ConnectionDiagnosisBanner
      summary={diagnosisSummary}
      lastCheckedAt={lastCheckedAt}
      labels={labels}
    />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(connectionScrollAreaClass, "space-y-2.5 p-3")}
    >
      {messages.map((message) => {
        const repairId = message.repairId ?? message.repair?.id;
        const repair = repairId ? (derived.repairById.get(repairId) ?? message.repair) : undefined;
        return (
          <ConnectionChatBubble
            key={message.id}
            message={message}
            repair={repair}
            repairApplied={repair ? derived.appliedRepairSet.has(repair.id) : false}
            labels={labels}
            onApplyRepair={onApplyRepair}
          />
        );
      })}
    </div>
    <ConnectionComposer
      quickPrompts={quickPrompts}
      placeholder={composerPlaceholder ?? labels.composerPlaceholder}
      labels={labels}
      onSendMessage={onSendMessage}
    />
  </section>
);
const CheckStatusIcon = ({ status }: { status: AiConnectionCheckStatus }) => {
  if (status === "passed")
    return <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />;
  if (status === "failed")
    return <XCircle className="size-3.5 text-destructive" aria-hidden="true" />;
  if (status === "warning")
    return <AlertCircle className="size-3.5 text-warning" aria-hidden="true" />;
  return <Clock className="size-3.5 text-muted-foreground" aria-hidden="true" />;
};

interface CheckCardActionsProps {
  check: ResolvedConnectionCheck;
  inlineRepairs: readonly AiConnectionRepairAction[];
  appliedRepairSet: ReadonlySet<string>;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
  onRetestCheck: (checkId: string) => void;
}

const CheckCardActions = ({
  check,
  inlineRepairs,
  appliedRepairSet,
  labels,
  onApplyRepair,
  onRetestCheck,
}: CheckCardActionsProps) => (
  <div className="mt-2.5 flex flex-wrap items-center justify-end gap-2">
    {inlineRepairs.map((repair) => {
      const applied = appliedRepairSet.has(repair.id);
      return (
        <button
          key={repair.id}
          type="button"
          disabled={applied}
          aria-label={`${labels.applyRepair}：${repair.title}`}
          onClick={() => onApplyRepair(repair.id)}
          className={connectionCompactButtonClass}
        >
          <Wrench className="size-3.5" aria-hidden="true" />
          {applied ? labels.repairApplied : labels.applyRepair}
        </button>
      );
    })}
    <button
      type="button"
      aria-label={`${labels.retestCheck}：${check.title}`}
      onClick={() => onRetestCheck(check.id)}
      className={connectionCompactButtonClass}
    >
      <RefreshCw className="size-3.5" aria-hidden="true" />
      {labels.retestCheck}
    </button>
  </div>
);

interface ConnectionCheckHeaderProps {
  check: ResolvedConnectionCheck;
  selected: boolean;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSelectCheck: (checkId: string) => void;
}

const ConnectionCheckHeader = ({
  check,
  selected,
  labels,
  formatValue,
  onSelectCheck,
}: ConnectionCheckHeaderProps) => (
  <div className="flex items-start justify-between gap-2">
    <button
      type="button"
      aria-pressed={selected}
      onClick={() => onSelectCheck(check.id)}
      className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none items-start gap-2.5 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className={connectionStepIndexVariants({ tone: check.effectiveStatus })}>
        {formatConnectionNumber(check.stepNumber, formatValue)}
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[13px] font-semibold text-foreground">
          {check.title}
        </span>
        {check.description && (
          <span className="mt-0.5 block text-xs text-muted-foreground">{check.description}</span>
        )}
      </span>
    </button>
    <div className="flex shrink-0 items-center gap-1.5">
      {check.latencyMs !== undefined && (
        <span className="font-mono text-[11px] text-muted-foreground">
          {labels.latencyUnit(formatConnectionNumber(check.latencyMs, formatValue))}
        </span>
      )}
      <span className={aiChatConnectionStatusVariants({ tone: check.effectiveStatus })}>
        <CheckStatusIcon status={check.effectiveStatus} />
        {getConnectionStatusLabel(check.effectiveStatus, labels)}
      </span>
    </div>
  </div>
);

interface ConnectionCheckCardProps {
  check: ResolvedConnectionCheck;
  selected: boolean;
  inlineRepairs: readonly AiConnectionRepairAction[];
  appliedRepairSet: ReadonlySet<string>;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSelectCheck: (checkId: string) => void;
  onApplyRepair: (repairId: string) => void;
  onRetestCheck: (checkId: string) => void;
}

const ConnectionCheckCard = ({
  check,
  selected,
  inlineRepairs,
  appliedRepairSet,
  labels,
  formatValue,
  onSelectCheck,
  onApplyRepair,
  onRetestCheck,
}: ConnectionCheckCardProps) => (
  <li
    data-slot="connection-check-item"
    data-check-id={check.id}
    data-status={check.effectiveStatus}
    className={cn(
      "rounded-xl border bg-card p-3 transition-colors duration-(--ui-duration-fast)",
      selected ? "border-ring/50 bg-secondary/45" : "border-border",
    )}
  >
    <ConnectionCheckHeader
      check={check}
      selected={selected}
      labels={labels}
      formatValue={formatValue}
      onSelectCheck={onSelectCheck}
    />
    {check.detail && (
      <p
        className={cn(
          "m-0 mt-2 rounded-lg border border-border bg-background px-2.5 py-1.5 font-mono text-[11px]",
          check.effectiveStatus === "failed" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {check.detail}
      </p>
    )}
    {check.needsRetest && (
      <p className="m-0 mt-2 text-xs font-medium text-warning">{labels.retestRequiredHint}</p>
    )}
    <CheckCardActions
      check={check}
      inlineRepairs={inlineRepairs}
      appliedRepairSet={appliedRepairSet}
      labels={labels}
      onApplyRepair={onApplyRepair}
      onRetestCheck={onRetestCheck}
    />
  </li>
);
interface ConnectionChecksPaneProps {
  regionLabel: string;
  derived: ConnectionDerivedState;
  chatReferencedRepairIds: ReadonlySet<string>;
  selectedCheckId: string;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSelectCheck: (checkId: string) => void;
  onRetestCheck: (checkId: string) => void;
  onApplyRepair: (repairId: string) => void;
  onSaveConnection: () => void;
}

const resolveGateNotice = (
  derived: ConnectionDerivedState,
  labels: AiChatConnectionLabels,
  formatValue?: (value: number) => string,
): string => {
  if (derived.checks.length === 0) return labels.gateEmptyNotice;
  if (derived.isSaved) return labels.gateSavedNotice;
  if (derived.canSave) {
    return labels.gateReadyNotice(formatConnectionNumber(derived.checks.length, formatValue));
  }
  return labels.gateBlockedNotice(formatConnectionNumber(derived.remainingCount, formatValue));
};

interface ConnectionSaveGateFooterProps {
  derived: ConnectionDerivedState;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSaveConnection: () => void;
}

const ConnectionSaveGateFooter = ({
  derived,
  labels,
  formatValue,
  onSaveConnection,
}: ConnectionSaveGateFooterProps) => (
  <footer
    data-slot="connection-save-footer"
    data-pending-count={derived.remainingCount}
    className="flex shrink-0 flex-wrap items-center justify-between gap-2 border-t border-border bg-background px-4 py-3"
  >
    <div className="flex min-w-0 items-center gap-2 text-xs">
      {derived.canSave ? (
        <ShieldCheck className="size-4 shrink-0 text-success" aria-hidden="true" />
      ) : (
        <ShieldAlert className="size-4 shrink-0 text-warning" aria-hidden="true" />
      )}
      <p className={cn("m-0 font-medium", derived.canSave ? "text-success" : "text-foreground")}>
        {resolveGateNotice(derived, labels, formatValue)}
      </p>
    </div>
    <button
      type="button"
      disabled={!derived.canSave || derived.isSaved}
      onClick={onSaveConnection}
      className={connectionPrimaryButtonClass}
    >
      <Save className="size-3.5" aria-hidden="true" />
      {derived.isSaved ? labels.connectionSaved : labels.saveConnection}
    </button>
  </footer>
);

const ConnectionChecklistHeader = ({
  derived,
  labels,
  formatValue,
}: Pick<ConnectionChecksPaneProps, "derived" | "labels" | "formatValue">) => {
  const passedText = formatConnectionNumber(derived.passedCount, formatValue);
  const totalText = formatConnectionNumber(derived.checks.length, formatValue);

  return (
    <div className="flex shrink-0 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
      <h2 className="m-0 text-xs font-semibold text-foreground">{labels.checklistTitle}</h2>
      <span
        className={aiChatConnectionStatusVariants({
          tone: derived.canSave ? "passed" : "warning",
        })}
      >
        {labels.checklistSummary(passedText, totalText)}
      </span>
    </div>
  );
};

const ConnectionChecksPane = ({
  regionLabel,
  derived,
  chatReferencedRepairIds,
  selectedCheckId,
  labels,
  formatValue,
  onSelectCheck,
  onRetestCheck,
  onApplyRepair,
  onSaveConnection,
}: ConnectionChecksPaneProps) => (
  <section
    aria-label={regionLabel}
    data-slot="connection-checks-pane"
    className="flex min-h-0 flex-col bg-card"
  >
    <ConnectionChecklistHeader derived={derived} labels={labels} formatValue={formatValue} />
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(connectionScrollAreaClass, "p-4")}
    >
      <ol className="m-0 flex list-none flex-col gap-3 p-0">
        {derived.checks.map((check) => (
          <ConnectionCheckCard
            key={check.id}
            check={check}
            selected={selectedCheckId === check.id}
            inlineRepairs={check.linkedRepairs.filter((r) => !chatReferencedRepairIds.has(r.id))}
            appliedRepairSet={derived.appliedRepairSet}
            labels={labels}
            formatValue={formatValue}
            onSelectCheck={onSelectCheck}
            onApplyRepair={onApplyRepair}
            onRetestCheck={onRetestCheck}
          />
        ))}
      </ol>
    </div>
    <ConnectionSaveGateFooter
      derived={derived}
      labels={labels}
      formatValue={formatValue}
      onSaveConnection={onSaveConnection}
    />
  </section>
);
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
