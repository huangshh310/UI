"use client";

/**
 * AgentInbox 的任务卡：像素星号、指标行、最近步骤展开与批准 / 拒绝 / 重试操作。
 * 展开区包含模型名、逐步时间线与按状态切换的操作按钮；确认态以浮层徽标表达。
 */
import { cn } from "@matt-ui/utils";
import { AlertCircle, ChevronDown, RotateCw, Search, Wrench } from "lucide-react";
import { ConfirmOverlay, ExpandedSection } from "./agent-inbox.card-expanded.js";
import type { AgentInboxLabels, AgentInboxStatus, AgentInboxTask } from "./agent-inbox.types.js";
import { AGENT_INBOX_FOCUS_RING, AGENT_INBOX_STATUS_META } from "./agent-inbox.variants.js";

/**
 * 像素风格的四芒星：用阶梯方块拼出的迷你 sparkle，作为面板的装饰状态标记。
 */
export const PixelSparkle = ({ className, size = 14 }: { className?: string; size?: number }) => (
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

export const StatusChip = ({ status, label }: { status: AgentInboxStatus; label: string }) => {
  const meta = AGENT_INBOX_STATUS_META[status];
  return (
    <span
      className={cn(
        "inline-flex shrink-0 items-center gap-1 rounded-full px-1.5 py-0.5 text-[10px] font-medium leading-none",
        meta.chip,
      )}
    >
      <span aria-hidden="true" className={cn("size-1.5 rounded-full", meta.dot)} />
      {label}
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

const TaskMeta = ({ task, failedLabel }: { task: AgentInboxTask; failedLabel: string }) => (
  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-muted-foreground">
    {task.failed ? (
      <span className="inline-flex items-center gap-1 font-medium text-destructive">
        <AlertCircle aria-hidden="true" className="size-3.5 fill-red-600 text-white" />
        {failedLabel}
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

/** 卡片上的业务动作；未提供的动作不渲染入口 */
export interface AgentInboxCardActions {
  onApprove?: () => void;
  onReject?: () => void;
  onRetry?: () => void;
  onOpen?: () => void;
}

interface AgentInboxCardProps extends AgentInboxCardActions {
  task: AgentInboxTask;
  labels: AgentInboxLabels;
  showStatus: boolean;
  expanded: boolean;
  entering: boolean;
  confirming?: "approve" | "reject";
  onToggleSteps: () => void;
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
  labels,
  ...actions
}: AgentInboxCardActions & {
  expanded: boolean;
  task: AgentInboxTask;
  labels: AgentInboxLabels;
}) => (
  <div
    className="grid transition-[grid-template-rows] duration-(--ui-duration-normal) motion-reduce:transition-none"
    style={{ gridTemplateRows: expanded ? "1fr" : "0fr" }}
  >
    <div className="overflow-hidden" inert={!expanded}>
      <ExpandedSection task={task} labels={labels} {...actions} />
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
            {p.showStatus && (
              <StatusChip status={p.task.status} label={p.labels.status[p.task.status]} />
            )}
            {p.expandable && <ExpandButton expanded={p.expanded} />}
          </>
        }
      />
      <CardDescription task={p.task} />
      <div className="mt-2.5">
        <TaskMeta task={p.task} failedLabel={p.labels.failed} />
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
      data-failed={p.task.failed || undefined}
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
        labels={p.labels}
        onApprove={p.onApprove}
        onReject={p.onReject}
        onRetry={p.onRetry}
        onOpen={p.onOpen}
      />
    </article>
  );
};

export const AgentInboxCard = (p: AgentInboxCardProps) => {
  const expandable = p.task.status !== "done";
  if (expandable) return <ExpandableCard {...p} />;
  return (
    <article
      data-slot="agent-inbox-task"
      data-status={p.task.status}
      data-failed={p.task.failed || undefined}
      className={cn(CARD_CLASS, p.entering && "agent-inbox-enter")}
    >
      {p.confirming && <ConfirmOverlay kind={p.confirming} />}
      <CardBody {...p} expandable={false} />
    </article>
  );
};
