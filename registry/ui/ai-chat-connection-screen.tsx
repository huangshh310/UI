// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatConnectionScreen：对话式连接故障诊断与修复页。
 * 左侧窄对话栏呈现根因说明与修复确认卡，右侧居中展示连接参数、统一检查清单与保存门禁。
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
  AlertTriangle,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Globe,
  KeyRound,
  LayoutGrid,
  Mic,
  Minus,
  PlugZap,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  ShieldCheck,
  SquarePen,
  Terminal,
  Wrench,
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
        false: "h-[740px] min-h-[580px] rounded-2xl border border-border shadow-xs",
        true: "h-full min-h-0",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const aiChatConnectionStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-medium leading-none",
  {
    variants: {
      tone: {
        passed: "bg-success/12 text-success",
        failed: "bg-warning/16 text-warning",
        warning: "bg-warning/16 text-warning",
        pending: "bg-secondary text-muted-foreground",
        running: "bg-signal/12 text-signal",
      },
    },
    defaultVariants: { tone: "pending" },
  },
);

export const connectionStepIndexVariants = cva(
  "inline-flex size-6 shrink-0 items-center justify-center rounded-md",
  {
    variants: {
      tone: {
        passed: "bg-success/12 text-success",
        failed: "bg-warning/16 text-warning",
        warning: "bg-warning/16 text-warning",
        pending: "bg-secondary text-muted-foreground",
        running: "bg-signal/12 text-signal",
      },
    },
    defaultVariants: { tone: "pending" },
  },
);

export const connectionPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const connectionSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const connectionCompactButtonClass =
  "box-border inline-flex h-6 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-card px-2 text-[11px] font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/75 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground";

export const connectionChipButtonClass =
  "box-border inline-flex cursor-pointer appearance-none items-center rounded-lg border-0 bg-card px-2 py-1 text-[11px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

export const connectionComposerCardClass =
  "rounded-2xl bg-card px-3 pt-2.5 pb-2 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring),0_2px_8px_rgba(0,0,0,0.04)]";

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
  messages: readonly AiConnectionChatMessage[];
  derived: ConnectionDerivedState;
  quickPrompts: readonly string[];
  composerPlaceholder?: string;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
  onSendMessage: (content: string) => void;
}

const ConnectionRepairCard = (p: {
  repair: AiConnectionRepairAction;
  applied: boolean;
  labels: AiChatConnectionLabels;
  onApply: (repairId: string) => void;
}) => (
  <div
    data-slot="connection-repair-card"
    data-repair-id={p.repair.id}
    data-applied={p.applied ? "true" : "false"}
    className="mt-2.5 flex flex-col gap-2 rounded-xl bg-card p-3 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]"
  >
    <div className="flex items-start justify-between gap-2">
      <div className="min-w-0">
        <p className="m-0 text-[12px] font-semibold text-foreground">{p.repair.title}</p>
        <p className="m-0 mt-0.5 text-[11.5px] leading-relaxed text-muted-foreground">
          {p.repair.description}
        </p>
      </div>
      {p.applied && (
        <span className={aiChatConnectionStatusVariants({ tone: "passed" })}>
          <CheckCircle2 className="size-3" aria-hidden="true" />
          {p.labels.repairApplied}
        </span>
      )}
    </div>
    {p.repair.commandHint && (
      <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/70 px-2.5 py-1.5 font-mono text-[10.5px] text-foreground">
        {p.repair.commandHint}
      </pre>
    )}
    <div className="flex items-center gap-1.5 pt-0.5">
      <button
        type="button"
        disabled={p.applied}
        aria-label={`${p.labels.applyRepair}：${p.repair.title}`}
        onClick={() => p.onApply(p.repair.id)}
        className={connectionPrimaryButtonClass}
      >
        {p.applied ? (
          <CheckCircle2 className="size-3.5 text-success" aria-hidden="true" />
        ) : (
          <Wrench className="size-3.5" aria-hidden="true" />
        )}
        {p.applied ? p.labels.repairApplied : p.labels.applyRepair}
      </button>
    </div>
  </div>
);

const ConnectionChatBubble = (p: {
  message: AiConnectionChatMessage;
  repair?: AiConnectionRepairAction;
  repairApplied: boolean;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
}) => {
  if (p.message.role === "user") {
    return (
      <article data-slot="connection-chat-message" data-role="user" className="flex justify-end">
        <div className="max-w-[88%] rounded-2xl bg-secondary px-3 py-2 text-[12.5px] leading-relaxed text-foreground">
          <p className="m-0">{p.message.content}</p>
        </div>
      </article>
    );
  }
  return (
    <article data-slot="connection-chat-message" data-role="assistant" className="space-y-1">
      <p className="m-0 text-[12.5px] leading-[1.6] text-foreground">{p.message.content}</p>
      {p.repair && (
        <ConnectionRepairCard
          repair={p.repair}
          applied={p.repairApplied}
          labels={p.labels}
          onApply={p.onApplyRepair}
        />
      )}
    </article>
  );
};

const ComposerToolbar = (p: { disabled: boolean; submitLabel: string }) => (
  <div className="mt-1.5 flex items-center justify-between gap-1.5">
    <div className="flex items-center gap-1 text-muted-foreground" aria-hidden="true">
      <Plus className="mx-1 size-3.5" />
      <ShieldCheck className="mx-1 size-3.5" />
    </div>
    <div className="flex items-center gap-1.5">
      <span className="inline-flex items-center gap-0.5 text-[11px] text-muted-foreground">
        <span>Auto</span>
        <ChevronDown className="size-3" aria-hidden="true" />
      </span>
      <Mic className="mx-0.5 size-3.5 text-muted-foreground" aria-hidden="true" />
      <button
        type="submit"
        disabled={p.disabled}
        aria-label={p.submitLabel}
        className={connectionPrimaryButtonClass}
      >
        <ArrowUp className="size-3.5" aria-hidden="true" />
      </button>
    </div>
  </div>
);

const ConnectionComposer = (p: {
  quickPrompts: readonly string[];
  placeholder: string;
  labels: AiChatConnectionLabels;
  onSendMessage: (content: string) => void;
}) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    p.onSendMessage(text);
    setDraft("");
  };

  return (
    <div className="shrink-0 bg-card px-3 pb-3">
      {p.quickPrompts.length > 0 && (
        <div className="mb-2 flex flex-wrap gap-1.5">
          {p.quickPrompts.map((prompt) => (
            <button
              key={prompt}
              type="button"
              onClick={() => p.onSendMessage(prompt)}
              className={connectionChipButtonClass}
            >
              {prompt}
            </button>
          ))}
        </div>
      )}
      <form onSubmit={handleSubmit} className={connectionComposerCardClass}>
        <input
          type="text"
          value={draft}
          onChange={(event) => setDraft(event.target.value)}
          placeholder={p.placeholder}
          aria-label={p.labels.composerLabel}
          className="box-border w-full min-w-0 border-0 bg-transparent py-1 text-[12.5px] text-foreground outline-none placeholder:text-muted-foreground"
        />
        <ComposerToolbar disabled={!draft.trim()} submitLabel={p.labels.sendAction} />
      </form>
    </div>
  );
};

const ConnectionChatPane = (p: ConnectionChatPaneProps) => (
  <section
    aria-label={p.regionLabel}
    data-slot="connection-chat-pane"
    className="flex min-h-0 flex-col border-b border-border/70 bg-card @[820px]:border-r @[820px]:border-b-0"
  >
    <div className="flex h-11 shrink-0 items-center justify-between gap-2 border-b border-border/60 px-3.5">
      <div className="flex items-center gap-1.5 text-[12.5px] font-medium text-foreground">
        <LayoutGrid className="size-3.5 text-signal" aria-hidden="true" />
        <span>{p.labels.assistantAuthor}</span>
      </div>
      <div className="flex items-center gap-2 text-muted-foreground" aria-hidden="true">
        <Clock className="size-3.5" />
        <SquarePen className="size-3.5" />
      </div>
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(connectionScrollAreaClass, "space-y-3 p-3.5")}
    >
      {p.messages.map((message) => {
        const repairId = message.repairId ?? message.repair?.id;
        const repair = repairId
          ? (p.derived.repairById.get(repairId) ?? message.repair)
          : undefined;
        return (
          <ConnectionChatBubble
            key={message.id}
            message={message}
            repair={repair}
            repairApplied={repair ? p.derived.appliedRepairSet.has(repair.id) : false}
            labels={p.labels}
            onApplyRepair={p.onApplyRepair}
          />
        );
      })}
    </div>
    <ConnectionComposer
      quickPrompts={p.quickPrompts}
      placeholder={p.composerPlaceholder ?? p.labels.composerPlaceholder}
      labels={p.labels}
      onSendMessage={p.onSendMessage}
    />
  </section>
);
const CheckStatusGlyph = ({ status }: { status: AiConnectionCheckStatus }) => {
  if (status === "passed") return <Check className="size-3.5" aria-hidden="true" />;
  if (status === "failed" || status === "warning") {
    return <AlertTriangle className="size-3.5" aria-hidden="true" />;
  }
  return <Minus className="size-3.5" aria-hidden="true" />;
};

const CheckRowActions = (p: {
  check: ResolvedConnectionCheck;
  inlineRepairs: readonly AiConnectionRepairAction[];
  appliedRepairSet: ReadonlySet<string>;
  labels: AiChatConnectionLabels;
  onApplyRepair: (repairId: string) => void;
  onRetestCheck: (checkId: string) => void;
}) => (
  <div className="flex shrink-0 items-center gap-1.5">
    {p.inlineRepairs.map((repair) => {
      const applied = p.appliedRepairSet.has(repair.id);
      return (
        <button
          key={repair.id}
          type="button"
          disabled={applied}
          aria-label={`${p.labels.applyRepair}：${repair.title}`}
          onClick={() => p.onApplyRepair(repair.id)}
          className={connectionCompactButtonClass}
        >
          <Wrench className="size-3" aria-hidden="true" />
          {applied ? p.labels.repairApplied : p.labels.applyRepair}
        </button>
      );
    })}
    <button
      type="button"
      aria-label={`${p.labels.retestCheck}：${p.check.title}`}
      onClick={() => p.onRetestCheck(p.check.id)}
      className={connectionCompactButtonClass}
    >
      <RefreshCw className="size-3" aria-hidden="true" />
      {p.labels.retestCheck}
    </button>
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

const CheckRowLead = (p: {
  check: ResolvedConnectionCheck;
  selected: boolean;
  subtitle?: string;
  onSelectCheck: (checkId: string) => void;
}) => {
  const isError = p.check.effectiveStatus === "failed";
  return (
    <button
      type="button"
      aria-pressed={p.selected}
      onClick={() => p.onSelectCheck(p.check.id)}
      className="box-border flex min-w-0 flex-1 cursor-pointer appearance-none items-start gap-2.5 border-0 bg-transparent p-0 text-left outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      <span className={connectionStepIndexVariants({ tone: p.check.effectiveStatus })}>
        <CheckStatusGlyph status={p.check.effectiveStatus} />
      </span>
      <span className="min-w-0">
        <span className="block truncate text-[12.5px] font-medium text-foreground">
          {p.check.title}
        </span>
        {p.subtitle && (
          <span
            className={cn(
              "mt-0.5 block truncate text-[11px]",
              isError || p.check.needsRetest ? "text-warning" : "text-muted-foreground",
              p.check.needsRetest && "font-medium",
            )}
          >
            {p.subtitle}
          </span>
        )}
      </span>
    </button>
  );
};

const ConnectionCheckCard = (p: ConnectionCheckCardProps) => {
  const subtitle = p.check.needsRetest
    ? p.labels.retestRequiredHint
    : (p.check.detail ?? p.check.description);

  return (
    <li
      data-slot="connection-check-item"
      data-check-id={p.check.id}
      data-status={p.check.effectiveStatus}
      className={cn(
        "flex items-center justify-between gap-3 px-3.5 py-2.5 transition-colors duration-(--ui-duration-fast)",
        p.selected ? "bg-secondary/45" : "bg-transparent hover:bg-secondary/25",
      )}
    >
      <CheckRowLead
        check={p.check}
        selected={p.selected}
        subtitle={subtitle}
        onSelectCheck={p.onSelectCheck}
      />
      <div className="flex shrink-0 items-center gap-2">
        {p.check.latencyMs !== undefined && (
          <span className="hidden font-mono text-[11px] text-muted-foreground tabular-nums @[520px]:inline">
            {p.labels.latencyUnit(formatConnectionNumber(p.check.latencyMs, p.formatValue))}
          </span>
        )}
        <CheckRowActions
          check={p.check}
          inlineRepairs={p.inlineRepairs}
          appliedRepairSet={p.appliedRepairSet}
          labels={p.labels}
          onApplyRepair={p.onApplyRepair}
          onRetestCheck={p.onRetestCheck}
        />
      </div>
    </li>
  );
};
interface ConnectionChecksPaneProps {
  regionLabel: string;
  model: AiChatConnectionData;
  derived: ConnectionDerivedState;
  chatReferencedRepairIds: ReadonlySet<string>;
  selectedCheckId: string;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onSelectCheck: (checkId: string) => void;
  onRetestCheck: (checkId: string) => void;
  onRetestAll: () => void;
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

const ConnectorIdentityHeader = (p: {
  model: AiChatConnectionData;
  derived: ConnectionDerivedState;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
}) => {
  const remainingText = formatConnectionNumber(p.derived.remainingCount, p.formatValue);
  const subtitleParts = [
    p.model.connectorType,
    p.model.lastCheckedAt ? p.labels.lastCheckedPrefix(p.model.lastCheckedAt) : undefined,
  ].filter(Boolean);

  return (
    <header data-slot="connection-header" className="flex items-center justify-between gap-3">
      <div className="flex min-w-0 items-center gap-3">
        <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_1px_2px_rgba(0,0,0,0.03)]">
          <PlugZap className="size-4" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <h2 className="m-0 truncate text-[14px] font-semibold text-foreground">
            {p.model.connectionName}
          </h2>
          {subtitleParts.length > 0 && (
            <p className="m-0 mt-0.5 truncate text-[11.5px] text-muted-foreground">
              {subtitleParts.join(" · ")}
            </p>
          )}
        </div>
      </div>
      <span
        className={aiChatConnectionStatusVariants({
          tone: p.derived.canSave ? "passed" : "failed",
        })}
      >
        {!p.derived.canSave && <AlertTriangle className="size-3" aria-hidden="true" />}
        {p.derived.canSave ? p.labels.readyBadge : p.labels.pendingCountBadge(remainingText)}
      </span>
    </header>
  );
};

const buildSettingRows = (model: AiChatConnectionData) => [
  ...(model.connectorType
    ? [{ icon: KeyRound, label: "认证方式", value: model.connectorType, mono: false }]
    : []),
  ...(model.endpoint
    ? [{ icon: Globe, label: "接入端点", value: model.endpoint, mono: true }]
    : []),
  ...(model.diagnosisSummary
    ? [{ icon: Terminal, label: "诊断说明", value: model.diagnosisSummary, mono: false }]
    : []),
];

const ConnectorSettingsCard = ({ model }: { model: AiChatConnectionData }) => {
  const rows = buildSettingRows(model);
  if (rows.length === 0) return null;
  return (
    <div className="space-y-2">
      <p className="m-0 text-[11.5px] font-medium text-muted-foreground">连接参数</p>
      <dl className="m-0 divide-y divide-border/60 rounded-xl bg-secondary/55">
        {rows.map(({ icon: Icon, label, value, mono }) => (
          <div
            key={label}
            className="grid grid-cols-[110px_minmax(0,1fr)] items-center gap-3 px-3.5 py-2.5"
          >
            <dt className="flex items-center gap-2 text-[11.5px] text-muted-foreground">
              <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
              <span>{label}</span>
            </dt>
            <dd
              className={cn(
                "m-0 truncate text-[12px] text-foreground",
                mono && "font-mono text-[11.5px]",
              )}
            >
              {value}
            </dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

const ConnectionGateActionRow = (p: {
  derived: ConnectionDerivedState;
  labels: AiChatConnectionLabels;
  formatValue?: (value: number) => string;
  onRetestAll: () => void;
  onSaveConnection: () => void;
}) => (
  <footer
    data-slot="connection-save-footer"
    data-pending-count={p.derived.remainingCount}
    className="flex flex-wrap items-center justify-between gap-3 pt-1"
  >
    <div className="flex min-w-0 items-center gap-1.5 text-[11.5px]">
      {p.derived.canSave ? (
        <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
      ) : (
        <ShieldAlert className="size-3.5 shrink-0 text-warning" aria-hidden="true" />
      )}
      <p
        className={cn(
          "m-0",
          p.derived.canSave ? "font-medium text-success" : "text-muted-foreground",
        )}
      >
        {resolveGateNotice(p.derived, p.labels, p.formatValue)}
      </p>
    </div>
    <div className="flex shrink-0 items-center gap-2">
      <button type="button" onClick={p.onRetestAll} className={connectionSecondaryButtonClass}>
        <RefreshCw className="size-3.5" aria-hidden="true" />
        {p.labels.retestAll}
      </button>
      <button
        type="button"
        disabled={!p.derived.canSave || p.derived.isSaved}
        onClick={p.onSaveConnection}
        className={connectionPrimaryButtonClass}
      >
        <Save className="size-3.5" aria-hidden="true" />
        {p.derived.isSaved ? p.labels.connectionSaved : p.labels.saveConnection}
      </button>
    </div>
  </footer>
);

const ConnectionChecksList = (p: ConnectionChecksPaneProps) => {
  const passedText = formatConnectionNumber(p.derived.passedCount, p.formatValue);
  const totalText = formatConnectionNumber(p.derived.checks.length, p.formatValue);
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2">
        <h3 className="m-0 text-[11.5px] font-medium text-muted-foreground">
          {p.labels.checklistTitle}
        </h3>
        <span className="text-[11.5px] text-muted-foreground tabular-nums">
          {p.labels.checklistSummary(passedText, totalText)}
        </span>
      </div>
      <ol className="m-0 list-none divide-y divide-border/60 overflow-hidden rounded-xl bg-card p-0 shadow-[0_0_0_0.5px_var(--ui-border),0_1px_3px_rgba(0,0,0,0.03)]">
        {p.derived.checks.map((check) => (
          <ConnectionCheckCard
            key={check.id}
            check={check}
            selected={p.selectedCheckId === check.id}
            inlineRepairs={check.linkedRepairs.filter((r) => !p.chatReferencedRepairIds.has(r.id))}
            appliedRepairSet={p.derived.appliedRepairSet}
            labels={p.labels}
            formatValue={p.formatValue}
            onSelectCheck={p.onSelectCheck}
            onApplyRepair={p.onApplyRepair}
            onRetestCheck={p.onRetestCheck}
          />
        ))}
      </ol>
    </div>
  );
};

const ConnectionChecksPane = (p: ConnectionChecksPaneProps) => (
  <section
    aria-label={p.regionLabel}
    data-slot="connection-checks-pane"
    className="flex min-h-0 flex-col bg-card"
  >
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={cn(connectionScrollAreaClass, "px-6 py-7")}
    >
      <div className="mx-auto flex w-full max-w-[560px] flex-col gap-5">
        <ConnectorIdentityHeader
          model={p.model}
          derived={p.derived}
          labels={p.labels}
          formatValue={p.formatValue}
        />
        <ConnectorSettingsCard model={p.model} />
        <ConnectionChecksList {...p} />
        <ConnectionGateActionRow
          derived={p.derived}
          labels={p.labels}
          formatValue={p.formatValue}
          onRetestAll={p.onRetestAll}
          onSaveConnection={p.onSaveConnection}
        />
      </div>
    </div>
  </section>
);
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
