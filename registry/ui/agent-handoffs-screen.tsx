// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentHandoffsScreen：单次运行泳道交接视图页。
 * 按参与者（人工成员、智能体、外部工具）划分水平泳道，展示每次控制权交接的方向指示连线与交接节点，
 * 页面内嵌待人工拍板的交接审批操作条，右侧抽屉查看所选交接节点的完整上下文载荷。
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
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  FileCode2,
  GitCompareArrows,
  Undo2,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useCallback, useId, useMemo, useState } from "react";

export const agentHandoffsRootVariants = cva(
  "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-sm text-foreground antialiased",
  {
    variants: {
      inShell: {
        false: "h-[800px] min-h-[660px] rounded-2xl shadow-[0_0_0_0.5px_var(--ui-border)]",
        true: "h-full min-h-0 bg-card",
      },
    },
    defaultVariants: { inShell: false },
  },
);

export const agentHandoffsRoleBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-tight",
  {
    variants: {
      role: {
        human: "bg-warning/14 text-warning",
        agent: "bg-info/12 text-info",
        tool: "bg-secondary text-muted-foreground",
      },
    },
    defaultVariants: { role: "agent" },
  },
);

export const agentHandoffsInitialBadgeVariants = cva(
  "inline-flex shrink-0 items-center justify-center rounded-[5px] font-semibold leading-none",
  {
    variants: {
      role: {
        human: "bg-warning/14 text-warning",
        agent: "bg-info/12 text-info",
        tool: "bg-success/12 text-success",
      },
      size: {
        xs: "size-4 text-[9px]",
        sm: "size-5 text-[10px]",
        md: "size-6 text-[11px]",
      },
    },
    defaultVariants: { role: "agent", size: "sm" },
  },
);

export const agentHandoffsStatusBadgeVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10px] font-medium leading-tight",
  {
    variants: {
      status: {
        completed: "bg-success/12 text-success",
        active: "bg-info/12 text-info",
        pending_approval: "bg-warning/14 text-warning",
        approved: "bg-success/12 text-success",
        rejected: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "completed" },
  },
);

export const agentHandoffsRunStatusVariants = cva(
  "inline-flex shrink-0 items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-[10.5px] font-medium leading-tight",
  {
    variants: {
      status: {
        running: "bg-info/12 text-info",
        awaiting_approval: "bg-warning/14 text-warning",
        completed: "bg-success/12 text-success",
        rejected: "bg-destructive/12 text-destructive",
      },
    },
    defaultVariants: { status: "running" },
  },
);

export const agentHandoffsNodeCardVariants = cva(
  "box-border flex h-[80px] w-full cursor-pointer appearance-none flex-col justify-between rounded-xl border-0 px-2.5 py-2 text-left text-xs transition-all duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      status: {
        completed: "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/45",
        active: "bg-secondary/45 shadow-[0_0_0_0.5px_var(--ui-signal)] hover:bg-secondary/65",
        pending_approval:
          "bg-warning/[0.06] shadow-[0_0_0_0.5px_var(--ui-warning)] hover:bg-warning/10",
        approved: "bg-card shadow-[0_0_0_0.5px_var(--ui-success)] hover:bg-success/[0.06]",
        rejected:
          "bg-destructive/[0.05] shadow-[0_0_0_0.5px_var(--ui-destructive)] hover:bg-destructive/10",
      },
      selected: {
        false: "",
        true: "bg-card shadow-[0_0_0_1.5px_var(--ui-ring)]",
      },
    },
    defaultVariants: { status: "completed", selected: false },
  },
);

export const agentHandoffsFilterChipVariants = cva(
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 px-2 text-[11.5px] font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      active: {
        false:
          "bg-card text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)] hover:bg-secondary/60 hover:text-foreground",
        true: "bg-info/12 text-info shadow-[0_0_0_0.5px_var(--ui-signal)]",
      },
    },
    defaultVariants: { active: false },
  },
);

export const agentHandoffsListRowVariants = cva(
  "relative box-border flex w-full cursor-pointer appearance-none flex-wrap items-center justify-between gap-2 border-0 border-b border-border/50 px-4 py-2.5 text-left transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      selected: {
        true: "bg-secondary/55 before:absolute before:inset-y-0 before:left-0 before:w-0.5 before:bg-signal",
        false: "bg-card hover:bg-secondary/35",
      },
    },
    defaultVariants: { selected: false },
  },
);

export const agentHandoffsApproveButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-primary px-2.5 text-[11.5px] font-medium text-primary-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-primary/90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-secondary disabled:text-muted-foreground motion-reduce:transition-none";

export const agentHandoffsRejectButtonClass =
  "box-border inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-card px-2.5 text-[11.5px] font-medium text-destructive shadow-[0_0_0_0.5px_var(--ui-border)] transition-colors duration-(--ui-duration-fast) outline-none hover:bg-destructive/10 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground motion-reduce:transition-none";

export const agentHandoffsScrollAreaClass =
  "min-h-0 flex-1 overflow-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";
/** 泳道参与者角色类型 */
export type AgentHandoffParticipantRole = "human" | "agent" | "tool";

/** 单次交接节点状态 */
export type AgentHandoffScreenStatus =
  "completed" | "active" | "pending_approval" | "approved" | "rejected";

/** 单次运行整体状态 */
export type AgentHandoffRunStatus = "running" | "awaiting_approval" | "completed" | "rejected";

/** 泳道交接视图筛选模式 */
export type AgentHandoffFilter = "all" | "pending_approval" | AgentHandoffParticipantRole;

/** 水平泳道参与者定义 */
export interface AgentHandoffParticipant {
  id: string;
  name: string;
  role: AgentHandoffParticipantRole;
  subtitle?: string;
}

/** 单次控制权交接记录 */
export interface AgentHandoffRecord {
  id: string;
  sequence: number;
  fromId: string;
  toId: string;
  title: string;
  payloadSummary: string;
  contextPayload: string;
  durationMs: number;
  timestamp: string;
  status: AgentHandoffScreenStatus;
  approvalReason?: string;
  decisionNote?: string;
}

/** AgentHandoffsScreen 数据模型 */
export interface AgentHandoffsData {
  title: string;
  subtitle?: string;
  runId: string;
  runStatus?: AgentHandoffRunStatus;
  totalDurationMs?: number;
  participants: readonly AgentHandoffParticipant[];
  handoffs: readonly AgentHandoffRecord[];
}

/** 组件全部内部文案与无障碍标签 */
export interface AgentHandoffsLabels extends DataStateLabels {
  approvalRegionLabel: string;
  swimlanesRegionLabel: string;
  detailRegionLabel: string;
  swimlanesHeading: string;
  detailHeading: string;
  runIdPrefix: string;
  participantsSummary: (count: string) => string;
  handoffsSummary: (count: string) => string;
  pendingSummary: (count: string) => string;
  roleHuman: string;
  roleAgent: string;
  roleTool: string;
  statusCompleted: string;
  statusActive: string;
  statusPendingApproval: string;
  statusApproved: string;
  statusRejected: string;
  runStatusRunning: string;
  runStatusAwaitingApproval: string;
  runStatusCompleted: string;
  runStatusRejected: string;
  filterLegend: string;
  filterAll: string;
  filterPending: string;
  pendingBarTitle: string;
  pendingQueueCount: (count: string) => string;
  approvalNoteLabel: string;
  approvalNotePlaceholder: string;
  approveHandoff: string;
  rejectHandoff: string;
  allApprovedHint: string;
  handoffFromTag: (seq: string) => string;
  stepColumnLabel: (seq: string) => string;
  fromLabel: string;
  toLabel: string;
  durationLabel: string;
  timestampLabel: string;
  payloadSummaryHeading: string;
  approvalReasonHeading: string;
  contextPayloadHeading: string;
  decisionRecordedHeading: string;
  emptyHandoffsHint: string;
  emptyDetailHint: string;
}

export interface AgentHandoffsScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态；传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时的应用外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中的交接节点 ID */
  selectedHandoffId?: string;
  /** 非受控初始选中的交接节点 ID */
  defaultSelectedHandoffId?: string;
  /** 点击任意交接节点查看上下文载荷时触发 */
  onSelectHandoff?: (handoffId: string) => void;
  /** 在泳道内嵌审批条点击「批准继续」时触发 */
  onApproveHandoff?: (handoff: AgentHandoffRecord, note: string) => void;
  /** 在泳道内嵌审批条点击「退回修改」时触发 */
  onRejectHandoff?: (handoff: AgentHandoffRecord, note: string) => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentHandoffsLabels>;
}

export type AgentHandoffsScreenProps<TSource = AgentHandoffsData> = AgentHandoffsScreenBaseProps &
  DataSourceProps<AgentHandoffsData, TSource>;
const HANDOFF_LANE_HEIGHT = 96;
const HANDOFF_LANE_GAP = 0;
const HANDOFF_LANE_STRIDE = HANDOFF_LANE_HEIGHT + HANDOFF_LANE_GAP;
const HANDOFF_COL_WIDTH = 228;
const HANDOFF_COL_GAP = 16;
const HANDOFF_COL_STRIDE = HANDOFF_COL_WIDTH + HANDOFF_COL_GAP;

const getParticipantInitial = (name: string): string => name.trim().charAt(0).toUpperCase() || "?";

const HANDOFF_ROLE_ORDER: readonly AgentHandoffParticipantRole[] = ["human", "agent", "tool"];

export const DEFAULT_AGENT_HANDOFFS_LABELS: AgentHandoffsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  approvalRegionLabel: "待人工拍板交接审批操作条",
  swimlanesRegionLabel: "参与者水平交接泳道视图",
  detailRegionLabel: "交接节点上下文载荷面板",
  swimlanesHeading: "参与者水平泳道交接图",
  detailHeading: "交接上下文载荷",
  runIdPrefix: "运行实例",
  participantsSummary: (count) => `${count} 个参与者`,
  handoffsSummary: (count) => `${count} 次交接`,
  pendingSummary: (count) => `${count} 项待拍板`,
  roleHuman: "人工成员",
  roleAgent: "智能体",
  roleTool: "外部工具",
  statusCompleted: "已完成",
  statusActive: "执行中",
  statusPendingApproval: "待人工拍板",
  statusApproved: "已批准继续",
  statusRejected: "已退回修改",
  runStatusRunning: "运行中",
  runStatusAwaitingApproval: "等待人工拍板",
  runStatusCompleted: "已完成",
  runStatusRejected: "已退回修改",
  filterLegend: "按参与者角色或审批状态筛选交接节点",
  filterAll: "全部交接",
  filterPending: "仅待拍板",
  pendingBarTitle: "待人工拍板交接审批",
  pendingQueueCount: (count) => `剩余 ${count} 项待审批`,
  approvalNoteLabel: "交接审批意见",
  approvalNotePlaceholder: "可选：填写批准依据或退回修改要求…",
  approveHandoff: "批准继续",
  rejectHandoff: "退回修改",
  allApprovedHint: "当前运行全部关键交接均已完成人工确认",
  handoffFromTag: (seq) => `#${seq} 移交控制权`,
  stepColumnLabel: (seq) => `交接 #${seq}`,
  fromLabel: "交接来源",
  toLabel: "交接目标",
  durationLabel: "交接耗时",
  timestampLabel: "发生时间",
  payloadSummaryHeading: "载荷摘要",
  approvalReasonHeading: "待拍板原因",
  contextPayloadHeading: "完整上下文载荷",
  decisionRecordedHeading: "审批记录",
  emptyHandoffsHint: "当前筛选条件下暂无控制权交接记录",
  emptyDetailHint: "点击泳道中任意交接节点查看完整上下文载荷",
};

interface HandoffDecisionOverride {
  status: "approved" | "rejected";
  note: string;
}

const formatHandoffNumber = (value: number, formatter?: (num: number) => string): string =>
  formatter ? formatter(value) : new Intl.NumberFormat().format(value);

const formatHandoffDuration = (durationMs: number, formatter?: (num: number) => string): string => {
  if (durationMs >= 1000) {
    const seconds = Number((durationMs / 1000).toFixed(1));
    return `${formatHandoffNumber(seconds, formatter)}s`;
  }
  return `${formatHandoffNumber(durationMs, formatter)}ms`;
};

const isAgentHandoffsDataEmpty = (data?: AgentHandoffsData): boolean =>
  !data || (data.participants.length === 0 && data.handoffs.length === 0);

const getHandoffRoleLabel = (
  role: AgentHandoffParticipantRole,
  labels: AgentHandoffsLabels,
): string => {
  const map: Record<AgentHandoffParticipantRole, string> = {
    human: labels.roleHuman,
    agent: labels.roleAgent,
    tool: labels.roleTool,
  };
  return map[role];
};

const getHandoffStatusLabel = (
  status: AgentHandoffScreenStatus,
  labels: AgentHandoffsLabels,
): string => {
  const map: Record<AgentHandoffScreenStatus, string> = {
    completed: labels.statusCompleted,
    active: labels.statusActive,
    pending_approval: labels.statusPendingApproval,
    approved: labels.statusApproved,
    rejected: labels.statusRejected,
  };
  return map[status];
};

const getHandoffRunStatusLabel = (
  status: AgentHandoffRunStatus,
  labels: AgentHandoffsLabels,
): string => {
  const map: Record<AgentHandoffRunStatus, string> = {
    running: labels.runStatusRunning,
    awaiting_approval: labels.runStatusAwaitingApproval,
    completed: labels.runStatusCompleted,
    rejected: labels.runStatusRejected,
  };
  return map[status];
};

const getHandoffStrokeColor = (status: AgentHandoffScreenStatus): string => {
  const map: Record<AgentHandoffScreenStatus, string> = {
    completed: "var(--ui-success)",
    active: "var(--ui-primary)",
    pending_approval: "var(--ui-warning)",
    approved: "var(--ui-success)",
    rejected: "var(--ui-destructive)",
  };
  return map[status];
};

const sortHandoffRecords = (
  handoffs: readonly AgentHandoffRecord[],
): readonly AgentHandoffRecord[] => {
  const copy = [...handoffs];
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 目标库为 ES2022，不含 Array#toSorted；此处已在副本上原地排序
  copy.sort((a, b) => a.sequence - b.sequence);
  return copy;
};

const applyHandoffDecisionOverrides = (
  handoffs: readonly AgentHandoffRecord[],
  overrides: Readonly<Record<string, HandoffDecisionOverride>>,
): readonly AgentHandoffRecord[] =>
  handoffs.map((handoff) => {
    const override = Object.hasOwn(overrides, handoff.id) ? overrides[handoff.id] : undefined;
    if (!override) return handoff;
    return {
      ...handoff,
      status: override.status,
      decisionNote: override.note || handoff.decisionNote,
    };
  });

const resolveDerivedRunStatus = (
  handoffs: readonly AgentHandoffRecord[],
  fallback?: AgentHandoffRunStatus,
): AgentHandoffRunStatus => {
  if (handoffs.some((item) => item.status === "pending_approval")) return "awaiting_approval";
  if (handoffs.some((item) => item.status === "rejected")) return "rejected";
  if (handoffs.some((item) => item.status === "active")) return "running";
  return fallback ?? "completed";
};

const filterHandoffRecords = (
  handoffs: readonly AgentHandoffRecord[],
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>,
  filter: AgentHandoffFilter,
): readonly AgentHandoffRecord[] => {
  if (filter === "all") return handoffs;
  if (filter === "pending_approval") {
    return handoffs.filter((item) => item.status === "pending_approval");
  }
  return handoffs.filter((item) => {
    const fromRole = participantsById.get(item.fromId)?.role;
    const toRole = participantsById.get(item.toId)?.role;
    return fromRole === filter || toRole === filter;
  });
};

const pickDefaultHandoffId = (handoffs: readonly AgentHandoffRecord[]): string =>
  handoffs.find((item) => item.status === "pending_approval")?.id ?? handoffs[0]?.id ?? "";

const useHandoffsControlledState = <T,>(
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

const stripAgentHandoffsProps = (
  props: AgentHandoffsScreenBaseProps & { data?: unknown; adapter?: unknown },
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
    selectedHandoffId: _shi,
    defaultSelectedHandoffId: _dshi,
    onSelectHandoff: _osh,
    onApproveHandoff: _oah,
    onRejectHandoff: _orh,
    formatValue: _fv,
    labels: _lb,
    className: _cn,
    style: _sy,
    ...domProps
  } = props;
  return domProps;
};
interface HandoffsHeaderBarProps {
  title: string;
  subtitle?: string;
  runId: string;
  runStatus: AgentHandoffRunStatus;
  participantsCount: number;
  handoffsCount: number;
  pendingCount: number;
  totalDurationMs?: number;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
}

const HandoffsHeaderBar = (props: HandoffsHeaderBarProps) => (
  <header
    data-slot="agent-handoffs-header"
    className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5"
  >
    <div className="flex min-w-0 items-center gap-2">
      <GitCompareArrows className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
      <h2 className="m-0 truncate text-[13px] font-semibold tracking-[-0.01em] text-foreground">
        {props.title}
      </h2>
      <span className="shrink-0 rounded-[5px] bg-secondary/75 px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground">
        {props.labels.runIdPrefix} {props.runId}
      </span>
      {props.subtitle && (
        <span className="hidden truncate text-xs text-muted-foreground @[1040px]:inline">
          · {props.subtitle}
        </span>
      )}
    </div>
    <div className="flex flex-wrap items-center gap-1.5">
      <span className={agentHandoffsRunStatusVariants({ status: props.runStatus })}>
        {getHandoffRunStatusLabel(props.runStatus, props.labels)}
      </span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {props.labels.participantsSummary(
          formatHandoffNumber(props.participantsCount, props.formatValue),
        )}
      </span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 text-[10.5px] font-medium text-muted-foreground tabular-nums">
        {props.labels.handoffsSummary(formatHandoffNumber(props.handoffsCount, props.formatValue))}
      </span>
      {props.pendingCount > 0 && (
        <span className="rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10.5px] font-medium text-warning tabular-nums">
          {props.labels.pendingSummary(formatHandoffNumber(props.pendingCount, props.formatValue))}
        </span>
      )}
      {props.totalDurationMs !== undefined && (
        <span className="inline-flex items-center gap-1 rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
          <Clock className="size-3" aria-hidden="true" />
          {formatHandoffDuration(props.totalDurationMs, props.formatValue)}
        </span>
      )}
    </div>
  </header>
);

const ApprovalParticipantBadge = ({
  participant,
  fallbackId,
}: {
  participant?: AgentHandoffParticipant;
  fallbackId: string;
}) => {
  const name = participant?.name ?? fallbackId;
  return (
    <span className="inline-flex items-center gap-1 font-medium text-foreground">
      <span
        className={agentHandoffsInitialBadgeVariants({
          role: participant?.role ?? "agent",
          size: "xs",
        })}
      >
        {getParticipantInitial(name)}
      </span>
      <span>{name}</span>
    </span>
  );
};

interface PendingApprovalSummaryProps {
  pendingHandoff: AgentHandoffRecord;
  pendingCount: number;
  fromParticipant?: AgentHandoffParticipant;
  toParticipant?: AgentHandoffParticipant;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const PendingApprovalSummary = (p: PendingApprovalSummaryProps) => (
  <div className="min-w-0 space-y-1">
    <div className="flex flex-wrap items-center gap-1.5">
      <span className="inline-flex items-center gap-1 rounded-[5px] bg-warning/14 px-1.5 py-0.5 text-[10.5px] font-medium text-warning">
        <AlertTriangle className="size-3" aria-hidden="true" />
        <span>{p.labels.pendingBarTitle}</span>
      </span>
      <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
        {p.labels.pendingQueueCount(formatHandoffNumber(p.pendingCount, p.formatValue))}
      </span>
      <button
        type="button"
        onClick={() => p.onSelectHandoff(p.pendingHandoff.id)}
        className="cursor-pointer appearance-none border-0 bg-transparent p-0 text-xs font-semibold text-foreground underline decoration-border underline-offset-2 outline-none hover:text-info focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        #{formatHandoffNumber(p.pendingHandoff.sequence, p.formatValue)} {p.pendingHandoff.title}
      </button>
    </div>
    <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground">
      <ApprovalParticipantBadge
        participant={p.fromParticipant}
        fallbackId={p.pendingHandoff.fromId}
      />
      <ArrowRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
      <ApprovalParticipantBadge participant={p.toParticipant} fallbackId={p.pendingHandoff.toId} />
      <span className="rounded-[5px] bg-secondary/70 px-1.5 py-0.5 text-[11px] text-muted-foreground">
        {p.pendingHandoff.approvalReason ?? p.pendingHandoff.payloadSummary}
      </span>
    </div>
  </div>
);

interface HandoffsPendingBarFormProps {
  pendingHandoff: AgentHandoffRecord;
  pendingCount: number;
  fromParticipant?: AgentHandoffParticipant;
  toParticipant?: AgentHandoffParticipant;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
  onApproveHandoff: (handoff: AgentHandoffRecord, note: string) => void;
  onRejectHandoff: (handoff: AgentHandoffRecord, note: string) => void;
}

const HandoffsPendingBarForm = (props: HandoffsPendingBarFormProps) => {
  const [note, setNote] = useState("");

  return (
    <div className="flex flex-col gap-2 @[900px]:flex-row @[900px]:items-center @[900px]:justify-between">
      <PendingApprovalSummary
        pendingHandoff={props.pendingHandoff}
        pendingCount={props.pendingCount}
        fromParticipant={props.fromParticipant}
        toParticipant={props.toParticipant}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectHandoff={props.onSelectHandoff}
      />
      <div className="flex flex-wrap items-center gap-1.5 @[900px]:shrink-0">
        <input
          type="text"
          value={note}
          onChange={(ev) => setNote(ev.target.value)}
          aria-label={props.labels.approvalNoteLabel}
          placeholder={props.labels.approvalNotePlaceholder}
          className="box-border h-7 w-full min-w-[180px] rounded-lg border-0 bg-secondary/45 px-2.5 text-xs text-foreground shadow-[0_0_0_0.5px_var(--ui-border)] outline-none placeholder:text-muted-foreground focus:bg-card focus:shadow-[0_0_0_1px_var(--ui-ring)] @[900px]:w-[220px]"
        />
        <button
          type="button"
          data-slot="agent-handoffs-reject-button"
          onClick={() => {
            props.onRejectHandoff(props.pendingHandoff, note.trim());
            setNote("");
          }}
          className={agentHandoffsRejectButtonClass}
        >
          <Undo2 className="size-3" aria-hidden="true" />
          <span>{props.labels.rejectHandoff}</span>
        </button>
        <button
          type="button"
          data-slot="agent-handoffs-approve-button"
          onClick={() => {
            props.onApproveHandoff(props.pendingHandoff, note.trim());
            setNote("");
          }}
          className={agentHandoffsApproveButtonClass}
        >
          <Check className="size-3" aria-hidden="true" />
          <span>{props.labels.approveHandoff}</span>
        </button>
      </div>
    </div>
  );
};

interface HandoffsApprovalBarProps {
  regionLabel: string;
  pendingHandoff?: AgentHandoffRecord;
  pendingCount: number;
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
  onApproveHandoff: (handoff: AgentHandoffRecord, note: string) => void;
  onRejectHandoff: (handoff: AgentHandoffRecord, note: string) => void;
}

const HandoffsApprovalBar = (props: HandoffsApprovalBarProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-handoffs-approval-bar"
    data-pending={props.pendingHandoff ? "true" : "false"}
    className="shrink-0 border-b border-border/60 bg-card px-4 py-2"
  >
    {props.pendingHandoff ? (
      <HandoffsPendingBarForm
        key={props.pendingHandoff.id}
        pendingHandoff={props.pendingHandoff}
        pendingCount={props.pendingCount}
        fromParticipant={props.participantsById.get(props.pendingHandoff.fromId)}
        toParticipant={props.participantsById.get(props.pendingHandoff.toId)}
        labels={props.labels}
        formatValue={props.formatValue}
        onSelectHandoff={props.onSelectHandoff}
        onApproveHandoff={props.onApproveHandoff}
        onRejectHandoff={props.onRejectHandoff}
      />
    ) : (
      <p className="m-0 flex items-center gap-1.5 text-xs font-medium text-success">
        <CheckCircle2 className="size-3.5 shrink-0" aria-hidden="true" />
        <span>{props.labels.allApprovedHint}</span>
      </p>
    )}
  </section>
);
const HandoffConnectorSegment = ({
  handoff,
  colIndex,
  fromIdx,
  toIdx,
}: {
  handoff: AgentHandoffRecord;
  colIndex: number;
  fromIdx: number;
  toIdx: number;
}) => {
  const x = colIndex * HANDOFF_COL_STRIDE + HANDOFF_COL_WIDTH / 2 + 12;
  const goingDown = toIdx > fromIdx;
  const y1 = fromIdx * HANDOFF_LANE_STRIDE + (goingDown ? 60 : 36);
  const y2 = toIdx * HANDOFF_LANE_STRIDE + (goingDown ? 8 : HANDOFF_LANE_HEIGHT - 8);
  const arrowBaseY = goingDown ? y2 - 6 : y2 + 6;
  const stroke = getHandoffStrokeColor(handoff.status);

  return (
    <g>
      <line
        x1={x}
        y1={y1}
        x2={x}
        y2={arrowBaseY}
        stroke={stroke}
        strokeWidth={1.5}
        strokeDasharray={handoff.status === "pending_approval" ? "4 3" : undefined}
      />
      <circle cx={x} cy={y1} r={3} fill={stroke} />
      <polygon
        points={`${x},${y2} ${x - 3.5},${arrowBaseY} ${x + 3.5},${arrowBaseY}`}
        fill={stroke}
      />
    </g>
  );
};

const HandoffsConnectorSvg = ({
  participantsCount,
  laneIndexById,
  handoffs,
}: {
  participantsCount: number;
  laneIndexById: ReadonlyMap<string, number>;
  handoffs: readonly AgentHandoffRecord[];
}) => {
  if (participantsCount === 0 || handoffs.length === 0) return null;
  const totalWidth = handoffs.length * HANDOFF_COL_STRIDE - HANDOFF_COL_GAP + 24;
  const totalHeight = participantsCount * HANDOFF_LANE_STRIDE - HANDOFF_LANE_GAP;

  return (
    <svg
      aria-hidden="true"
      data-slot="agent-handoffs-connectors"
      width={totalWidth}
      height={totalHeight}
      viewBox={`0 0 ${totalWidth} ${totalHeight}`}
      className="pointer-events-none absolute top-0 left-0 z-10 overflow-visible"
    >
      {handoffs.map((handoff, colIndex) => {
        const fromIdx = laneIndexById.get(handoff.fromId);
        const toIdx = laneIndexById.get(handoff.toId);
        if (fromIdx === undefined || toIdx === undefined || fromIdx === toIdx) return null;
        return (
          <HandoffConnectorSegment
            key={handoff.id}
            handoff={handoff}
            colIndex={colIndex}
            fromIdx={fromIdx}
            toIdx={toIdx}
          />
        );
      })}
    </svg>
  );
};

interface HandoffTargetNodeProps {
  handoff: AgentHandoffRecord;
  fromName: string;
  toName: string;
  fromRole: AgentHandoffParticipantRole;
  toRole: AgentHandoffParticipantRole;
  selected: boolean;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const HandoffTargetNode = ({
  handoff,
  fromName,
  toName,
  fromRole,
  toRole,
  selected,
  labels,
  formatValue,
  onSelectHandoff,
}: HandoffTargetNodeProps) => (
  <button
    type="button"
    aria-pressed={selected}
    data-slot="agent-handoffs-node"
    data-handoff-id={handoff.id}
    data-status={handoff.status}
    onClick={() => onSelectHandoff(handoff.id)}
    className={agentHandoffsNodeCardVariants({ status: handoff.status, selected })}
  >
    <div className="flex w-full items-center justify-between gap-1.5">
      <span className="inline-flex min-w-0 items-center gap-1 text-[10px] font-medium text-muted-foreground">
        <span className={agentHandoffsInitialBadgeVariants({ role: fromRole, size: "xs" })}>
          {getParticipantInitial(fromName)}
        </span>
        <ArrowRight className="size-2.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <span className={agentHandoffsInitialBadgeVariants({ role: toRole, size: "xs" })}>
          {getParticipantInitial(toName)}
        </span>
        <span className="truncate">{toName}</span>
      </span>
      <span className={agentHandoffsStatusBadgeVariants({ status: handoff.status })}>
        {getHandoffStatusLabel(handoff.status, labels)}
      </span>
    </div>
    <p className="m-0 w-full truncate text-xs font-semibold text-foreground">{handoff.title}</p>
    <div className="flex w-full items-center justify-between gap-2 text-[10px] text-muted-foreground">
      <span className="truncate">{handoff.payloadSummary}</span>
      <span className="inline-flex shrink-0 items-center gap-0.5 font-mono tabular-nums">
        <Clock className="size-2.5" aria-hidden="true" />
        {formatHandoffDuration(handoff.durationMs, formatValue)}
      </span>
    </div>
  </button>
);

interface HandoffLaneCellProps {
  handoff: AgentHandoffRecord;
  participantId: string;
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  selectedHandoffId: string;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const resolveEndpoint = (
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>,
  id: string,
): { name: string; role: AgentHandoffParticipantRole } => {
  const found = participantsById.get(id);
  return { name: found?.name ?? id, role: found?.role ?? "agent" };
};

const HandoffLaneCell = (p: HandoffLaneCellProps) => {
  const isTarget = p.handoff.toId === p.participantId;
  const isSource = p.handoff.fromId === p.participantId && !isTarget;
  const from = resolveEndpoint(p.participantsById, p.handoff.fromId);
  const to = resolveEndpoint(p.participantsById, p.handoff.toId);
  return (
    <div
      style={{ width: `${HANDOFF_COL_WIDTH}px` }}
      className="relative z-20 flex shrink-0 items-center justify-center"
    >
      {isTarget && (
        <HandoffTargetNode
          handoff={p.handoff}
          fromName={from.name}
          toName={to.name}
          fromRole={from.role}
          toRole={to.role}
          selected={p.handoff.id === p.selectedHandoffId}
          labels={p.labels}
          formatValue={p.formatValue}
          onSelectHandoff={p.onSelectHandoff}
        />
      )}
      {isSource && (
        <span
          data-slot="agent-handoffs-source-chip"
          className="inline-flex items-center gap-1 rounded-[5px] bg-secondary/55 px-2 py-0.5 text-[10px] font-medium text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
        >
          <span>
            {p.labels.handoffFromTag(formatHandoffNumber(p.handoff.sequence, p.formatValue))}
          </span>
        </span>
      )}
    </div>
  );
};

interface HandoffSwimlaneRowProps {
  participant: AgentHandoffParticipant;
  handoffs: readonly AgentHandoffRecord[];
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  selectedHandoffId: string;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const HandoffSwimlaneRow = (props: HandoffSwimlaneRowProps) => (
  <div
    data-slot="agent-handoffs-swimlane"
    data-participant-id={props.participant.id}
    data-role={props.participant.role}
    style={{ height: `${HANDOFF_LANE_HEIGHT}px` }}
    className="box-border flex items-center border-b border-border/50 bg-card px-3"
  >
    <div className="flex items-center" style={{ gap: `${HANDOFF_COL_GAP}px` }}>
      {props.handoffs.map((handoff) => (
        <HandoffLaneCell
          key={handoff.id}
          handoff={handoff}
          participantId={props.participant.id}
          participantsById={props.participantsById}
          selectedHandoffId={props.selectedHandoffId}
          labels={props.labels}
          formatValue={props.formatValue}
          onSelectHandoff={props.onSelectHandoff}
        />
      ))}
    </div>
  </div>
);
const HandoffsFilterStrip = ({
  filter,
  labels,
  onFilterChange,
}: {
  filter: AgentHandoffFilter;
  labels: AgentHandoffsLabels;
  onFilterChange: (next: AgentHandoffFilter) => void;
}) => (
  <fieldset className="m-0 flex flex-wrap items-center gap-1 border-0 p-0">
    <legend className="sr-only">{labels.filterLegend}</legend>
    <button
      type="button"
      aria-pressed={filter === "all"}
      onClick={() => onFilterChange("all")}
      className={agentHandoffsFilterChipVariants({ active: filter === "all" })}
    >
      {labels.filterAll}
    </button>
    <button
      type="button"
      aria-pressed={filter === "pending_approval"}
      onClick={() => onFilterChange("pending_approval")}
      className={agentHandoffsFilterChipVariants({ active: filter === "pending_approval" })}
    >
      {labels.filterPending}
    </button>
    {HANDOFF_ROLE_ORDER.map((role) => (
      <button
        key={role}
        type="button"
        aria-pressed={filter === role}
        onClick={() => onFilterChange(role)}
        className={agentHandoffsFilterChipVariants({ active: filter === role })}
      >
        {getHandoffRoleLabel(role, labels)}
      </button>
    ))}
  </fieldset>
);

const HandoffsParticipantColumn = ({
  participants,
  labels,
}: {
  participants: readonly AgentHandoffParticipant[];
  labels: AgentHandoffsLabels;
}) => (
  <div className="flex w-[176px] shrink-0 flex-col border-r border-border/50 bg-card">
    <div
      className="h-7 shrink-0 border-b border-border/50 px-3 text-[10.5px] leading-7 font-medium text-muted-foreground"
      aria-hidden="true"
    >
      参与者
    </div>
    {participants.map((participant) => (
      <div
        key={participant.id}
        style={{ height: `${HANDOFF_LANE_HEIGHT}px` }}
        className="box-border flex flex-col justify-center gap-1 border-b border-border/50 px-3"
      >
        <div className="flex items-center gap-1.5">
          <span
            className={agentHandoffsInitialBadgeVariants({ role: participant.role, size: "sm" })}
          >
            {getParticipantInitial(participant.name)}
          </span>
          <p className="m-0 truncate text-xs font-semibold text-foreground">{participant.name}</p>
        </div>
        <div className="flex items-center gap-1.5">
          <span className={agentHandoffsRoleBadgeVariants({ role: participant.role })}>
            {getHandoffRoleLabel(participant.role, labels)}
          </span>
          {participant.subtitle && (
            <p className="m-0 truncate text-[10px] text-muted-foreground">{participant.subtitle}</p>
          )}
        </div>
      </div>
    ))}
  </div>
);

interface HandoffsSwimlanesPaneProps {
  regionLabel: string;
  participants: readonly AgentHandoffParticipant[];
  handoffs: readonly AgentHandoffRecord[];
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  laneIndexById: ReadonlyMap<string, number>;
  selectedHandoffId: string;
  filter: AgentHandoffFilter;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onFilterChange: (next: AgentHandoffFilter) => void;
  onSelectHandoff: (handoffId: string) => void;
}

const HandoffsLaneMatrix = (props: HandoffsSwimlanesPaneProps) => (
  <div className="flex min-w-max items-start bg-card">
    <HandoffsParticipantColumn participants={props.participants} labels={props.labels} />
    <div className="flex flex-col">
      <div
        className="flex h-7 items-center border-b border-border/50 px-3"
        style={{ gap: `${HANDOFF_COL_GAP}px` }}
      >
        {props.handoffs.map((handoff) => (
          <span
            key={handoff.id}
            style={{ width: `${HANDOFF_COL_WIDTH}px` }}
            className="shrink-0 text-center font-mono text-[10.5px] text-muted-foreground tabular-nums"
          >
            {props.labels.stepColumnLabel(formatHandoffNumber(handoff.sequence, props.formatValue))}{" "}
            · {handoff.timestamp}
          </span>
        ))}
      </div>
      <div className="relative flex flex-col">
        <HandoffsConnectorSvg
          participantsCount={props.participants.length}
          laneIndexById={props.laneIndexById}
          handoffs={props.handoffs}
        />
        {props.participants.map((participant) => (
          <HandoffSwimlaneRow
            key={participant.id}
            participant={participant}
            handoffs={props.handoffs}
            participantsById={props.participantsById}
            selectedHandoffId={props.selectedHandoffId}
            labels={props.labels}
            formatValue={props.formatValue}
            onSelectHandoff={props.onSelectHandoff}
          />
        ))}
      </div>
    </div>
  </div>
);

const HandoffRowAgentPill = ({
  participant,
  fallbackId,
}: {
  participant?: AgentHandoffParticipant;
  fallbackId: string;
}) => {
  const name = participant?.name ?? fallbackId;
  return (
    <>
      <span
        className={agentHandoffsInitialBadgeVariants({
          role: participant?.role ?? "agent",
          size: "xs",
        })}
      >
        {getParticipantInitial(name)}
      </span>
      <span className="truncate">{name}</span>
    </>
  );
};

interface HandoffSequenceRowProps {
  handoff: AgentHandoffRecord;
  fromParticipant?: AgentHandoffParticipant;
  toParticipant?: AgentHandoffParticipant;
  selected: boolean;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
  onSelectHandoff: (handoffId: string) => void;
}

const HandoffSequenceRow = (p: HandoffSequenceRowProps) => (
  <button
    type="button"
    data-slot="agent-handoffs-list-row"
    data-handoff-id={p.handoff.id}
    aria-pressed={p.selected}
    onClick={() => p.onSelectHandoff(p.handoff.id)}
    className={agentHandoffsListRowVariants({ selected: p.selected })}
  >
    <span className="flex min-w-0 flex-wrap items-center gap-2">
      <span className="font-mono text-[10.5px] text-muted-foreground tabular-nums">
        #{formatHandoffNumber(p.handoff.sequence, p.formatValue)}
      </span>
      <span className="inline-flex items-center gap-1 text-xs font-medium text-foreground">
        <HandoffRowAgentPill participant={p.fromParticipant} fallbackId={p.handoff.fromId} />
        <ArrowRight className="size-3 shrink-0 text-muted-foreground" aria-hidden="true" />
        <HandoffRowAgentPill participant={p.toParticipant} fallbackId={p.handoff.toId} />
      </span>
      <span className="truncate text-xs text-muted-foreground">{p.handoff.title}</span>
    </span>
    <span className="flex shrink-0 items-center gap-2">
      {p.handoff.approvalReason && (
        <span className="hidden max-w-[200px] truncate rounded-[5px] bg-warning/10 px-1.5 py-0.5 text-[10px] text-warning @[960px]:inline">
          {p.handoff.approvalReason}
        </span>
      )}
      <span className={agentHandoffsStatusBadgeVariants({ status: p.handoff.status })}>
        {getHandoffStatusLabel(p.handoff.status, p.labels)}
      </span>
      <span className="inline-flex items-center gap-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums">
        <Clock className="size-2.5" aria-hidden="true" />
        {formatHandoffDuration(p.handoff.durationMs, p.formatValue)}
      </span>
    </span>
  </button>
);

const HandoffsSwimlanesPane = (props: HandoffsSwimlanesPaneProps) => (
  <section
    aria-label={props.regionLabel}
    data-slot="agent-handoffs-swimlanes"
    className="flex min-h-0 flex-1 flex-col bg-card"
  >
    <div className="flex min-h-10 shrink-0 flex-wrap items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <h2 className="m-0 text-xs font-semibold text-foreground">{props.labels.swimlanesHeading}</h2>
      <HandoffsFilterStrip
        filter={props.filter}
        labels={props.labels}
        onFilterChange={props.onFilterChange}
      />
    </div>
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      className={agentHandoffsScrollAreaClass}
    >
      {props.handoffs.length === 0 ? (
        <p className="m-4 rounded-xl bg-secondary/45 px-4 py-8 text-center text-xs text-muted-foreground shadow-[0_0_0_0.5px_var(--ui-border)]">
          {props.labels.emptyHandoffsHint}
        </p>
      ) : (
        <div className="flex flex-col">
          <div className="overflow-x-auto">
            <HandoffsLaneMatrix {...props} />
          </div>
          <div className="flex flex-col bg-card">
            {props.handoffs.map((handoff) => (
              <HandoffSequenceRow
                key={handoff.id}
                handoff={handoff}
                fromParticipant={props.participantsById.get(handoff.fromId)}
                toParticipant={props.participantsById.get(handoff.toId)}
                selected={handoff.id === props.selectedHandoffId}
                labels={props.labels}
                formatValue={props.formatValue}
                onSelectHandoff={props.onSelectHandoff}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  </section>
);
const HandoffEndpointColumn = ({
  caption,
  participant,
  fallback,
  labels,
}: {
  caption: string;
  participant?: AgentHandoffParticipant;
  fallback: string;
  labels: AgentHandoffsLabels;
}) => {
  const name = participant?.name ?? fallback;
  return (
    <div className="min-w-0 space-y-1">
      <p className="m-0 text-[10px] text-muted-foreground">{caption}</p>
      <div className="flex items-center gap-1.5">
        <span
          className={agentHandoffsInitialBadgeVariants({
            role: participant?.role ?? "agent",
            size: "sm",
          })}
        >
          {getParticipantInitial(name)}
        </span>
        <p className="m-0 truncate text-xs font-semibold text-foreground">{name}</p>
      </div>
      {participant && (
        <span className={agentHandoffsRoleBadgeVariants({ role: participant.role })}>
          {getHandoffRoleLabel(participant.role, labels)}
        </span>
      )}
    </div>
  );
};

const HandoffDirectionCard = ({
  from,
  to,
  fromFallback,
  toFallback,
  labels,
}: {
  from?: AgentHandoffParticipant;
  to?: AgentHandoffParticipant;
  fromFallback: string;
  toFallback: string;
  labels: AgentHandoffsLabels;
}) => (
  <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
    <HandoffEndpointColumn
      caption={labels.fromLabel}
      participant={from}
      fallback={fromFallback}
      labels={labels}
    />
    <ArrowRight className="size-4 text-muted-foreground" aria-hidden="true" />
    <HandoffEndpointColumn
      caption={labels.toLabel}
      participant={to}
      fallback={toFallback}
      labels={labels}
    />
  </div>
);

const HandoffPayloadSections = ({
  handoff,
  labels,
}: {
  handoff: AgentHandoffRecord;
  labels: AgentHandoffsLabels;
}) => (
  <>
    <div className="rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.payloadSummaryHeading}
      </p>
      <p className="mt-1 mb-0 text-xs leading-relaxed text-foreground">{handoff.payloadSummary}</p>
    </div>
    {handoff.approvalReason && (
      <div className="rounded-xl bg-warning/10 p-3 shadow-[0_0_0_0.5px_var(--ui-warning)]">
        <p className="m-0 text-[11px] font-medium text-warning">{labels.approvalReasonHeading}</p>
        <p className="mt-1 mb-0 text-xs leading-relaxed text-foreground">
          {handoff.approvalReason}
        </p>
      </div>
    )}
    <div className="rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
      <p className="m-0 text-[11px] font-medium text-muted-foreground">
        {labels.contextPayloadHeading}
      </p>
      <pre
        data-slot="agent-handoffs-context-payload"
        className="mt-1.5 mb-0 overflow-x-auto whitespace-pre-wrap break-words rounded-lg bg-card p-2.5 font-mono text-[11px] leading-relaxed text-foreground shadow-[0_0_0_0.5px_var(--ui-border)]"
      >
        {handoff.contextPayload}
      </pre>
    </div>
    {handoff.decisionNote && (
      <div className="rounded-xl bg-secondary/45 p-3 shadow-[0_0_0_0.5px_var(--ui-border)]">
        <p className="m-0 text-[11px] font-medium text-muted-foreground">
          {labels.decisionRecordedHeading}
        </p>
        <p className="mt-1 mb-0 text-xs text-foreground">{handoff.decisionNote}</p>
      </div>
    )}
  </>
);

interface HandoffsDetailPaneProps {
  regionLabel: string;
  handoff?: AgentHandoffRecord;
  participantsById: ReadonlyMap<string, AgentHandoffParticipant>;
  labels: AgentHandoffsLabels;
  formatValue?: (value: number) => string;
}

const HandoffDetailBody = ({
  handoff,
  participantsById,
  labels,
  formatValue,
}: Omit<HandoffsDetailPaneProps, "regionLabel" | "handoff"> & { handoff: AgentHandoffRecord }) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={`${agentHandoffsScrollAreaClass} flex flex-col gap-3 p-3.5`}
  >
    <div className="space-y-1">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="rounded-[5px] bg-secondary px-1.5 py-0.5 font-mono text-[10px] text-muted-foreground tabular-nums">
          #{formatHandoffNumber(handoff.sequence, formatValue)} · {handoff.id}
        </span>
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums">
          {labels.durationLabel} {formatHandoffDuration(handoff.durationMs, formatValue)} ·{" "}
          {handoff.timestamp}
        </span>
      </div>
      <h3 className="m-0 text-xs font-semibold text-foreground">{handoff.title}</h3>
    </div>
    <HandoffDirectionCard
      from={participantsById.get(handoff.fromId)}
      to={participantsById.get(handoff.toId)}
      fromFallback={handoff.fromId}
      toFallback={handoff.toId}
      labels={labels}
    />
    <HandoffPayloadSections handoff={handoff} labels={labels} />
  </div>
);

const HandoffsDetailPane = ({
  regionLabel,
  handoff,
  participantsById,
  labels,
  formatValue,
}: HandoffsDetailPaneProps) => (
  <aside
    aria-label={regionLabel}
    data-slot="agent-handoffs-detail"
    data-handoff-id={handoff?.id}
    className="flex min-h-0 flex-col border-t border-border/60 bg-card @[720px]:w-[348px] @[720px]:shrink-0 @[720px]:border-t-0 @[720px]:border-l @[720px]:border-border/60"
  >
    <div className="flex min-h-10 shrink-0 items-center justify-between gap-2 border-b border-border/60 bg-card px-4 py-1.5">
      <div className="flex min-w-0 items-center gap-1.5">
        <FileCode2 className="size-3.5 shrink-0 text-muted-foreground" aria-hidden="true" />
        <h2 className="m-0 truncate text-xs font-semibold text-foreground">
          {labels.detailHeading}
        </h2>
      </div>
      {handoff && (
        <span className={agentHandoffsStatusBadgeVariants({ status: handoff.status })}>
          {getHandoffStatusLabel(handoff.status, labels)}
        </span>
      )}
    </div>
    {handoff ? (
      <HandoffDetailBody
        handoff={handoff}
        participantsById={participantsById}
        labels={labels}
        formatValue={formatValue}
      />
    ) : (
      <p className="m-0 p-4 text-xs text-muted-foreground">{labels.emptyDetailHint}</p>
    )}
  </aside>
);
const EMPTY_HANDOFFS_DATA: AgentHandoffsData = {
  title: "",
  runId: "",
  participants: [],
  handoffs: [],
};

const useHandoffsDerivedLists = (
  model: AgentHandoffsData,
  filter: AgentHandoffFilter,
  decisions: Readonly<Record<string, HandoffDecisionOverride>>,
) => {
  const effectiveHandoffs = useMemo(
    () => applyHandoffDecisionOverrides(sortHandoffRecords(model.handoffs), decisions),
    [model.handoffs, decisions],
  );
  const participantsById = useMemo(
    () => new Map(model.participants.map((item) => [item.id, item])),
    [model.participants],
  );
  const laneIndexById = useMemo(
    () => new Map(model.participants.map((item, idx) => [item.id, idx])),
    [model.participants],
  );
  const filteredHandoffs = useMemo(
    () => filterHandoffRecords(effectiveHandoffs, participantsById, filter),
    [effectiveHandoffs, participantsById, filter],
  );
  return { effectiveHandoffs, participantsById, laneIndexById, filteredHandoffs };
};

const useHandoffsState = <TSource,>(props: AgentHandoffsScreenProps<TSource>) => {
  const adapted = useAdaptedData<AgentHandoffsData, TSource>(props);
  const model = adapted ?? EMPTY_HANDOFFS_DATA;
  const labels = useMemo(
    () => ({ ...DEFAULT_AGENT_HANDOFFS_LABELS, ...props.labels }),
    [props.labels],
  );
  const [filter, setFilter] = useState<AgentHandoffFilter>("all");
  const [decisions, setDecisions] = useState<Record<string, HandoffDecisionOverride>>({});
  const derived = useHandoffsDerivedLists(model, filter, decisions);
  const [selectedHandoffId, setSelectedHandoffId] = useHandoffsControlledState(
    props.selectedHandoffId,
    props.defaultSelectedHandoffId ?? pickDefaultHandoffId(derived.effectiveHandoffs),
    props.onSelectHandoff,
  );
  const selectedHandoff =
    derived.effectiveHandoffs.find((item) => item.id === selectedHandoffId) ??
    derived.filteredHandoffs[0] ??
    derived.effectiveHandoffs[0];

  return {
    model,
    labels,
    resolvedStatus: resolveDataStatus(props.status, isAgentHandoffsDataEmpty(adapted)),
    filter,
    setFilter,
    setDecisions,
    ...derived,
    selectedHandoff,
    selectedHandoffId: selectedHandoff?.id ?? "",
    setSelectedHandoffId,
  };
};

interface HandoffsWorkspaceProps {
  uid: string;
  state: ReturnType<typeof useHandoffsState>;
  formatValue?: (value: number) => string;
  onApproveHandoff?: (handoff: AgentHandoffRecord, note: string) => void;
  onRejectHandoff?: (handoff: AgentHandoffRecord, note: string) => void;
}

const HandoffsSplitBody = ({
  uid,
  state,
  formatValue,
}: Pick<HandoffsWorkspaceProps, "uid" | "state" | "formatValue">) => (
  <div className="flex min-h-0 flex-1 flex-col overflow-hidden @[720px]:flex-row">
    <HandoffsSwimlanesPane
      regionLabel={`${state.labels.swimlanesRegionLabel} (${uid})`}
      participants={state.model.participants}
      handoffs={state.filteredHandoffs}
      participantsById={state.participantsById}
      laneIndexById={state.laneIndexById}
      selectedHandoffId={state.selectedHandoffId}
      filter={state.filter}
      labels={state.labels}
      formatValue={formatValue}
      onFilterChange={state.setFilter}
      onSelectHandoff={state.setSelectedHandoffId}
    />
    <HandoffsDetailPane
      regionLabel={`${state.labels.detailRegionLabel} (${uid})`}
      handoff={state.selectedHandoff}
      participantsById={state.participantsById}
      labels={state.labels}
      formatValue={formatValue}
    />
  </div>
);

const HandoffsWorkspace = ({
  uid,
  state,
  formatValue,
  onApproveHandoff,
  onRejectHandoff,
}: HandoffsWorkspaceProps) => {
  const pending = state.effectiveHandoffs.filter((item) => item.status === "pending_approval");
  const activePending =
    state.selectedHandoff?.status === "pending_approval" ? state.selectedHandoff : pending[0];
  const handleApprove = (handoff: AgentHandoffRecord, note: string) => {
    state.setDecisions((prev) => ({ ...prev, [handoff.id]: { status: "approved", note } }));
    onApproveHandoff?.(handoff, note);
  };
  const handleReject = (handoff: AgentHandoffRecord, note: string) => {
    state.setDecisions((prev) => ({ ...prev, [handoff.id]: { status: "rejected", note } }));
    onRejectHandoff?.(handoff, note);
  };

  return (
    <>
      <HandoffsHeaderBar
        title={state.model.title}
        subtitle={state.model.subtitle}
        runId={state.model.runId}
        runStatus={resolveDerivedRunStatus(state.effectiveHandoffs, state.model.runStatus)}
        participantsCount={state.model.participants.length}
        handoffsCount={state.effectiveHandoffs.length}
        pendingCount={pending.length}
        totalDurationMs={state.model.totalDurationMs}
        labels={state.labels}
        formatValue={formatValue}
      />
      <HandoffsApprovalBar
        regionLabel={`${state.labels.approvalRegionLabel} (${uid})`}
        pendingHandoff={activePending}
        pendingCount={pending.length}
        participantsById={state.participantsById}
        labels={state.labels}
        formatValue={formatValue}
        onSelectHandoff={state.setSelectedHandoffId}
        onApproveHandoff={handleApprove}
        onRejectHandoff={handleReject}
      />
      <HandoffsSplitBody uid={uid} state={state} formatValue={formatValue} />
    </>
  );
};

const wrapHandoffsShell = <TSource,>(
  props: AgentHandoffsScreenProps<TSource>,
  domProps: Record<string, unknown>,
  content: ReactNode,
) =>
  props.shell ? (
    <AppShell
      {...domProps}
      frame={props.shell}
      data={props.shellData}
      header={false}
      showWorkspace={false}
      className={props.className}
      style={props.style}
    >
      {content}
    </AppShell>
  ) : (
    content
  );

export const AgentHandoffsScreen = <TSource = AgentHandoffsData,>(
  props: AgentHandoffsScreenProps<TSource>,
) => {
  const uid = useId();
  const state = useHandoffsState(props);
  const inShell = Boolean(props.shell);
  const domProps = stripAgentHandoffsProps(props);

  const screenNode = (
    <div
      {...(inShell ? {} : domProps)}
      data-slot="agent-handoffs-screen"
      data-in-shell={inShell ? "true" : "false"}
      className={cn(agentHandoffsRootVariants({ inShell }), !inShell && props.className)}
      style={inShell ? undefined : props.style}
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
        <HandoffsWorkspace
          uid={uid}
          state={state}
          formatValue={props.formatValue}
          onApproveHandoff={props.onApproveHandoff}
          onRejectHandoff={props.onRejectHandoff}
        />
      </DataState>
    </div>
  );

  return wrapHandoffsShell(props, domProps, screenNode);
};
