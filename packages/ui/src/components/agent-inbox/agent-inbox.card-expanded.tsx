"use client";

/**
 * AgentInbox 任务卡的展开区：模型名、逐步时间线与按状态切换的操作按钮；
 * 以及批准 / 拒绝后的短暂确认浮层徽标。
 */
import { cn } from "@matt-ui/utils";
import { ArrowUpRight, Check, CircleSlash } from "lucide-react";
import type { AgentInboxStep, AgentInboxTask } from "./agent-inbox.types.js";
import { AGENT_INBOX_FOCUS_RING } from "./agent-inbox.variants.js";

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

export const ExpandedSection = ({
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
export const ConfirmOverlay = ({ kind }: { kind: "approve" | "reject" }) => (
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
