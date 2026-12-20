// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiSubagents：并行子代理监控列表。
 * 数据由使用者经 data 提供（可经 adapter 从自有调度接口转换），
 * 支持受控/非受控展开、单条与批量停止回调以及加载 / 空 / 错误状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { ThinkingOrb } from "@/components/ui/thinking-orb";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Check, ChevronDown, CircleSlash2, Square, X } from "lucide-react";
import { type ComponentProps, type ReactNode, useMemo, useState } from "react";

export const aiSubagentsContainerVariants = cva("w-full text-foreground", {
  variants: {
    variant: {
      card: "overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
      seamless: "bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const SUBAGENT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";
export type AiSubagentStatus = "running" | "queued" | "completed" | "stopped" | "failed";

export type AiSubagentsVariant = "card" | "seamless";

export interface AiSubagentStep {
  id: string;
  label: string;
  detail?: string;
  status?: "running" | "done";
}

export interface AiSubagentItem {
  id: string;
  /** 子代理角色前缀（如 Explore / General / Review） */
  role: string;
  /** 当前子任务标题 */
  task: string;
  /** 当前动作或等待提示 */
  activity: string;
  /** 执行状态 */
  status: AiSubagentStatus;
  /** 模型名称标签（如 Haiku 4.5 / Sonnet 4.5） */
  model: string;
  /** 已调用工具次数 */
  toolUses?: number;
  /** 耗时（如 1.4s） */
  duration?: string;
  /** 展开后展示的轨迹步骤 */
  steps?: readonly AiSubagentStep[];
  /** 完成后摘要 */
  summary?: string;
}

/** 列表数据模型别名 */
export type AiSubagentsData = readonly AiSubagentItem[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiSubagentsLabels extends DataStateLabels {
  /** 非成功态默认标题 */
  title: string;
  /** 有运行中子代理时的标题 */
  runningHeadline: (running: string, total: string) => string;
  /** 仅有排队中子代理时的标题 */
  queuedHeadline: (remaining: string, total: string) => string;
  /** 全部结束时的标题 */
  completedHeadline: (done: string, total: string) => string;
  /** 完成计数徽章 */
  completedBadge: (done: string, total: string) => string;
  /** 展开/折叠整个列表按钮的无障碍标签 */
  expandList: string;
  collapseList: string;
  /** 全部停止按钮文案 */
  stopAll: string;
  /** 单条停止按钮无障碍标签 */
  stopAgent: (task: string) => string;
  /** 展开/收起单条详情按钮无障碍标签 */
  expandAgent: (task: string) => string;
  collapseAgent: (task: string) => string;
  /** 工具调用次数文案 */
  toolUses: (count: string) => string;
  /** 步骤完成态文案 */
  stepDone: string;
  /** 步骤进行中态文案 */
  stepRunning: string;
}

export interface AiSubagentsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 可选自定义标题；非成功态下保持头部框架可见 */
  title?: ReactNode;
  /** 总耗时文本；省略时不展示 */
  elapsed?: string;
  /** 受控的列表展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态，默认 true */
  defaultOpen?: boolean;
  /** 展开或折叠列表时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 受控的已展开行 ID 列表 */
  expandedIds?: readonly string[];
  /** 非受控的初始展开行 ID 列表 */
  defaultExpandedIds?: readonly string[];
  /** 展开或收起单行详情时触发 */
  onExpandedIdsChange?: (ids: string[]) => void;
  /** 容器视觉风格：带轻量卡片边框（card）或无框嵌入对话流（seamless） */
  variant?: AiSubagentsVariant;
  /** 覆盖计数与工具调用次数的数字格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiSubagentsLabels>;
  /** 停止单个子代理回调；未提供时不渲染单条停止按钮 */
  onStopAgent?: (agentId: string, agent: AiSubagentItem) => void;
  /** 停止全部活跃子代理回调；未提供时不渲染全部停止按钮 */
  onStopAll?: () => void;
}

export type AiSubagentsProps<TSource = AiSubagentsData> = AiSubagentsBaseProps &
  DataSourceProps<AiSubagentsData, TSource>;
function resolveHeadline(
  title: ReactNode | undefined,
  status: DataStatus,
  summary: { running: number; done: number; total: number; hasActive: boolean },
  labels: AiSubagentsLabels,
  formatValue: (value: number) => string,
): ReactNode {
  if (title !== undefined) return title;
  if (status !== "success") return labels.title;
  if (summary.running > 0) {
    return labels.runningHeadline(formatValue(summary.running), formatValue(summary.total));
  }
  if (summary.hasActive) {
    return labels.queuedHeadline(
      formatValue(summary.total - summary.done),
      formatValue(summary.total),
    );
  }
  return labels.completedHeadline(formatValue(summary.done), formatValue(summary.total));
}

function ToggleListButton({
  open,
  labels,
  onToggle,
}: {
  open: boolean;
  labels: AiSubagentsLabels;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={open}
      aria-label={open ? labels.collapseList : labels.expandList}
      className={cn(
        "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
        SUBAGENT_FOCUS_RING,
      )}
    >
      <ChevronDown
        aria-hidden="true"
        className={cn(
          "size-3.5 transition-transform duration-(--ui-duration-normal)",
          open && "rotate-180",
        )}
      />
    </button>
  );
}

function StopAllButton({ label, onStopAll }: { label: string; onStopAll: () => void }) {
  return (
    <button
      type="button"
      onClick={onStopAll}
      className={cn(
        "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-md border border-solid border-border/85 bg-background px-2 text-[11px] font-medium text-foreground transition-colors hover:border-destructive/40 hover:bg-destructive/8 hover:text-destructive dark:border-white/12 dark:bg-white/[0.05]",
        SUBAGENT_FOCUS_RING,
      )}
    >
      <Square className="size-2 fill-current" aria-hidden="true" />
      {label}
    </button>
  );
}

function HeaderRightControls(p: {
  elapsed?: string;
  open: boolean;
  canToggle: boolean;
  showStopAll: boolean;
  labels: AiSubagentsLabels;
  onToggleOpen: () => void;
  onStopAll?: () => void;
}) {
  return (
    <div className="flex items-center gap-1.5 text-xs">
      {p.elapsed ? (
        <span className="font-mono text-[11px] text-muted-foreground tabular-nums">
          {p.elapsed}
        </span>
      ) : null}
      {p.canToggle ? (
        <ToggleListButton open={p.open} labels={p.labels} onToggle={p.onToggleOpen} />
      ) : null}
      {p.showStopAll && p.onStopAll ? (
        <StopAllButton label={p.labels.stopAll} onStopAll={p.onStopAll} />
      ) : null}
    </div>
  );
}

interface SubagentsHeaderProps {
  title?: ReactNode;
  status: DataStatus;
  running: number;
  done: number;
  total: number;
  hasActive: boolean;
  elapsed?: string;
  open: boolean;
  cardMode: boolean;
  labels: AiSubagentsLabels;
  formatValue: (value: number) => string;
  onToggleOpen: () => void;
  onStopAll?: () => void;
}

function HeaderLeftStatus({
  working,
  headline,
  badgeText,
}: {
  working: boolean;
  headline: ReactNode;
  badgeText: string | null;
}) {
  return (
    <div className="flex items-center gap-2 text-xs">
      <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
        <ThinkingOrb
          size={18}
          variant="minimal"
          state={working ? "working" : "breathing"}
          speed={working ? 1.15 : 0.35}
          paused={!working}
        />
      </span>
      <span className="font-medium text-foreground">{headline}</span>
      {badgeText ? (
        <span className="rounded-full bg-muted px-2 py-0.5 font-mono text-[10.5px] text-muted-foreground tabular-nums dark:bg-white/[0.07]">
          {badgeText}
        </span>
      ) : null}
    </div>
  );
}

function computeProgressPct(isSuccess: boolean, done: number, running: number, total: number) {
  if (!isSuccess || total <= 0) return 0;
  return Math.min(100, Math.round(((done + running * 0.35) / total) * 100));
}

function SubagentsHeader(p: SubagentsHeaderProps) {
  const isSuccess = p.status === "success";
  const pct = computeProgressPct(isSuccess, p.done, p.running, p.total);
  const working = p.status === "loading" || (isSuccess && p.running > 0);
  const headline = resolveHeadline(
    p.title,
    p.status,
    { running: p.running, done: p.done, total: p.total, hasActive: p.hasActive },
    p.labels,
    p.formatValue,
  );
  const badgeText = isSuccess
    ? p.labels.completedBadge(p.formatValue(p.done), p.formatValue(p.total))
    : null;
  return (
    <div
      data-slot="ai-subagents-header"
      className={cn(
        "relative flex flex-wrap items-center justify-between gap-2 border-b border-solid border-border/75 dark:border-white/10",
        p.cardMode ? "bg-muted/25 px-4 py-3 dark:bg-white/[0.02]" : "pb-2.5",
      )}
    >
      <HeaderLeftStatus working={working} headline={headline} badgeText={badgeText} />
      <HeaderRightControls
        elapsed={isSuccess ? p.elapsed : undefined}
        open={p.open}
        canToggle={isSuccess}
        showStopAll={isSuccess && p.hasActive}
        labels={p.labels}
        onToggleOpen={p.onToggleOpen}
        onStopAll={p.onStopAll}
      />
      <span
        aria-hidden="true"
        style={{ width: `${pct}%` }}
        className="pointer-events-none absolute bottom-0 left-0 h-[1.5px] bg-foreground/35 transition-[width] duration-(--ui-duration-normal) dark:bg-white/35"
      />
    </div>
  );
}
const DEFAULT_AI_SUBAGENTS_LABELS: AiSubagentsLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "并行子代理",
  runningHeadline: (running) => `正在运行 ${running} 个子代理`,
  queuedHeadline: (remaining) => `队列中有 ${remaining} 个子代理`,
  completedHeadline: (done, total) => `已完成 ${done} / ${total} 个子代理`,
  completedBadge: (done, total) => `已完成 ${done} / ${total}`,
  expandList: "展开子代理列表",
  collapseList: "折叠子代理列表",
  stopAll: "全部停止",
  stopAgent: (task) => `停止子代理 ${task}`,
  expandAgent: (task) => `展开子代理 ${task}`,
  collapseAgent: (task) => `收起子代理 ${task}`,
  toolUses: (count) => `${count} 次工具调用`,
  stepDone: "完成",
  stepRunning: "进行中",
};

const defaultFormatSubagentNumber = (value: number): string => String(value);

const summarizeSubagents = (list: readonly AiSubagentItem[]) => {
  const running = list.filter((agent) => agent.status === "running").length;
  const done = list.filter((agent) => agent.status === "completed").length;
  const hasActive = list.some((agent) => agent.status === "running" || agent.status === "queued");
  return { running, done, total: list.length, hasActive };
};
function StatusOrb({ status }: { status: AiSubagentStatus }) {
  if (status === "running") {
    return (
      <span
        aria-hidden="true"
        className="relative mt-1 inline-flex size-4 shrink-0 items-center justify-center"
      >
        <span className="absolute size-3 animate-ping rounded-full bg-emerald-500/25 motion-reduce:hidden" />
        <span className="relative size-2 rounded-full bg-emerald-500" />
      </span>
    );
  }
  if (status === "queued") {
    return (
      <span
        aria-hidden="true"
        className="mt-1 inline-flex size-4 shrink-0 items-center justify-center"
      >
        <span className="size-3 rounded-full border border-dashed border-muted-foreground/60" />
      </span>
    );
  }
  const badge =
    status === "completed"
      ? {
          cls: "bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/18 dark:text-emerald-400",
          icon: <Check className="size-2.5 stroke-[2.5]" />,
        }
      : status === "failed"
        ? {
            cls: "bg-destructive/12 text-destructive",
            icon: <X className="size-2.5 stroke-[2.5]" />,
          }
        : { cls: "text-muted-foreground", icon: <CircleSlash2 className="size-3.5" /> };
  return (
    <span
      aria-hidden="true"
      className={cn(
        "mt-0.5 inline-flex size-4 shrink-0 items-center justify-center rounded-full",
        badge.cls,
      )}
    >
      {badge.icon}
    </span>
  );
}

function SubagentDetails({ agent, labels }: { agent: AiSubagentItem; labels: AiSubagentsLabels }) {
  if (!agent.steps?.length && !agent.summary) return null;
  return (
    <div
      data-slot="ai-subagents-details"
      className="mt-2.5 ml-[7.5px] space-y-2 border-l border-solid border-border/80 pl-4 text-xs dark:border-white/10"
    >
      {agent.steps?.map((step) => (
        <div key={step.id} className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span
                aria-hidden="true"
                className={cn(
                  "inline-flex size-1.5 shrink-0 rounded-full",
                  step.status === "done"
                    ? "bg-emerald-500/80"
                    : "animate-pulse bg-foreground/60 motion-reduce:animate-none",
                )}
              />
              <p className="m-0 font-mono text-[11.5px] font-medium text-foreground/90">
                {step.label}
              </p>
            </div>
            {step.detail ? (
              <p className="m-0 mt-0.5 pl-3 text-[11.5px] leading-relaxed text-muted-foreground">
                {step.detail}
              </p>
            ) : null}
          </div>
          <span className="shrink-0 text-[10.5px] text-muted-foreground">
            {step.status === "done" ? labels.stepDone : labels.stepRunning}
          </span>
        </div>
      ))}
      {agent.summary ? (
        <p className="m-0 rounded-lg bg-muted/45 px-2.5 py-1.5 text-[11.5px] leading-relaxed text-muted-foreground dark:bg-white/[0.04]">
          {agent.summary}
        </p>
      ) : null}
    </div>
  );
}

interface SubagentRowButtonsProps {
  task: string;
  hasDetails: boolean;
  canStop: boolean;
  expanded: boolean;
  labels: AiSubagentsLabels;
  onToggle: () => void;
  onStop?: () => void;
}

function SubagentRowButtons({
  task,
  hasDetails,
  canStop,
  expanded,
  labels,
  onToggle,
  onStop,
}: SubagentRowButtonsProps) {
  return (
    <>
      {hasDetails ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-label={expanded ? labels.collapseAgent(task) : labels.expandAgent(task)}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground",
            SUBAGENT_FOCUS_RING,
          )}
        >
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-normal)",
              expanded && "rotate-180",
            )}
          />
        </button>
      ) : null}
      {canStop && onStop ? (
        <button
          type="button"
          onClick={onStop}
          aria-label={labels.stopAgent(task)}
          className={cn(
            "inline-flex size-6 cursor-pointer items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive",
            SUBAGENT_FOCUS_RING,
          )}
        >
          <Square className="size-2.5 fill-current" />
        </button>
      ) : null}
    </>
  );
}

function SubagentRowInfo({ agent }: { agent: AiSubagentItem }) {
  return (
    <div className="flex min-w-0 flex-1 items-start gap-2.5">
      <StatusOrb status={agent.status} />
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-1.5 text-[13px] leading-snug">
          <span className="rounded bg-secondary/90 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground/80 dark:bg-white/10">
            {agent.role}
          </span>
          <span className="font-medium text-foreground">{agent.task}</span>
        </div>
        <div className="mt-1 flex items-center gap-2 text-xs text-muted-foreground">
          <span className="truncate">{agent.activity}</span>
          {agent.duration ? (
            <span className="shrink-0 font-mono text-[10.5px] tabular-nums opacity-75">
              · {agent.duration}
            </span>
          ) : null}
        </div>
      </div>
    </div>
  );
}

interface SubagentRowProps {
  agent: AiSubagentItem;
  expanded: boolean;
  labels: AiSubagentsLabels;
  formatValue: (value: number) => string;
  onToggle: () => void;
  onStop?: () => void;
}

function SubagentRow({ agent, expanded, labels, formatValue, onToggle, onStop }: SubagentRowProps) {
  const canStop = agent.status === "running" || agent.status === "queued";
  const hasDetails = Boolean(agent.steps?.length || agent.summary);

  return (
    <div
      data-slot="ai-subagents-row"
      data-agent-status={agent.status}
      className="rounded-xl px-2.5 py-2.5 transition-colors hover:bg-muted/35 dark:hover:bg-white/[0.03]"
    >
      <div className="flex items-start justify-between gap-3">
        <SubagentRowInfo agent={agent} />
        <div className="flex shrink-0 items-center gap-1.5 pt-0.5">
          {agent.toolUses ? (
            <span className="hidden font-mono text-[10.5px] text-muted-foreground tabular-nums sm:inline">
              {labels.toolUses(formatValue(agent.toolUses))}
            </span>
          ) : null}
          <span className="rounded-md border border-solid border-border/80 bg-muted/50 px-1.5 py-0.5 font-mono text-[10.5px] font-medium text-foreground/85 dark:border-white/10 dark:bg-white/[0.06]">
            {agent.model}
          </span>
          <SubagentRowButtons
            task={agent.task}
            hasDetails={hasDetails}
            canStop={canStop}
            expanded={expanded}
            labels={labels}
            onToggle={onToggle}
            onStop={onStop}
          />
        </div>
      </div>
      {expanded ? <SubagentDetails agent={agent} labels={labels} /> : null}
    </div>
  );
}
const EMPTY_LIST: AiSubagentsData = [];

function nativeDivProps<TSource>(props: AiSubagentsProps<TSource>) {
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
    elapsed: _elapsed,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    expandedIds: _expandedIds,
    defaultExpandedIds: _defaultExpandedIds,
    onExpandedIdsChange: _onExpandedIdsChange,
    variant: _variant,
    formatValue: _formatValue,
    labels: _labels,
    onStopAgent: _onStopAgent,
    onStopAll: _onStopAll,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useControlled<T>(value: T | undefined, defaultValue: T, onChange?: (next: T) => void) {
  const [inner, setInner] = useState(defaultValue);
  const current = value ?? inner;
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
}

function useSubagentsExpansion(props: AiSubagentsBaseProps) {
  const [open, setOpen] = useControlled(props.open, props.defaultOpen ?? true, props.onOpenChange);
  const [expandedIds, setExpandedIds] = useControlled<readonly string[]>(
    props.expandedIds,
    props.defaultExpandedIds ?? [],
    (next) => props.onExpandedIdsChange?.([...next]),
  );
  const expandedSet = useMemo(() => new Set(expandedIds), [expandedIds]);
  const toggleRow = (id: string) => {
    const next = expandedSet.has(id)
      ? expandedIds.filter((item) => item !== id)
      : [...expandedIds, id];
    setExpandedIds(next);
  };
  return { open, setOpen, expandedSet, toggleRow };
}

function SubagentsList(p: {
  list: AiSubagentsData;
  cardMode: boolean;
  expandedSet: ReadonlySet<string>;
  labels: AiSubagentsLabels;
  formatValue: (value: number) => string;
  onToggleRow: (id: string) => void;
  onStopAgent?: (agentId: string, agent: AiSubagentItem) => void;
}) {
  return (
    <div
      data-slot="ai-subagents-list"
      className={cn("flex flex-col gap-0.5", p.cardMode ? "p-2" : "pt-1.5")}
    >
      {p.list.map((agent) => (
        <SubagentRow
          key={agent.id}
          agent={agent}
          expanded={p.expandedSet.has(agent.id)}
          labels={p.labels}
          formatValue={p.formatValue}
          onToggle={() => p.onToggleRow(agent.id)}
          onStop={p.onStopAgent ? () => p.onStopAgent?.(agent.id, agent) : undefined}
        />
      ))}
    </div>
  );
}

function SubagentsBody({
  props,
  list,
  status,
  open,
  cardMode,
  expandedSet,
  labels,
  formatValue,
  onToggleRow,
}: {
  props: AiSubagentsBaseProps;
  list: AiSubagentsData;
  status: DataStatus;
  open: boolean;
  cardMode: boolean;
  expandedSet: ReadonlySet<string>;
  labels: AiSubagentsLabels;
  formatValue: (value: number) => string;
  onToggleRow: (id: string) => void;
}) {
  return (
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState}
      errorState={props.errorState}
      labels={labels}
    >
      {open ? (
        <SubagentsList
          list={list}
          cardMode={cardMode}
          expandedSet={expandedSet}
          labels={labels}
          formatValue={formatValue}
          onToggleRow={onToggleRow}
          onStopAgent={props.onStopAgent}
        />
      ) : null}
    </DataState>
  );
}

export function AiSubagents<TSource = AiSubagentsData>(props: AiSubagentsProps<TSource>) {
  const list = useAdaptedData(props) ?? EMPTY_LIST;
  const status: DataStatus = resolveDataStatus(props.status, list.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_SUBAGENTS_LABELS, ...props.labels }),
    [props.labels],
  );
  const formatValue = props.formatValue ?? defaultFormatSubagentNumber;
  const variant = props.variant ?? "card";
  const cardMode = variant === "card";
  const { open, setOpen, expandedSet, toggleRow } = useSubagentsExpansion(props);
  const summary = useMemo(() => summarizeSubagents(list), [list]);

  return (
    <div
      data-slot="ai-subagents"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(aiSubagentsContainerVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      <SubagentsHeader
        title={props.title}
        status={status}
        {...summary}
        elapsed={props.elapsed}
        open={open}
        cardMode={cardMode}
        labels={labels}
        formatValue={formatValue}
        onToggleOpen={() => setOpen(!open)}
        onStopAll={props.onStopAll}
      />
      <SubagentsBody
        props={props}
        list={list}
        status={status}
        open={open}
        cardMode={cardMode}
        expandedSet={expandedSet}
        labels={labels}
        formatValue={formatValue}
        onToggleRow={toggleRow}
      />
    </div>
  );
}
