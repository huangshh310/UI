// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AgentInbox：按「需要你 / 运行中 / 已完成」分栏的智能体任务收件箱。
 * 卡片可展开最近步骤；批准或拒绝先显示确认徽标，再以滑入动画移入已完成，重试移回运行中。
 */

import { useLiveNow } from "@/components/ui/live-clock";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  ChevronDown,
  CircleSlash,
  Columns3,
  List,
  RotateCw,
  Search,
  Wrench,
} from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useId, useRef, useState } from "react";

export const agentInboxVariants = cva(
  "@container flex w-full flex-col gap-4 rounded-2xl border border-solid border-border/70 bg-secondary/40 p-4 font-sans text-foreground dark:border-white/8 dark:bg-white/[0.03]",
);

export interface AgentInboxStatusMeta {
  /** 列名（中文） */
  label: string;
  /** 状态圆点 */
  dot: string;
  /** 状态徽章 */
  chip: string;
  /** 像素星号颜色 */
  sparkle: string;
}

export const AGENT_INBOX_STATUS_META: Record<AgentInboxStatus, AgentInboxStatusMeta> = {
  "needs-you": {
    label: "需要你",
    dot: "bg-violet-500",
    chip: "bg-violet-500/12 text-violet-800 dark:bg-violet-500/15 dark:text-violet-200",
    sparkle: "text-violet-500",
  },
  running: {
    label: "运行中",
    dot: "bg-sky-500",
    chip: "bg-sky-500/12 text-sky-800 dark:bg-sky-500/15 dark:text-sky-200",
    sparkle: "text-sky-500",
  },
  done: {
    label: "已完成",
    dot: "bg-emerald-500",
    chip: "bg-emerald-500/12 text-emerald-800 dark:bg-emerald-500/15 dark:text-emerald-200",
    sparkle: "text-emerald-500",
  },
};

/** 卡片进出动画与确认徽标的 keyframes，组件内联一次 */
export const AGENT_INBOX_STYLE_ID = "agent-inbox-keyframes";

export const AGENT_INBOX_CSS = `
@keyframes agent-inbox-slide-in {
  from { opacity: 0; transform: translateY(10px) scale(0.98); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}
@keyframes agent-inbox-pop {
  0% { opacity: 0; transform: scale(0.6); }
  60% { opacity: 1; transform: scale(1.08); }
  100% { opacity: 1; transform: scale(1); }
}
@keyframes agent-inbox-dot {
  0%, 100% { opacity: 0.15; }
  50% { opacity: 1; }
}
.agent-inbox-enter { animation: agent-inbox-slide-in 320ms cubic-bezier(0.2, 0.8, 0.3, 1) both; }
.agent-inbox-confirm { animation: agent-inbox-pop 280ms ease-out both; }
.agent-inbox-live-dot { animation: agent-inbox-dot 1.2s ease-in-out infinite; }
@media (prefers-reduced-motion: reduce) {
  .agent-inbox-enter, .agent-inbox-confirm, .agent-inbox-live-dot { animation: none; }
}
`;

export const AGENT_INBOX_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";
/** 任务所处阶段 */
export type AgentInboxStatus = "needs-you" | "running" | "done";

/** 视图形态 */
export type AgentInboxView = "board" | "list";

/** 最近步骤：字符串或带时间的对象 */
export type AgentInboxStep = string | { label: string; time?: string };

/** 单条任务 */
export interface AgentInboxTask {
  /** 稳定标识 */
  id: string;
  /** 任务标题 */
  title: string;
  /** 一两句描述 */
  description?: string;
  /** 当前阶段 */
  status: AgentInboxStatus;
  /** 执行代理名称 */
  agent?: string;
  /** 已运行时长或完成时间；有 startedAt 的运行中任务会被实时时长覆盖 */
  elapsed?: string;
  /** 开始时间（毫秒时间戳）；运行中任务据此每秒递增实时时长 */
  startedAt?: number;
  /** 来源，例如「来自 Slack」 */
  source?: string;
  /** 使用的工具数量 */
  tools?: number;
  /** 最近步骤，展开后显示 */
  steps?: AgentInboxStep[];
  /** 驱动任务的模型名，例如「Opus 5.5」 */
  model?: string;
  /** 模型品牌图标节点，展开后与模型名一起显示 */
  modelIcon?: ReactNode;
  /** 任务失败待处理：指标行显示失败标记，可重试 */
  failed?: boolean;
}

export interface AgentInboxProps extends Omit<ComponentProps<"section">, "title"> {
  /** 任务列表 */
  tasks: AgentInboxTask[];
  /** 面板标题，默认「智能体收件箱」 */
  title?: string;
  /** 面包屑前缀，默认「Agents」 */
  crumb?: string;
  /** 受控视图 */
  view?: AgentInboxView;
  /** 非受控初始视图，默认 board */
  defaultView?: AgentInboxView;
  /** 视图切换时触发 */
  onViewChange?: (view: AgentInboxView) => void;
  /** 批准「需要你」的任务 */
  onApprove?: (id: string) => void;
  /** 拒绝「需要你」的任务 */
  onReject?: (id: string) => void;
  /** 重试任务 */
  onRetry?: (id: string) => void;
  /** 打开任务详情 */
  onOpen?: (id: string) => void;
}
const stepText = (step: AgentInboxStep) => (typeof step === "string" ? step : step.label);
const stepTime = (step: AgentInboxStep) => (typeof step === "string" ? undefined : step.time);

const STEP_BUTTON =
  "inline-flex h-7 cursor-pointer items-center gap-1 rounded-lg px-2 text-[11px] font-medium transition-colors";

const outline = `${STEP_BUTTON} border border-solid border-border bg-card px-2.5 text-foreground hover:bg-accent dark:border-white/10`;
const quiet = `${STEP_BUTTON} border-0 bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground`;
const primary = `${STEP_BUTTON} border border-solid border-transparent bg-foreground px-3 text-background hover:bg-foreground/88`;

const StepTimeline = ({ steps }: { steps: AgentInboxStep[] }) => (
  <ol className="m-0 mt-1.5 flex list-none flex-col p-0">
    {steps.map((step, index) => (
      <li
        key={index}
        className="flex items-start justify-between gap-3 border-b border-solid border-border/40 py-1.5 text-[11px] leading-snug last:border-b-0 dark:border-white/6"
      >
        <span className="flex min-w-0 items-start gap-2 text-foreground/85">
          <span
            aria-hidden="true"
            className="mt-[5px] size-1 shrink-0 rounded-full bg-muted-foreground/50"
          />
          <span className="min-w-0">{stepText(step)}</span>
        </span>
        {stepTime(step) && (
          <span className="shrink-0 font-mono text-[10px] text-muted-foreground/80 tabular-nums">
            {stepTime(step)}
          </span>
        )}
      </li>
    ))}
  </ol>
);

const NeedsYouActions = ({
  failed,
  onApprove,
  onReject,
  onRetry,
}: {
  failed?: boolean;
  onApprove: () => void;
  onReject: () => void;
  onRetry: () => void;
}) => (
  <>
    <button type="button" onClick={onReject} className={cn(outline, AGENT_INBOX_FOCUS_RING)}>
      拒绝
    </button>
    {failed && (
      <button type="button" onClick={onRetry} className={cn(quiet, AGENT_INBOX_FOCUS_RING)}>
        重试
      </button>
    )}
    <button type="button" onClick={onApprove} className={cn(primary, AGENT_INBOX_FOCUS_RING)}>
      <Check aria-hidden="true" className="size-3.5" />
      批准
    </button>
  </>
);

const ProgressActions = ({
  retryable,
  onRetry,
  onOpen,
}: {
  retryable: boolean;
  onRetry: () => void;
  onOpen: () => void;
}) => (
  <>
    {retryable && (
      <button type="button" onClick={onRetry} className={cn(quiet, AGENT_INBOX_FOCUS_RING)}>
        重试
      </button>
    )}
    <button type="button" onClick={onOpen} className={cn(quiet, AGENT_INBOX_FOCUS_RING)}>
      <ArrowUpRight aria-hidden="true" className="size-3.5" />
      打开
    </button>
  </>
);

const ExpandedSection = ({
  task,
  onApprove,
  onReject,
  onRetry,
  onOpen,
}: {
  task: AgentInboxTask;
  onApprove: () => void;
  onReject: () => void;
  onRetry: () => void;
  onOpen: () => void;
}) => {
  const steps = task.steps ?? [];
  const needsYou = task.status === "needs-you";
  return (
    <div className="mt-3 border-t border-solid border-border/60 pt-2.5 dark:border-white/8">
      {task.model && (
        <p className="m-0 inline-flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground/90">
          {task.modelIcon}
          {task.model}
        </p>
      )}
      {steps.length > 0 && <StepTimeline steps={steps} />}
      <div className="mt-2 flex items-center justify-end gap-1.5">
        {needsYou ? (
          <NeedsYouActions
            failed={task.failed}
            onApprove={onApprove}
            onReject={onReject}
            onRetry={onRetry}
          />
        ) : (
          <ProgressActions
            retryable={task.status === "running" || task.failed === true}
            onRetry={onRetry}
            onOpen={onOpen}
          />
        )}
      </div>
    </div>
  );
};

/** 批准 / 拒绝后的短暂确认徽标 */
const ConfirmOverlay = ({ kind }: { kind: "approve" | "reject" }) => (
  <div
    aria-hidden="true"
    className="absolute inset-0 z-10 flex items-center justify-center rounded-xl bg-card/70 backdrop-blur-[1px]"
  >
    <span
      className={cn(
        "agent-inbox-confirm inline-flex size-9 items-center justify-center rounded-full text-white",
        kind === "approve" ? "bg-emerald-500" : "bg-muted-foreground/80",
      )}
    >
      {kind === "approve" ? (
        <Check className="size-4.5" strokeWidth={3} />
      ) : (
        <CircleSlash className="size-4.5" strokeWidth={2.5} />
      )}
    </span>
  </div>
);
/**
 * 像素风格的四芒星：用阶梯方块拼出的迷你 sparkle，作为面板的装饰状态标记。
 */
const PixelSparkle = ({ className, size = 14 }: { className?: string; size?: number }) => (
  <svg
    aria-hidden="true"
    width={size}
    height={size}
    viewBox="0 0 16 16"
    fill="currentColor"
    className={cn("shrink-0", className)}
  >
    <path d="M7 0h2v3h3v2h2v2h-2v2h3v2h-2v2h-2v3H7v-3H5v-2H3v-2H0V7h2V5h2V3h3V0z" />
    <path opacity="0.45" d="M7 5h2v2h2v2H9v2H7V9H5V7h2V5z" fill="#fff" />
  </svg>
);

const StatusChip = ({ status }: { status: AgentInboxStatus }) => {
  const meta = AGENT_INBOX_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none",
        meta.chip,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
      {meta.label}
    </span>
  );
};

/** 运行中描述末尾的三点脉冲省略号 */
const LiveEllipsis = () => (
  <span aria-hidden="true" className="ml-0.5 inline-flex items-end gap-px">
    {[0, 1, 2].map((index) => (
      <span
        key={index}
        className="agent-inbox-live-dot inline-block size-0.5 rounded-full bg-current"
        style={{ animationDelay: `${index * 200}ms` }}
      />
    ))}
  </span>
);

const MetricDivider = () => (
  <span aria-hidden="true" className="h-3 w-px shrink-0 bg-border/70 dark:bg-white/10" />
);

const TaskMeta = ({ task }: { task: AgentInboxTask }) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
    {task.failed ? (
      <span className="inline-flex items-center gap-1 font-medium text-red-600 dark:text-red-400">
        <AlertCircle aria-hidden="true" className="size-3.5 fill-red-600 text-white" />
        失败
      </span>
    ) : task.elapsed ? (
      <span className="inline-flex items-center gap-1 tabular-nums">
        {task.status === "done" ? (
          <span aria-hidden="true" className="size-2 rounded-full bg-emerald-500" />
        ) : (
          <RotateCw
            aria-hidden="true"
            className={cn(
              "size-3.5",
              task.status === "running" && "text-sky-500 motion-safe:animate-spin",
            )}
            style={task.status === "running" ? { animationDuration: "3s" } : undefined}
          />
        )}
        <span className="font-mono tabular-nums">{task.elapsed}</span>
      </span>
    ) : null}
    {task.steps && task.steps.length > 0 && (
      <>
        <MetricDivider />
        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
          <Search aria-hidden="true" className="size-3.5" />
          {task.steps.length}
        </span>
      </>
    )}
    {typeof task.tools === "number" && (
      <>
        <MetricDivider />
        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
          <Wrench aria-hidden="true" className="size-3.5" />
          {task.tools}
        </span>
      </>
    )}
  </div>
);

interface AgentInboxCardProps {
  task: AgentInboxTask;
  showStatus: boolean;
  expanded: boolean;
  entering: boolean;
  confirming?: "approve" | "reject";
  onToggleSteps: () => void;
  onApprove: () => void;
  onReject: () => void;
  onRetry: () => void;
  onOpen: () => void;
}

const CARD_CLASS =
  "relative flex w-full flex-col rounded-xl border border-solid border-border/80 bg-card p-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-shadow hover:shadow-sm dark:border-white/10 dark:shadow-none dark:hover:shadow-sm";

/** 展开/收起 chevron：卡片区按钮内的视觉提示，读屏由宿主按钮的 aria-expanded 表达 */
const ExpandButton = ({ expanded }: { expanded: boolean }) => (
  <span
    aria-hidden="true"
    className={cn(
      "inline-flex size-6 items-center justify-center rounded-md text-muted-foreground transition-colors group-hover:bg-accent group-hover:text-foreground",
    )}
  >
    <ChevronDown
      className={cn(
        "size-3.5 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
        expanded && "rotate-180",
      )}
    />
  </span>
);

const CardTitleRow = ({
  task,
  sparkleClass,
  trailing,
}: {
  task: AgentInboxTask;
  sparkleClass: string;
  trailing: React.ReactNode;
}) => (
  <div className="flex items-start justify-between gap-2">
    <div className="flex min-w-0 items-start gap-1.5">
      <PixelSparkle className={cn("mt-0.5", task.failed ? "text-red-500" : sparkleClass)} />
      <p className="m-0 min-w-0 text-[13px] font-semibold leading-snug text-foreground">
        {task.title}
      </p>
    </div>
    <div className="flex shrink-0 items-center gap-1">{trailing}</div>
  </div>
);

const CardDescription = ({ task }: { task: AgentInboxTask }) => {
  if (!task.description) return null;
  return (
    <p className="m-0 mt-1.5 line-clamp-2 text-xs leading-relaxed text-muted-foreground">
      {task.description}
      {task.status === "running" && <LiveEllipsis />}
    </p>
  );
};

/** 展开区容器：grid-rows 过渡完成高度动画，收起时 inert 不可聚焦 */
const ExpandedCollapse = ({
  expanded,
  task,
  onApprove,
  onReject,
  onRetry,
  onOpen,
}: {
  expanded: boolean;
  task: AgentInboxTask;
  onApprove: () => void;
  onReject: () => void;
  onRetry: () => void;
  onOpen: () => void;
}) => (
  <div
    className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) motion-reduce:transition-none"
    style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" inert={!expanded}>
      <ExpandedSection
        task={task}
        onApprove={onApprove}
        onReject={onReject}
        onRetry={onRetry}
        onOpen={onOpen}
      />
    </div>
  </div>
);

interface CardBodyProps extends Omit<AgentInboxCardProps, "entering" | "confirming"> {
  expandable: boolean;
}

/** 卡片正文：标题、描述、指标行与展开区。点击语义由外层容器决定。 */
const CardBody = (p: CardBodyProps) => {
  const meta = AGENT_INBOX_STATUS_META[p.task.status];
  return (
    <>
      <CardTitleRow
        task={p.task}
        sparkleClass={meta.sparkle}
        trailing={
          <>
            {p.showStatus && <StatusChip status={p.task.status} />}
            {p.expandable && <ExpandButton expanded={p.expanded} />}
          </>
        }
      />
      <CardDescription task={p.task} />
      <div className="mt-2.5">
        <TaskMeta task={p.task} />
      </div>
    </>
  );
};

/** 可展开卡片：上部内容区是整块原生展开按钮，操作按钮置于下方展开区外互不嵌套 */
const ExpandableCard = (p: AgentInboxCardProps) => {
  return (
    <article
      data-slot="agent-inbox-task"
      data-status={p.task.status}
      className={cn(CARD_CLASS, p.entering && "agent-inbox-enter")}
    >
      {p.confirming && <ConfirmOverlay kind={p.confirming} />}
      <button
        type="button"
        aria-expanded={p.expanded}
        onClick={p.onToggleSteps}
        className={cn(
          "group flex w-full cursor-pointer flex-col rounded-lg border-0 bg-transparent p-0 text-left",
          AGENT_INBOX_FOCUS_RING,
        )}
      >
        <CardBody {...p} expandable />
      </button>
      <ExpandedCollapse
        expanded={p.expanded}
        task={p.task}
        onApprove={p.onApprove}
        onReject={p.onReject}
        onRetry={p.onRetry}
        onOpen={p.onOpen}
      />
    </article>
  );
};

const AgentInboxCard = (p: AgentInboxCardProps) => {
  const expandable = p.task.status !== "done";
  if (expandable) return <ExpandableCard {...p} />;
  return (
    <article
      data-slot="agent-inbox-task"
      data-status={p.task.status}
      className={cn(CARD_CLASS, p.entering && "agent-inbox-enter")}
    >
      {p.confirming && <ConfirmOverlay kind={p.confirming} />}
      <CardBody {...p} expandable={false} />
    </article>
  );
};

/** 卡片操作以任务 id 为参数，由上层统一绑定状态迁移 */
const ViewToggle = ({
  view,
  onChange,
}: {
  view: AgentInboxView;
  onChange: (view: AgentInboxView) => void;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 分段切换是 WAI-ARIA group；fieldset 会引入错误的表单联想
    role="group"
    aria-label="视图"
    className="inline-flex items-center rounded-full border border-solid border-border/60 bg-muted/70 p-1 dark:border-white/8"
  >
    {(
      [
        { id: "board", label: "看板", icon: Columns3 },
        { id: "list", label: "列表", icon: List },
      ] as const
    ).map((item) => {
      const Icon = item.icon;
      const active = item.id === view;
      return (
        <button
          key={item.id}
          type="button"
          aria-label={item.label}
          aria-pressed={active}
          onClick={() => onChange(item.id)}
          className={cn(
            "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-full border-0 px-2.5 text-[11px] font-medium transition-all duration-(--ui-duration-fast) motion-reduce:transition-none",
            active
              ? "bg-card text-foreground shadow-sm"
              : "bg-transparent text-muted-foreground hover:text-foreground",
            AGENT_INBOX_FOCUS_RING,
          )}
        >
          <Icon aria-hidden="true" className="size-3.5" />
          {item.label}
        </button>
      );
    })}
  </div>
);

const AgentInboxHeader = ({
  title,
  crumb,
  view,
  onViewChange,
}: {
  title: string;
  crumb: string;
  view: AgentInboxView;
  onViewChange: (view: AgentInboxView) => void;
}) => (
  <header className="flex flex-wrap items-center justify-between gap-2 px-1">
    <h2 className="m-0 flex min-w-0 items-baseline gap-1.5 text-sm tracking-tight">
      <span className="shrink-0 font-normal text-muted-foreground">{crumb}</span>
      <span aria-hidden="true" className="shrink-0 font-normal text-muted-foreground/70">
        /
      </span>
      <span className="truncate font-medium text-foreground">{title}</span>
    </h2>
    <ViewToggle view={view} onChange={onViewChange} />
  </header>
);

const STATUS_ORDER: AgentInboxStatus[] = ["needs-you", "running", "done"];

interface TaskListProps {
  tasks: AgentInboxTask[];
  expandedIds: string[];
  enteringIds: string[];
  confirming: Record<string, "approve" | "reject">;
  actions: AgentInboxActions;
}

const TaskCardItem = ({
  task,
  showStatus,
  expandedIds,
  enteringIds,
  confirming,
  actions,
}: {
  task: AgentInboxTask;
  showStatus: boolean;
} & Omit<TaskListProps, "tasks">) => (
  <AgentInboxCard
    task={task}
    showStatus={showStatus}
    expanded={expandedIds.includes(task.id)}
    entering={enteringIds.includes(task.id)}
    confirming={confirming[task.id]}
    onToggleSteps={() => actions.onToggleSteps(task.id)}
    onApprove={() => actions.onApprove(task.id)}
    onReject={() => actions.onReject(task.id)}
    onRetry={() => actions.onRetry(task.id)}
    onOpen={() => actions.onOpen(task.id)}
  />
);

const AgentInboxBoard = (props: TaskListProps) => (
  <div className="grid grid-cols-1 gap-3 @2xl:grid-cols-3">
    {STATUS_ORDER.map((status) => {
      const columnTasks = props.tasks.filter((task) => task.status === status);
      return (
        <AgentInboxColumn key={status} status={status} count={columnTasks.length}>
          {columnTasks.length === 0 ? (
            <p className="m-0 rounded-xl border border-dashed border-border/70 px-3 py-4 text-center text-[11px] text-muted-foreground dark:border-white/10">
              暂无任务
            </p>
          ) : (
            columnTasks.map((task) => (
              <TaskCardItem key={task.id} task={task} showStatus={false} {...props} />
            ))
          )}
        </AgentInboxColumn>
      );
    })}
  </div>
);

const AgentInboxList = (props: TaskListProps) => (
  <div className="flex flex-col gap-2">
    {props.tasks.map((task) => (
      <TaskCardItem key={task.id} task={task} showStatus {...props} />
    ))}
  </div>
);

const AgentInboxColumn = ({
  status,
  count,
  children,
}: {
  status: AgentInboxStatus;
  count: number;
  children: ReactNode;
}) => {
  const landmarkId = useId();
  const meta = AGENT_INBOX_STATUS_META[status];
  return (
    <section
      aria-label={`${meta.label} ${landmarkId}`}
      className="flex min-w-0 flex-col gap-2.5 rounded-xl bg-muted/45 p-2.5 dark:bg-white/[0.04]"
    >
      <header className="relative flex items-center justify-between px-1.5 pt-0.5">
        <PixelSparkle size={11} className={meta.sparkle} />
        <span className="absolute left-1/2 -translate-x-1/2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
          {meta.label}
        </span>
        <span className="rounded-full bg-card px-1.5 py-0.5 font-mono text-[10px] font-medium leading-none text-muted-foreground shadow-sm tabular-nums dark:bg-white/8 dark:shadow-none">
          {count}
        </span>
      </header>
      <div className="flex flex-col gap-3">{children}</div>
    </section>
  );
};
/** 卡片操作以任务 id 为参数，由状态钩子统一绑定状态迁移 */
interface AgentInboxActions {
  onToggleSteps: (id: string) => void;
  onApprove: (id: string) => void;
  onReject: (id: string) => void;
  onRetry: (id: string) => void;
  onOpen: (id: string) => void;
}

interface AgentInboxCallbacks {
  onApprove?: (id: string) => void;
  onReject?: (id: string) => void;
  onRetry?: (id: string) => void;
  onOpen?: (id: string) => void;
}

/** 确认徽标停留时长；之后卡片换栏并播放滑入动画 */
const AGENT_INBOX_CONFIRM_MS = 480;
/** 滑入动画清理时长 */
const AGENT_INBOX_ENTER_MS = 420;

const resolveElapsed = (task: AgentInboxTask, now: number | undefined): string | undefined => {
  if (task.status !== "running" || task.startedAt === undefined || now === undefined) {
    return task.elapsed;
  }
  const total = Math.max(0, Math.floor((now - task.startedAt) / 1000));
  const minutes = Math.floor(total / 60);
  const seconds = total % 60;
  return `${minutes}m ${String(seconds).padStart(2, "0")}s`;
};

/** 定时器池：迁移与确认动画的延迟回调统一注册，卸载时全部清理 */
const useTimerPool = () => {
  const timers = useRef<number[]>([]);
  useEffect(() => {
    const pending = timers.current;
    return () => {
      pending.forEach((id) => clearTimeout(id));
    };
  }, []);
  return (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current = timers.current.filter((item) => item !== id);
      fn();
    }, ms);
    timers.current.push(id);
  };
};

const useInboxActions = ({
  setExpanded,
  migrate,
  confirmThenMove,
  callbacks,
}: {
  setExpanded: React.Dispatch<React.SetStateAction<string[]>>;
  migrate: (id: string, status: AgentInboxStatus) => void;
  confirmThenMove: (id: string, kind: "approve" | "reject", notify?: (id: string) => void) => void;
  callbacks: AgentInboxCallbacks;
}): AgentInboxActions => ({
  onToggleSteps: (id) =>
    setExpanded((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id])),
  onApprove: (id) => confirmThenMove(id, "approve", callbacks.onApprove),
  onReject: (id) => confirmThenMove(id, "reject", callbacks.onReject),
  onRetry: (id) => {
    callbacks.onRetry?.(id);
    migrate(id, "running");
  },
  onOpen: (id) => callbacks.onOpen?.(id),
});

const useAgentInbox = (
  tasks: AgentInboxTask[],
  defaultView: AgentInboxView,
  callbacks: AgentInboxCallbacks,
) => {
  const [statuses, setStatuses] = useState<Record<string, AgentInboxStatus>>({});
  const [expanded, setExpanded] = useState<string[]>([]);
  const [confirming, setConfirming] = useState<Record<string, "approve" | "reject">>({});
  const [entering, setEntering] = useState<string[]>([]);
  const [innerView, setInnerView] = useState<AgentInboxView>(defaultView);
  const schedule = useTimerPool();

  const hasLive = tasks.some(
    (task) => (statuses[task.id] ?? task.status) === "running" && task.startedAt !== undefined,
  );
  const now = useLiveNow(hasLive);

  const resolved = tasks.map((task) => {
    const status = statuses[task.id] ?? task.status;
    return { ...task, status, elapsed: resolveElapsed({ ...task, status }, now) };
  });

  const migrate = (id: string, status: AgentInboxStatus) => {
    setEntering((prev) => (prev.includes(id) ? prev : [...prev, id]));
    setStatuses((prev) => ({ ...prev, [id]: status }));
    schedule(() => setEntering((prev) => prev.filter((item) => item !== id)), AGENT_INBOX_ENTER_MS);
  };

  const confirmThenMove = (
    id: string,
    kind: "approve" | "reject",
    notify?: (id: string) => void,
  ) => {
    notify?.(id);
    setConfirming((prev) => ({ ...prev, [id]: kind }));
    schedule(() => {
      setConfirming((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      migrate(id, "done");
    }, AGENT_INBOX_CONFIRM_MS);
  };

  const actions = useInboxActions({
    setExpanded,
    migrate,
    confirmThenMove,
    callbacks,
  });

  return { resolved, expanded, confirming, entering, actions, innerView, setInnerView };
};
export const AgentInbox = ({
  tasks,
  title = "智能体收件箱",
  crumb = "Agents",
  view,
  defaultView = "board",
  onViewChange,
  onApprove,
  onReject,
  onRetry,
  onOpen,
  className,
  ...props
}: AgentInboxProps) => {
  const landmarkId = useId();
  const state = useAgentInbox(tasks, defaultView, { onApprove, onReject, onRetry, onOpen });
  const activeView = view ?? state.innerView;

  const changeView = (next: AgentInboxView) => {
    if (view === undefined) state.setInnerView(next);
    onViewChange?.(next);
  };

  const listProps = {
    tasks: state.resolved,
    expandedIds: state.expanded,
    enteringIds: state.entering,
    confirming: state.confirming,
    actions: state.actions,
  };

  return (
    <section
      data-slot="agent-inbox"
      aria-label={`${title} ${landmarkId}`}
      className={cn(agentInboxVariants(), className)}
      {...props}
    >
      <style id={AGENT_INBOX_STYLE_ID}>{AGENT_INBOX_CSS}</style>
      <AgentInboxHeader title={title} crumb={crumb} view={activeView} onViewChange={changeView} />
      {activeView === "board" ? (
        <AgentInboxBoard {...listProps} />
      ) : (
        <AgentInboxList {...listProps} />
      )}
    </section>
  );
};
