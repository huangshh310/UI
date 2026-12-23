// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentInboxScreen：单题逐项智能体决策收件箱。
 * 编排器一次只呈现当前待拍板的一个问题（支持选项单选、方案变体对比、动作批准/拒绝），
 * 顶部提供队列进度与上一题/下一题切换，支持数字键 1-4 选定与 Enter 提交自动推进，
 * 全部答完后进入清零完成态。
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
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  CornerDownLeft,
  GitFork,
  Inbox,
  Layers,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  SkipForward,
  Sparkles,
  Terminal,
  XCircle,
} from "lucide-react";
import {
  type ComponentProps,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const agentInboxScreenRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      embedded: {
        false: "h-[740px] min-h-[600px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { embedded: false },
  },
);

export const agentInboxKindBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      kind: {
        choice: "bg-info/12 text-info",
        variants: "bg-secondary text-muted-foreground",
        approval: "bg-warning/15 text-warning",
      },
    },
    defaultVariants: { kind: "choice" },
  },
);

export const agentInboxUrgencyBadgeVariants = cva(
  "box-border inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[11px] font-medium leading-none",
  {
    variants: {
      urgency: {
        low: "bg-secondary text-muted-foreground",
        normal: "bg-info/12 text-info",
        high: "bg-warning/15 text-warning",
        critical: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { urgency: "normal" },
  },
);

export const agentInboxOptionCardVariants = cva(
  "box-border flex w-full cursor-pointer appearance-none items-start gap-3 rounded-xl border-0 p-3.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
        true: "bg-card",
      },
      tone: {
        default: "",
        approve: "",
        reject: "",
      },
    },
    compoundVariants: [
      {
        selected: true,
        tone: "default",
        className: "shadow-[0_0_0_1.5px_var(--ui-signal),0_1px_4px_rgba(0,0,0,0.04)]",
      },
      {
        selected: true,
        tone: "approve",
        className: "shadow-[0_0_0_1.5px_var(--ui-success),0_1px_4px_rgba(0,0,0,0.04)]",
      },
      {
        selected: true,
        tone: "reject",
        className: "shadow-[0_0_0_1.5px_var(--ui-destructive),0_1px_4px_rgba(0,0,0,0.04)]",
      },
    ],
    defaultVariants: { selected: false, tone: "default" },
  },
);

export const agentInboxVariantCardVariants = cva(
  "box-border flex h-full w-full cursor-pointer appearance-none flex-col gap-2.5 rounded-xl border-0 p-3.5 text-left transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        false:
          "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/35 hover:shadow-[0_0_0_0.5px_var(--ui-border-strong)]",
        true: "bg-card shadow-[0_0_0_1.5px_var(--ui-signal),0_1px_4px_rgba(0,0,0,0.04)]",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentInboxQueueDotVariants = cva(
  "box-border h-1.5 cursor-pointer appearance-none rounded-full border-0 p-0 transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      state: {
        current: "w-5 bg-signal",
        submitted: "w-2 bg-success",
        skipped: "w-2 bg-warning",
        pending: "w-2 bg-muted hover:bg-input",
      },
    },
    defaultVariants: { state: "pending" },
  },
);

export const inboxSegmentTabVariants = cva(
  "box-border inline-flex h-6 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-1.5 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        true: "bg-card text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]",
        false: "bg-transparent text-muted-foreground hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);

export const inboxPrimaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-primary px-2.5 text-xs font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const inboxSecondaryButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 text-xs font-medium text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const inboxKeycapClass =
  "box-border inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-secondary/70 font-mono text-[11px] font-semibold text-foreground tabular-nums shadow-[0_0_0_0.5px_var(--ui-border)]";

export const inboxScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 收件箱单题决策题型：选项单选 / 方案变体对比选择 / 动作批准拒绝 */
export type AgentInboxDecisionKind = "choice" | "variants" | "approval";

/** 决策事项紧急程度 */
export type AgentInboxDecisionUrgency = "low" | "normal" | "high" | "critical";

/** 选项单选或动作审批的单个可选项 */
export interface AgentInboxDecisionOption {
  id: string;
  label: string;
  description?: string;
  recommended?: boolean;
  impactHint?: string;
  tone?: "default" | "approve" | "reject";
}

/** 方案变体卡片中的对比指标条目 */
export interface AgentInboxDecisionVariantMetric {
  label: string;
  value: string;
}

/** 方案变体对比题型中的候选方案 */
export interface AgentInboxDecisionVariant {
  id: string;
  title: string;
  summary: string;
  badge?: string;
  recommended?: boolean;
  metrics?: readonly AgentInboxDecisionVariantMetric[];
  preview?: string;
}

/** 动作批准/拒绝题型中的待执行动作预览 */
export interface AgentInboxDecisionActionPreview {
  actionName: string;
  target: string;
  riskLevel: AgentInboxDecisionUrgency;
  payloadPreview?: string;
  rollbackNote?: string;
  approveLabel?: string;
  rejectLabel?: string;
}

/** 编排器推送的单条待拍板决策问题 */
export interface AgentInboxDecisionItem {
  id: string;
  kind: AgentInboxDecisionKind;
  title: string;
  prompt: string;
  agentName: string;
  agentRole?: string;
  workflowTitle?: string;
  createdAt?: string;
  urgency?: AgentInboxDecisionUrgency;
  contextChips?: readonly string[];
  options?: readonly AgentInboxDecisionOption[];
  variants?: readonly AgentInboxDecisionVariant[];
  action?: AgentInboxDecisionActionPreview;
  defaultSelectionId?: string;
}

/** 提交决策时回传的结构化载荷 */
export interface AgentInboxDecisionSubmission {
  itemId: string;
  kind: AgentInboxDecisionKind;
  selectionId: string;
  selectionLabel: string;
  approved?: boolean;
  note: string;
}

/** AgentInboxScreen 数据模型 */
export interface AgentInboxScreenData {
  title: string;
  subtitle?: string;
  orchestratorName?: string;
  items: readonly AgentInboxDecisionItem[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentInboxScreenLabels extends DataStateLabels {
  queueNavLabel: string;
  workspaceRegionLabel: string;
  progressSummary: (current: string, total: string) => string;
  remainingSummary: (remaining: string, total: string) => string;
  previousItem: string;
  nextItem: string;
  skipItem: string;
  submitDecision: string;
  resetQueue: string;
  kindChoice: string;
  kindVariants: string;
  kindApproval: string;
  urgencyLow: string;
  urgencyNormal: string;
  urgencyHigh: string;
  urgencyCritical: string;
  recommendedTag: string;
  approveAction: string;
  rejectAction: string;
  approveDescription: string;
  rejectDescription: string;
  actionTargetLabel: string;
  rollbackNoteLabel: string;
  payloadHeading: string;
  noteLabel: string;
  notePlaceholder: string;
  selectionLegend: string;
  shortcutsHint: string;
  clearedTitle: string;
  clearedDescription: string;
  clearedSummaryHeading: string;
  submittedTag: string;
  skippedTag: string;
  notePrefix: string;
  queueItemAriaLabel: (index: string, title: string) => string;
}

export interface AgentInboxScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前题号索引（0 开始） */
  activeIndex?: number;
  /** 非受控初始题号索引（0 开始） */
  defaultActiveIndex?: number;
  /** 切换当前题号时触发 */
  onActiveIndexChange?: (index: number) => void;
  /** 提交当前题决策时触发 */
  onSubmitDecision?: (submission: AgentInboxDecisionSubmission) => void;
  /** 暂缓跳过当前题时触发 */
  onSkipItem?: (item: AgentInboxDecisionItem) => void;
  /** 在清零完成态点击重新审阅时触发 */
  onResetQueue?: () => void;
  /** 自定义计数与序号格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentInboxScreenLabels>;
}

export type AgentInboxScreenProps<TSource = AgentInboxScreenData> = AgentInboxScreenBaseProps &
  DataSourceProps<AgentInboxScreenData, TSource>;
export const DEFAULT_AGENT_INBOX_SCREEN_LABELS: AgentInboxScreenLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  queueNavLabel: "决策队列切换导航",
  workspaceRegionLabel: "当前待拍板决策卡片",
  progressSummary: (current, total) => `${current} / ${total}`,
  remainingSummary: (remaining, total) => `剩余 ${remaining} / ${total} 项待拍板`,
  previousItem: "上一题",
  nextItem: "下一题",
  skipItem: "跳过此题",
  submitDecision: "提交并进入下一题",
  resetQueue: "重新审阅队列",
  kindChoice: "选项单选",
  kindVariants: "方案变体对比",
  kindApproval: "动作审批",
  urgencyLow: "低优先",
  urgencyNormal: "常规",
  urgencyHigh: "高优先",
  urgencyCritical: "紧急阻断",
  recommendedTag: "推荐",
  approveAction: "批准执行",
  rejectAction: "拒绝该动作",
  approveDescription: "放行该智能体执行上述动作并继续编排流。",
  rejectDescription: "拦截此次执行并将控制权回退给编排器。",
  actionTargetLabel: "目标资源",
  rollbackNoteLabel: "回滚预案",
  payloadHeading: "执行载荷预览",
  noteLabel: "决策备注",
  notePlaceholder: "可选：补充约束条件、放行范围或拒绝原因……",
  selectionLegend: "请选择当前决策结果",
  shortcutsHint: "快捷键：1-4 选择选项 · Enter 提交并切换下一题",
  clearedTitle: "待拍板队列已全部清零",
  clearedDescription: "编排器已收到你的全部裁决，并恢复下游智能体继续推进。",
  clearedSummaryHeading: "本次裁决回执",
  submittedTag: "已裁决",
  skippedTag: "已跳过",
  notePrefix: "备注：",
  queueItemAriaLabel: (index, title) => `切换到第 ${index} 题：${title}`,
};

const formatInboxCount = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : String(value);

const isAgentInboxScreenEmpty = (data?: AgentInboxScreenData): boolean => {
  if (!data) return true;
  return data.items.length === 0;
};

const getInboxKindLabel = (
  kind: AgentInboxDecisionKind,
  labels: AgentInboxScreenLabels,
): string => {
  const map: Record<AgentInboxDecisionKind, string> = {
    choice: labels.kindChoice,
    variants: labels.kindVariants,
    approval: labels.kindApproval,
  };
  return map[kind];
};

const getInboxUrgencyLabel = (
  urgency: AgentInboxDecisionUrgency,
  labels: AgentInboxScreenLabels,
): string => {
  const map: Record<AgentInboxDecisionUrgency, string> = {
    low: labels.urgencyLow,
    normal: labels.urgencyNormal,
    high: labels.urgencyHigh,
    critical: labels.urgencyCritical,
  };
  return map[urgency];
};

interface ResolvedInboxChoice {
  id: string;
  label: string;
  approved?: boolean;
}

const resolveApprovalOptions = (
  item: AgentInboxDecisionItem,
  labels: AgentInboxScreenLabels,
): readonly AgentInboxDecisionOption[] => {
  if (item.options && item.options.length > 0) return item.options;
  return [
    {
      id: "approve",
      label: item.action?.approveLabel ?? labels.approveAction,
      description: labels.approveDescription,
      tone: "approve",
    },
    {
      id: "reject",
      label: item.action?.rejectLabel ?? labels.rejectAction,
      description: labels.rejectDescription,
      tone: "reject",
    },
  ];
};

const resolveInboxChoices = (
  item: AgentInboxDecisionItem,
  labels: AgentInboxScreenLabels,
): readonly ResolvedInboxChoice[] => {
  if (item.kind === "variants") {
    return (item.variants ?? []).map((variant) => ({ id: variant.id, label: variant.title }));
  }
  if (item.kind === "approval") {
    return resolveApprovalOptions(item, labels).map((opt) => ({
      id: opt.id,
      label: opt.label,
      approved: opt.tone === "approve" || opt.id === "approve",
    }));
  }
  return (item.options ?? []).map((opt) => ({ id: opt.id, label: opt.label }));
};

const resolveDefaultInboxSelection = (
  item: AgentInboxDecisionItem,
  labels: AgentInboxScreenLabels,
): string => {
  const choices = resolveInboxChoices(item, labels);
  if (item.defaultSelectionId && choices.some((c) => c.id === item.defaultSelectionId)) {
    return item.defaultSelectionId;
  }
  return choices[0]?.id ?? "";
};

const clampInboxIndex = (index: number, total: number): number => {
  if (total <= 0) return 0;
  return Math.min(total - 1, Math.max(0, index));
};

const findNextPendingIndex = (
  items: readonly AgentInboxDecisionItem[],
  currentIndex: number,
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>,
): number => {
  const total = items.length;
  if (total === 0) return 0;
  for (let offset = 1; offset <= total; offset += 1) {
    const candidate = (currentIndex + offset) % total;
    const item = items[candidate];
    if (item && !Object.hasOwn(submissions, item.id)) return candidate;
  }
  return clampInboxIndex(currentIndex + 1, total);
};

const resolveQueueDotState = (
  index: number,
  activeIndex: number,
  itemId: string,
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>,
  skippedIds: readonly string[],
): "current" | "submitted" | "skipped" | "pending" => {
  if (index === activeIndex) return "current";
  if (Object.hasOwn(submissions, itemId)) return "submitted";
  if (skippedIds.includes(itemId)) return "skipped";
  return "pending";
};

const resolveInboxInitials = (name: string): string => {
  const trimmed = name.trim();
  if (!trimmed) return "AI";
  return trimmed.slice(0, 2).toUpperCase();
};

const useInboxControlledState = <T,>(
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

const stripAgentInboxScreenProps = (
  props: AgentInboxScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    activeIndex: _ai,
    defaultActiveIndex: _dai,
    onActiveIndexChange: _oaic,
    onSubmitDecision: _osd,
    onSkipItem: _osi,
    onResetQueue: _orq,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface InboxHeaderBarProps {
  navLabel: string;
  title: string;
  subtitle?: string;
  orchestratorName?: string;
  items: readonly AgentInboxDecisionItem[];
  activeIndex: number;
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>;
  skippedIds: readonly string[];
  cleared: boolean;
  labels: AgentInboxScreenLabels;
  formatValue?: (value: number) => string;
  onSelectIndex: (index: number) => void;
  onPrevious: () => void;
  onNext: () => void;
}

const InboxTitleSection = ({
  title,
  subtitle,
  orchestratorName,
  remaining,
  total,
  labels,
  formatValue,
}: {
  title: string;
  subtitle?: string;
  orchestratorName?: string;
  remaining: number;
  total: number;
  labels: AgentInboxScreenLabels;
  formatValue?: (value: number) => string;
}) => (
  <div className="flex min-w-0 items-center gap-2">
    <span className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-info/12 text-info">
      <Inbox className="size-3.5" aria-hidden="true" />
    </span>
    <div className="flex min-w-0 flex-wrap items-baseline gap-2">
      <h2 className="m-0 truncate text-[13px] font-semibold text-foreground">{title}</h2>
      {orchestratorName && (
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground">
          {orchestratorName}
        </span>
      )}
      <p className="m-0 truncate font-mono text-[11px] text-muted-foreground tabular-nums">
        {subtitle ? `${subtitle} · ` : ""}
        {labels.remainingSummary(
          formatInboxCount(remaining, formatValue),
          formatInboxCount(total, formatValue),
        )}
      </p>
    </div>
  </div>
);

const InboxProgressDots = ({
  items,
  activeIndex,
  submissions,
  skippedIds,
  cleared,
  labels,
  formatValue,
  onSelectIndex,
}: Pick<
  InboxHeaderBarProps,
  | "items"
  | "activeIndex"
  | "submissions"
  | "skippedIds"
  | "cleared"
  | "labels"
  | "formatValue"
  | "onSelectIndex"
>) => (
  <div className="ml-1 flex items-center gap-1">
    {items.map((item, idx) => (
      <button
        key={item.id}
        type="button"
        aria-label={labels.queueItemAriaLabel(formatInboxCount(idx + 1, formatValue), item.title)}
        aria-current={!cleared && idx === activeIndex ? "step" : undefined}
        onClick={() => onSelectIndex(idx)}
        className={agentInboxQueueDotVariants({
          state: cleared
            ? "submitted"
            : resolveQueueDotState(idx, activeIndex, item.id, submissions, skippedIds),
        })}
      />
    ))}
  </div>
);

const InboxQueueControls = (
  props: Omit<InboxHeaderBarProps, "title" | "subtitle" | "orchestratorName">,
) => {
  const total = props.items.length;
  const currentNum = props.cleared ? total : Math.min(total, props.activeIndex + 1);
  return (
    <nav aria-label={props.navLabel} className="flex flex-wrap items-center gap-1.5">
      <div className="flex items-center gap-1.5 rounded-md bg-secondary/60 px-2 py-1">
        <span
          data-slot="agent-inbox-progress"
          className="font-mono text-[11px] font-semibold text-foreground tabular-nums"
        >
          {props.labels.progressSummary(
            formatInboxCount(currentNum, props.formatValue),
            formatInboxCount(total, props.formatValue),
          )}
        </span>
        <InboxProgressDots
          items={props.items}
          activeIndex={props.activeIndex}
          submissions={props.submissions}
          skippedIds={props.skippedIds}
          cleared={props.cleared}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectIndex={props.onSelectIndex}
        />
      </div>
      <button
        type="button"
        disabled={props.cleared || props.activeIndex <= 0}
        onClick={props.onPrevious}
        className={inboxSecondaryButtonClass}
      >
        <ChevronLeft className="size-3.5" aria-hidden="true" />
        {props.labels.previousItem}
      </button>
      <button
        type="button"
        disabled={props.cleared || props.activeIndex >= total - 1}
        onClick={props.onNext}
        className={inboxSecondaryButtonClass}
      >
        {props.labels.nextItem}
        <ChevronRight className="size-3.5" aria-hidden="true" />
      </button>
    </nav>
  );
};

const InboxHeaderBar = (props: InboxHeaderBarProps) => {
  const remaining = Math.max(0, props.items.length - Object.keys(props.submissions).length);
  return (
    <header
      data-slot="agent-inbox-header"
      className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
    >
      <InboxTitleSection
        title={props.title}
        subtitle={props.subtitle}
        orchestratorName={props.orchestratorName}
        remaining={remaining}
        total={props.items.length}
        labels={props.labels}
        formatValue={props.formatValue}
      />
      <InboxQueueControls
        navLabel={props.navLabel}
        items={props.items}
        activeIndex={props.activeIndex}
        submissions={props.submissions}
        skippedIds={props.skippedIds}
        cleared={props.cleared}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectIndex={props.onSelectIndex}
        onPrevious={props.onPrevious}
        onNext={props.onNext}
      />
    </header>
  );
};
type InboxSidebarFilter = "all" | "pending" | "done";

interface InboxTodoSidebarProps {
  items: readonly AgentInboxDecisionItem[];
  activeIndex: number;
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>;
  skippedIds: readonly string[];
  cleared: boolean;
  labels: AgentInboxScreenLabels;
  formatValue?: (value: number) => string;
  onSelectIndex: (index: number) => void;
}

const InboxKindIcon = ({ item }: { item: AgentInboxDecisionItem }) => {
  if (item.kind === "variants") {
    return (
      <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-palette-purple/12 text-palette-purple">
        <Layers className="size-3" aria-hidden="true" />
      </span>
    );
  }
  if (item.kind === "approval") {
    const toneClass =
      item.urgency === "critical"
        ? "bg-destructive/12 text-destructive"
        : "bg-warning/15 text-warning";
    return (
      <span
        className={cn(
          "mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[5px]",
          toneClass,
        )}
      >
        <ShieldAlert className="size-3" aria-hidden="true" />
      </span>
    );
  }
  return (
    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-[5px] bg-info/12 text-info">
      <GitFork className="size-3" aria-hidden="true" />
    </span>
  );
};

const InboxSidebarSegments = ({
  filter,
  totalCount,
  pendingCount,
  doneCount,
  formatValue,
  onFilterChange,
}: {
  filter: InboxSidebarFilter;
  totalCount: number;
  pendingCount: number;
  doneCount: number;
  formatValue?: (value: number) => string;
  onFilterChange: (next: InboxSidebarFilter) => void;
}) => {
  const tabs: readonly { id: InboxSidebarFilter; label: string; count: number }[] = [
    { id: "all", label: "全部", count: totalCount },
    { id: "pending", label: "待处理", count: pendingCount },
    { id: "done", label: "已处理", count: doneCount },
  ];
  return (
    <div className="shrink-0 border-b border-border/60 px-3 py-2">
      <div className="grid grid-cols-3 gap-0.5 rounded-lg bg-secondary/60 p-0.5">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={filter === tab.id}
            onClick={() => onFilterChange(tab.id)}
            className={inboxSegmentTabVariants({ active: filter === tab.id })}
          >
            <span>{tab.label}</span>
            <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
              {formatInboxCount(tab.count, formatValue)}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

interface InboxTodoRowProps {
  item: AgentInboxDecisionItem;
  index: number;
  active: boolean;
  submitted: boolean;
  skipped: boolean;
  labels: AgentInboxScreenLabels;
  formatValue?: (value: number) => string;
  onSelect: () => void;
}

const InboxTodoRow = ({
  item,
  index,
  active,
  submitted,
  skipped,
  labels,
  formatValue,
  onSelect,
}: InboxTodoRowProps) => (
  <button
    type="button"
    data-slot="agent-inbox-row"
    data-active={active ? "true" : "false"}
    onClick={onSelect}
    className={cn(
      "box-border flex w-full cursor-pointer appearance-none items-start gap-2.5 border-0 border-b border-border/50 px-3 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
      active ? "bg-secondary/65" : "bg-card hover:bg-secondary/35",
    )}
  >
    <InboxKindIcon item={item} />
    <span className="flex min-w-0 flex-1 flex-col gap-0.5">
      <span className="truncate text-xs font-medium text-foreground">
        {`${formatInboxCount(index + 1, formatValue)}. ${item.title}`}
      </span>
      <span className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
        <span className="truncate">{item.agentName}</span>
        {item.createdAt && (
          <span className="shrink-0 font-mono text-[10px] tabular-nums">{item.createdAt}</span>
        )}
        {!submitted && skipped && (
          <span className="shrink-0 rounded-[5px] bg-warning/15 px-1 py-0.5 text-[10px] leading-none font-medium text-warning">
            {labels.skippedTag}
          </span>
        )}
      </span>
    </span>
    {submitted ? (
      <CheckCircle2 className="mt-1 size-3.5 shrink-0 text-success" aria-hidden="true" />
    ) : (
      <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-signal" aria-hidden="true" />
    )}
  </button>
);

const InboxTodoSidebar = (props: InboxTodoSidebarProps) => {
  const [filter, setFilter] = useState<InboxSidebarFilter>("all");
  const doneCount = props.items.filter((item) => Object.hasOwn(props.submissions, item.id)).length;
  const pendingCount = props.items.length - doneCount;

  const entries = props.items
    .map((item, index) => ({ item, index, submitted: Object.hasOwn(props.submissions, item.id) }))
    .filter((entry) => {
      if (filter === "pending") return !entry.submitted;
      if (filter === "done") return entry.submitted;
      return true;
    });

  return (
    <aside
      data-slot="agent-inbox-sidebar"
      className="hidden w-[276px] shrink-0 flex-col border-r border-border/60 bg-card @[720px]:flex"
    >
      <InboxSidebarSegments
        filter={filter}
        totalCount={props.items.length}
        pendingCount={pendingCount}
        doneCount={doneCount}
        formatValue={props.formatValue}
        onFilterChange={setFilter}
      />
      <div
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className={inboxScrollAreaClass}
      >
        {entries.length === 0 ? (
          <p className="m-0 px-3 py-6 text-center text-xs text-muted-foreground">暂无匹配事项</p>
        ) : (
          entries.map(({ item, index, submitted }) => (
            <InboxTodoRow
              key={item.id}
              item={item}
              index={index}
              active={!props.cleared && index === props.activeIndex}
              submitted={submitted}
              skipped={props.skippedIds.includes(item.id)}
              labels={props.labels}
              formatValue={props.formatValue}
              onSelect={() => props.onSelectIndex(index)}
            />
          ))
        )}
      </div>
    </aside>
  );
};
const VariantMetricsGrid = ({ variant }: { variant: AgentInboxDecisionVariant }) => {
  if (!variant.metrics || variant.metrics.length === 0) return null;
  return (
    <dl className="m-0 grid w-full grid-cols-2 gap-1.5">
      {variant.metrics.map((metric) => (
        <div
          key={metric.label}
          className="rounded-lg bg-secondary/35 px-2.5 py-1.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <dt className="text-[10px] text-muted-foreground">{metric.label}</dt>
          <dd className="m-0 mt-0.5 font-mono text-[11px] font-semibold text-foreground tabular-nums">
            {metric.value}
          </dd>
        </div>
      ))}
    </dl>
  );
};

const InboxVariantOptionCard = ({
  variant,
  index,
  selected,
  labels,
  onSelect,
}: {
  variant: AgentInboxDecisionVariant;
  index: number;
  selected: boolean;
  labels: AgentInboxScreenLabels;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-inbox-option="true"
    data-option-id={variant.id}
    onClick={onSelect}
    className={agentInboxVariantCardVariants({ selected })}
  >
    <div className="flex w-full items-start justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className={inboxKeycapClass}>{index + 1}</span>
        <span className="truncate text-xs font-semibold text-foreground">{variant.title}</span>
      </div>
      {(variant.recommended || variant.badge) && (
        <span className="shrink-0 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] font-medium text-info">
          {variant.badge ?? labels.recommendedTag}
        </span>
      )}
    </div>
    <p className="m-0 text-xs leading-relaxed text-muted-foreground">{variant.summary}</p>
    <VariantMetricsGrid variant={variant} />
    {variant.preview && (
      <pre className="m-0 w-full overflow-x-auto rounded-lg bg-secondary/35 p-2 font-mono text-[11px] whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
        {variant.preview}
      </pre>
    )}
  </button>
);

const InboxApprovalPreviewCard = ({
  item,
  labels,
}: {
  item: AgentInboxDecisionItem;
  labels: AgentInboxScreenLabels;
}) => {
  const action = item.action;
  if (!action) return null;
  return (
    <div
      data-slot="agent-inbox-action-preview"
      className="flex flex-col gap-2.5 rounded-xl bg-card p-3.5 shadow-[0_0_0_0.5px_var(--ui-border)]"
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-foreground">
          <Terminal className="size-3.5 text-info" aria-hidden="true" />
          {action.actionName}
        </span>
        <span className={agentInboxUrgencyBadgeVariants({ urgency: action.riskLevel })}>
          <ShieldAlert className="size-3" aria-hidden="true" />
          {getInboxUrgencyLabel(action.riskLevel, labels)}
        </span>
      </div>
      <div className="text-xs text-muted-foreground">
        <span className="font-medium text-foreground">{labels.actionTargetLabel}：</span>
        <span className="font-mono">{action.target}</span>
      </div>
      {action.payloadPreview && (
        <div>
          <div className="mb-1 text-[11px] font-medium text-muted-foreground">
            {labels.payloadHeading}
          </div>
          <pre className="m-0 overflow-x-auto rounded-lg bg-secondary/35 p-2.5 font-mono text-[11px] whitespace-pre-wrap text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
            {action.payloadPreview}
          </pre>
        </div>
      )}
      {action.rollbackNote && (
        <div className="rounded-lg bg-secondary/50 px-2.5 py-1.5 text-xs text-foreground">
          <span className="font-medium">{labels.rollbackNoteLabel}：</span>
          {action.rollbackNote}
        </div>
      )}
    </div>
  );
};
interface InboxQuestionBodyProps {
  item: AgentInboxDecisionItem;
  selectionId: string;
  submittedLabel?: string;
  isSkipped: boolean;
  labels: AgentInboxScreenLabels;
  onSelectOption: (selectionId: string) => void;
}

const InboxMetaBadges = ({
  item,
  submittedLabel,
  isSkipped,
  labels,
}: Pick<InboxQuestionBodyProps, "item" | "submittedLabel" | "isSkipped" | "labels">) => (
  <div className="flex flex-wrap items-center gap-1.5">
    <span className={agentInboxKindBadgeVariants({ kind: item.kind })}>
      {getInboxKindLabel(item.kind, labels)}
    </span>
    <span className={agentInboxUrgencyBadgeVariants({ urgency: item.urgency ?? "normal" })}>
      {getInboxUrgencyLabel(item.urgency ?? "normal", labels)}
    </span>
    {submittedLabel && (
      <span className="rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] leading-none font-medium text-success">
        {labels.submittedTag}
      </span>
    )}
    {!submittedLabel && isSkipped && (
      <span className="rounded-[5px] bg-warning/15 px-1.5 py-0.5 text-[11px] leading-none font-medium text-warning">
        {labels.skippedTag}
      </span>
    )}
  </div>
);

const InboxQuestionMeta = (
  props: Pick<InboxQuestionBodyProps, "item" | "submittedLabel" | "isSkipped" | "labels">,
) => (
  <div className="flex flex-col gap-2.5">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <div className="flex min-w-0 items-center gap-2">
        <span className="inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-secondary font-mono text-[11px] font-semibold text-foreground">
          {resolveInboxInitials(props.item.agentName)}
        </span>
        <div className="min-w-0">
          <span className="text-xs font-semibold text-foreground">{props.item.agentName}</span>
          {props.item.agentRole && (
            <span className="ml-1.5 text-xs text-muted-foreground">{props.item.agentRole}</span>
          )}
        </div>
        {props.item.workflowTitle && (
          <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[11px] text-muted-foreground">
            {props.item.workflowTitle}
          </span>
        )}
      </div>
      <InboxMetaBadges {...props} />
    </div>
    <div>
      <h2 className="m-0 text-base font-semibold tracking-[-0.01em] text-foreground">
        {props.item.title}
      </h2>
      <p className="mt-1.5 mb-0 text-xs leading-relaxed text-muted-foreground">
        {props.item.prompt}
      </p>
    </div>
    {props.item.contextChips && props.item.contextChips.length > 0 && (
      <div className="flex flex-wrap gap-1.5">
        {props.item.contextChips.map((chip) => (
          <span
            key={chip}
            className="rounded-[5px] bg-secondary/60 px-2 py-0.5 font-mono text-[11px] text-muted-foreground tabular-nums"
          >
            {chip}
          </span>
        ))}
      </div>
    )}
  </div>
);

const InboxOptionTitleRow = ({
  option,
  labels,
}: {
  option: AgentInboxDecisionOption;
  labels: AgentInboxScreenLabels;
}) => (
  <span className="flex flex-wrap items-center gap-1.5">
    {option.tone === "approve" && (
      <ShieldCheck className="size-3.5 shrink-0 text-success" aria-hidden="true" />
    )}
    {option.tone === "reject" && (
      <XCircle className="size-3.5 shrink-0 text-destructive" aria-hidden="true" />
    )}
    <span className="text-xs font-semibold text-foreground">{option.label}</span>
    {option.recommended && (
      <span className="inline-flex items-center gap-0.5 rounded-[5px] bg-info/12 px-1.5 py-0.5 text-[10px] leading-none font-medium text-info">
        <Sparkles className="size-2.5" aria-hidden="true" />
        {labels.recommendedTag}
      </span>
    )}
  </span>
);

const InboxChoiceOptionCard = ({
  option,
  index,
  selected,
  labels,
  onSelect,
}: {
  option: AgentInboxDecisionOption;
  index: number;
  selected: boolean;
  labels: AgentInboxScreenLabels;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={selected}
    data-inbox-option="true"
    data-option-id={option.id}
    onClick={onSelect}
    className={agentInboxOptionCardVariants({ selected, tone: option.tone ?? "default" })}
  >
    <span className={inboxKeycapClass}>{index + 1}</span>
    <span className="flex min-w-0 flex-1 flex-col gap-1">
      <InboxOptionTitleRow option={option} labels={labels} />
      {option.description && (
        <span className="text-xs leading-relaxed text-muted-foreground">{option.description}</span>
      )}
      {option.impactHint && (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {option.impactHint}
        </span>
      )}
    </span>
    <span
      className={cn(
        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full transition-colors duration-(--ui-duration-fast)",
        selected
          ? option.tone === "approve"
            ? "bg-success text-success-foreground"
            : option.tone === "reject"
              ? "bg-destructive text-destructive-foreground"
              : "bg-signal text-signal-foreground"
          : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)]",
      )}
    >
      {selected && <Check className="size-2.5" aria-hidden="true" />}
    </span>
  </button>
);

const InboxChoiceList = ({
  item,
  selectionId,
  labels,
  onSelectOption,
}: Pick<InboxQuestionBodyProps, "item" | "selectionId" | "labels" | "onSelectOption">) => {
  if (item.kind === "variants") {
    return (
      <div className="grid grid-cols-1 gap-2.5 @[640px]:grid-cols-2">
        {(item.variants ?? []).map((variant, idx) => (
          <InboxVariantOptionCard
            key={variant.id}
            variant={variant}
            index={idx}
            selected={selectionId === variant.id}
            labels={labels}
            onSelect={() => onSelectOption(variant.id)}
          />
        ))}
      </div>
    );
  }
  const options =
    item.kind === "approval" ? resolveApprovalOptions(item, labels) : (item.options ?? []);
  const layoutClass =
    item.kind === "approval"
      ? "grid grid-cols-1 gap-2.5 @[560px]:grid-cols-2"
      : "flex flex-col gap-2";
  return (
    <div className={layoutClass}>
      {options.map((opt, idx) => (
        <InboxChoiceOptionCard
          key={opt.id}
          option={opt}
          index={idx}
          selected={selectionId === opt.id}
          labels={labels}
          onSelect={() => onSelectOption(opt.id)}
        />
      ))}
    </div>
  );
};

const InboxQuestionBody = (props: InboxQuestionBodyProps) => (
  <div data-slot="agent-inbox-question" data-kind={props.item.kind} className="flex flex-col gap-4">
    <InboxQuestionMeta
      item={props.item}
      submittedLabel={props.submittedLabel}
      isSkipped={props.isSkipped}
      labels={props.labels}
    />
    {props.item.kind === "approval" && (
      <InboxApprovalPreviewCard item={props.item} labels={props.labels} />
    )}
    <fieldset className="m-0 border-0 p-0">
      <legend className="mb-2 text-xs font-medium text-muted-foreground">
        {props.labels.selectionLegend}
      </legend>
      <InboxChoiceList
        item={props.item}
        selectionId={props.selectionId}
        labels={props.labels}
        onSelectOption={props.onSelectOption}
      />
    </fieldset>
  </div>
);
interface InboxDecisionFooterProps {
  note: string;
  canSubmit: boolean;
  labels: AgentInboxScreenLabels;
  onNoteChange: (note: string) => void;
  onSkip: () => void;
  onSubmit: () => void;
}

const InboxFooterActions = ({
  canSubmit,
  labels,
  onSkip,
  onSubmit,
}: Pick<InboxDecisionFooterProps, "canSubmit" | "labels" | "onSkip" | "onSubmit">) => (
  <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t border-border/50 pt-2">
    <span className="font-mono text-[10.5px] text-muted-foreground">{labels.shortcutsHint}</span>
    <div className="flex items-center gap-1.5">
      <button type="button" onClick={onSkip} className={inboxSecondaryButtonClass}>
        <SkipForward className="size-3.5" aria-hidden="true" />
        {labels.skipItem}
      </button>
      <button
        type="button"
        disabled={!canSubmit}
        onClick={onSubmit}
        className={inboxPrimaryButtonClass}
      >
        <CornerDownLeft className="size-3.5" aria-hidden="true" />
        {labels.submitDecision}
      </button>
    </div>
  </div>
);

const InboxDecisionFooter = (props: InboxDecisionFooterProps) => {
  const noteId = useId();
  return (
    <footer
      data-slot="agent-inbox-footer"
      className="shrink-0 border-t border-border/60 bg-card px-6 py-3"
    >
      <div className="mx-auto w-full max-w-[680px]">
        <div className="box-border rounded-xl bg-secondary/35 p-2.5 shadow-[0_0_0_0.5px_var(--ui-border)] transition-shadow duration-(--ui-duration-fast) focus-within:shadow-[0_0_0_1px_var(--ui-ring)]">
          <div className="flex flex-col gap-1">
            <label
              htmlFor={noteId}
              className="px-0.5 text-[11px] font-medium text-muted-foreground"
            >
              {props.labels.noteLabel}
            </label>
            <input
              id={noteId}
              type="text"
              value={props.note}
              placeholder={props.labels.notePlaceholder}
              onChange={(event) => props.onNoteChange(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && (event.metaKey || event.ctrlKey) && props.canSubmit) {
                  event.preventDefault();
                  props.onSubmit();
                }
              }}
              className="box-border h-7 w-full border-0 bg-transparent px-0.5 text-xs text-foreground outline-none placeholder:text-muted-foreground"
            />
          </div>
          <InboxFooterActions
            canSubmit={props.canSubmit}
            labels={props.labels}
            onSkip={props.onSkip}
            onSubmit={props.onSubmit}
          />
        </div>
      </div>
    </footer>
  );
};

interface InboxClearedPanelProps {
  items: readonly AgentInboxDecisionItem[];
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>;
  labels: AgentInboxScreenLabels;
  onReset: () => void;
}

const ClearedDecisionRow = ({
  item,
  decision,
  labels,
}: {
  item: AgentInboxDecisionItem;
  decision?: AgentInboxDecisionSubmission;
  labels: AgentInboxScreenLabels;
}) => (
  <li className="flex flex-col gap-1 border-b border-border/50 px-3.5 py-2.5 last:border-b-0">
    <div className="flex items-center justify-between gap-2">
      <span className="truncate text-xs font-medium text-foreground">{item.title}</span>
      <span className="shrink-0 rounded-[5px] bg-success/12 px-1.5 py-0.5 text-[11px] leading-none font-medium text-success">
        {decision?.selectionLabel ?? labels.submittedTag}
      </span>
    </div>
    {decision?.note && (
      <p className="m-0 text-[11px] text-muted-foreground">
        {labels.notePrefix}
        {decision.note}
      </p>
    )}
  </li>
);

const InboxClearedPanel = ({ items, submissions, labels, onReset }: InboxClearedPanelProps) => (
  <section
    data-slot="agent-inbox-cleared"
    className="mx-auto flex w-full max-w-[680px] flex-col items-center gap-4 px-6 py-10 text-center"
  >
    <span className="inline-flex size-11 items-center justify-center rounded-xl bg-success/12 text-success">
      <CheckCircle2 className="size-5" aria-hidden="true" />
    </span>
    <div className="flex flex-col gap-1">
      <h2 className="m-0 text-base font-semibold text-foreground">{labels.clearedTitle}</h2>
      <p className="m-0 text-xs text-muted-foreground">{labels.clearedDescription}</p>
    </div>
    <div className="w-full overflow-hidden rounded-xl bg-card text-left shadow-[0_0_0_0.5px_var(--ui-border)]">
      <div className="border-b border-border/60 px-3.5 py-2 text-xs font-semibold text-foreground">
        {labels.clearedSummaryHeading}
      </div>
      <ul className="m-0 flex list-none flex-col p-0">
        {items.map((item) => (
          <ClearedDecisionRow
            key={item.id}
            item={item}
            decision={submissions[item.id]}
            labels={labels}
          />
        ))}
      </ul>
    </div>
    <button type="button" onClick={onReset} className={inboxSecondaryButtonClass}>
      <RotateCcw className="size-3.5" aria-hidden="true" />
      {labels.resetQueue}
    </button>
  </section>
);
const EMPTY_INBOX_DATA: AgentInboxScreenData = { title: "", items: [] };

const isEditableElement = (target: EventTarget | null): boolean => {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
};

const isNativeControlBtn = (target: EventTarget | null): boolean =>
  target instanceof HTMLElement &&
  target.tagName === "BUTTON" &&
  target.dataset.inboxOption !== "true";

const buildInboxSubmission = (
  item: AgentInboxDecisionItem,
  selectionId: string,
  note: string,
  labels: AgentInboxScreenLabels,
): AgentInboxDecisionSubmission | undefined => {
  const choice = resolveInboxChoices(item, labels).find((entry) => entry.id === selectionId);
  if (!choice) return undefined;
  return {
    itemId: item.id,
    kind: item.kind,
    selectionId: choice.id,
    selectionLabel: choice.label,
    approved: choice.approved,
    note: note.trim(),
  };
};

const resolveCurrentSelection = (
  item: AgentInboxDecisionItem | undefined,
  drafts: Readonly<Record<string, string>>,
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>,
  labels: AgentInboxScreenLabels,
): string => {
  if (!item) return "";
  return (
    drafts[item.id] ??
    submissions[item.id]?.selectionId ??
    resolveDefaultInboxSelection(item, labels)
  );
};

const resolveCurrentNote = (
  item: AgentInboxDecisionItem | undefined,
  drafts: Readonly<Record<string, string>>,
  submissions: Readonly<Record<string, AgentInboxDecisionSubmission>>,
): string => {
  if (!item) return "";
  return drafts[item.id] ?? submissions[item.id]?.note ?? "";
};

const useAgentInboxScreenState = <TSource,>(props: AgentInboxScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentInboxScreenData, TSource>(props);
  const model = adapted ?? EMPTY_INBOX_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_INBOX_SCREEN_LABELS, ...props.labels }),
    [props.labels],
  );
  const [rawIndex, setActiveIndex] = useInboxControlledState(
    props.activeIndex,
    props.defaultActiveIndex ?? 0,
    props.onActiveIndexChange,
  );
  const activeIndex = clampInboxIndex(rawIndex, model.items.length);
  const [draftSelections, setDraftSelections] = useState<Record<string, string>>({});
  const [draftNotes, setDraftNotes] = useState<Record<string, string>>({});
  const [submissions, setSubmissions] = useState<Record<string, AgentInboxDecisionSubmission>>({});
  const [skippedIds, setSkippedIds] = useState<readonly string[]>([]);
  const [reviewingCleared, setReviewingCleared] = useState(false);

  const currentItem = model.items[activeIndex];
  const allSubmitted =
    model.items.length > 0 && model.items.every((item) => Object.hasOwn(submissions, item.id));
  const cleared = allSubmitted && !reviewingCleared;

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentInboxScreenEmpty(adapted)),
    activeIndex,
    setActiveIndex,
    currentItem,
    selectionId: resolveCurrentSelection(currentItem, draftSelections, submissions, labels),
    note: resolveCurrentNote(currentItem, draftNotes, submissions),
    submissions,
    skippedIds,
    cleared,
    setDraftSelections,
    setDraftNotes,
    setSubmissions,
    setSkippedIds,
    setReviewingCleared,
  };
};

type InboxScreenState = ReturnType<typeof useAgentInboxScreenState>;

const submitInboxDecision = <TSource,>(
  state: InboxScreenState,
  props: AgentInboxScreenProps<TSource>,
) => {
  if (!state.currentItem) return;
  const submission = buildInboxSubmission(
    state.currentItem,
    state.selectionId,
    state.note,
    state.labels,
  );
  if (!submission) return;
  const nextSubmissions = { ...state.submissions, [submission.itemId]: submission };
  state.setSubmissions(nextSubmissions);
  state.setSkippedIds((prev) => prev.filter((id) => id !== submission.itemId));
  state.setReviewingCleared(false);
  props.onSubmitDecision?.(submission);
  const nextIdx = findNextPendingIndex(state.model.items, state.activeIndex, nextSubmissions);
  if (nextIdx !== state.activeIndex) state.setActiveIndex(nextIdx);
};

const createInboxActions = <TSource,>(
  state: InboxScreenState,
  props: AgentInboxScreenProps<TSource>,
) => ({
  selectOption: (nextId: string) => {
    if (!state.currentItem) return;
    const itemId = state.currentItem.id;
    state.setDraftSelections((prev) => ({ ...prev, [itemId]: nextId }));
  },
  changeNote: (value: string) => {
    if (!state.currentItem) return;
    const itemId = state.currentItem.id;
    state.setDraftNotes((prev) => ({ ...prev, [itemId]: value }));
  },
  submitCurrent: () => submitInboxDecision(state, props),
  skipCurrent: () => {
    if (!state.currentItem) return;
    const item = state.currentItem;
    state.setSkippedIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    props.onSkipItem?.(item);
    const nextIdx = findNextPendingIndex(state.model.items, state.activeIndex, state.submissions);
    if (nextIdx !== state.activeIndex) state.setActiveIndex(nextIdx);
  },
  selectIndex: (index: number) => {
    if (state.cleared) state.setReviewingCleared(true);
    state.setActiveIndex(clampInboxIndex(index, state.model.items.length));
  },
  resetQueue: () => {
    state.setSubmissions({});
    state.setSkippedIds([]);
    state.setDraftSelections({});
    state.setDraftNotes({});
    state.setReviewingCleared(false);
    state.setActiveIndex(0);
    props.onResetQueue?.();
  },
});

type InboxScreenActions = ReturnType<typeof createInboxActions>;

const handleNumericShortcut = (
  event: globalThis.KeyboardEvent,
  item: AgentInboxDecisionItem,
  labels: AgentInboxScreenLabels,
  selectOption: (id: string) => void,
): boolean => {
  if (event.key < "1" || event.key > "4") return false;
  const picked = resolveInboxChoices(item, labels)[Number(event.key) - 1];
  if (!picked) return false;
  event.preventDefault();
  selectOption(picked.id);
  return true;
};

const hasModifierKey = (event: globalThis.KeyboardEvent): boolean =>
  event.metaKey || event.ctrlKey || event.altKey;

const canSubmitViaEnter = (event: globalThis.KeyboardEvent, selectionId: string): boolean =>
  event.key === "Enter" && Boolean(selectionId) && !isNativeControlBtn(event.target);

const dispatchInboxKeyDown = (
  event: globalThis.KeyboardEvent,
  cur: InboxScreenState,
  act: InboxScreenActions,
) => {
  if (cur.cleared || !cur.currentItem) return;
  if (hasModifierKey(event) || isEditableElement(event.target)) return;
  if (handleNumericShortcut(event, cur.currentItem, cur.labels, act.selectOption)) return;
  if (canSubmitViaEnter(event, cur.selectionId)) {
    event.preventDefault();
    act.submitCurrent();
  }
};

const useInboxKeyboardShortcuts = (state: InboxScreenState, actions: InboxScreenActions) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const latestRef = useRef({ state, actions });

  useEffect(() => {
    latestRef.current = { state, actions };
  });

  useEffect(() => {
    const node = containerRef.current;
    if (!node) return;
    const onKeyDown = (event: globalThis.KeyboardEvent) =>
      dispatchInboxKeyDown(event, latestRef.current.state, latestRef.current.actions);
    node.addEventListener("keydown", onKeyDown);
    return () => node.removeEventListener("keydown", onKeyDown);
  }, []);

  return containerRef;
};
const assignInboxRef = (
  externalRef: Ref<HTMLDivElement> | undefined,
  node: HTMLDivElement | null,
) => {
  if (typeof externalRef === "function") {
    externalRef(node);
    return;
  }
  if (externalRef && typeof externalRef === "object") {
    externalRef.current = node;
  }
};

const InboxMainPane = ({
  uid,
  state,
  actions,
}: {
  uid: string;
  state: InboxScreenState;
  actions: InboxScreenActions;
}) => (
  <section
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    aria-label={`${state.labels.workspaceRegionLabel} (${uid})`}
    className={inboxScrollAreaClass}
  >
    {state.cleared ? (
      <InboxClearedPanel
        items={state.model.items}
        submissions={state.submissions}
        labels={state.labels}
        onReset={actions.resetQueue}
      />
    ) : (
      state.currentItem && (
        <div className="mx-auto w-full max-w-[680px] px-6 py-6">
          <InboxQuestionBody
            item={state.currentItem}
            selectionId={state.selectionId}
            submittedLabel={state.submissions[state.currentItem.id]?.selectionLabel}
            isSkipped={state.skippedIds.includes(state.currentItem.id)}
            labels={state.labels}
            onSelectOption={actions.selectOption}
          />
        </div>
      )
    )}
  </section>
);

interface InboxWorkspaceProps {
  uid: string;
  state: InboxScreenState;
  actions: InboxScreenActions;
  formatValue?: (value: number) => string;
}

const InboxRightColumn = ({ uid, state, actions }: Omit<InboxWorkspaceProps, "formatValue">) => (
  <div className="flex min-h-0 min-w-0 flex-1 flex-col bg-card">
    <InboxMainPane uid={uid} state={state} actions={actions} />
    {!state.cleared && state.currentItem && (
      <InboxDecisionFooter
        note={state.note}
        canSubmit={Boolean(state.selectionId)}
        labels={state.labels}
        onNoteChange={actions.changeNote}
        onSkip={actions.skipCurrent}
        onSubmit={actions.submitCurrent}
      />
    )}
  </div>
);

const InboxWorkspace = ({ uid, state, actions, formatValue }: InboxWorkspaceProps) => (
  <>
    <InboxHeaderBar
      navLabel={`${state.labels.queueNavLabel} (${uid})`}
      title={state.model.title}
      subtitle={state.model.subtitle}
      orchestratorName={state.model.orchestratorName}
      items={state.model.items}
      activeIndex={state.activeIndex}
      submissions={state.submissions}
      skippedIds={state.skippedIds}
      cleared={state.cleared}
      labels={state.labels}
      formatValue={formatValue}
      onSelectIndex={actions.selectIndex}
      onPrevious={() => actions.selectIndex(state.activeIndex - 1)}
      onNext={() => actions.selectIndex(state.activeIndex + 1)}
    />
    <div className="flex min-h-0 flex-1 overflow-hidden">
      <InboxTodoSidebar
        items={state.model.items}
        activeIndex={state.activeIndex}
        submissions={state.submissions}
        skippedIds={state.skippedIds}
        cleared={state.cleared}
        labels={state.labels}
        formatValue={formatValue}
        onSelectIndex={actions.selectIndex}
      />
      <InboxRightColumn uid={uid} state={state} actions={actions} />
    </div>
  </>
);

const wrapInboxShell = <TSource,>(props: AgentInboxScreenProps<TSource>, content: ReactNode) =>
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

export const AgentInboxScreen = <TSource = AgentInboxScreenData,>(
  props: AgentInboxScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useAgentInboxScreenState(props);
  const actions = createInboxActions(state, props);
  const shortcutRef = useInboxKeyboardShortcuts(state, actions);
  const isEmbedded = Boolean(props.shell);
  const { ref: externalRef, ...domProps } = stripAgentInboxScreenProps(props);

  const content = (
    <div
      {...domProps}
      ref={(node) => {
        shortcutRef.current = node;
        assignInboxRef(externalRef, node);
      }}
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="agent-inbox-screen"
      data-cleared={state.cleared ? "true" : "false"}
      className={cn(
        agentInboxScreenRootVariants({ embedded: isEmbedded }),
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
        className="flex min-h-0 flex-1 flex-col"
      >
        <InboxWorkspace uid={uid} state={state} actions={actions} formatValue={props.formatValue} />
      </DataState>
    </div>
  );

  return wrapInboxShell(props, content);
};
