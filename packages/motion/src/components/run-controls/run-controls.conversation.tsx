import { cn } from "@matt-ui/utils";
import { Check, Copy, CornerDownRight, Play, RotateCcw, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { AgentPixelMark } from "./run-controls.composer.js";
import {
  countUnits,
  formatElapsed,
  splitAnswerWithSteers,
  statusLabelText,
} from "./run-controls.helpers.js";
import type { RunAgent, RunStatus, RunSteer } from "./run-controls.types.js";
import { rcGhostBtn, rcPrimaryBtn, rcStage } from "./run-controls.variants.js";

function ThinkingDots({ reduced }: { reduced: boolean }) {
  return (
    <span aria-hidden="true" className="inline-flex items-center gap-1 py-1.5">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="block size-1.5 rounded-full bg-muted-foreground"
          initial={false}
          animate={reduced ? { opacity: 0.65 } : { opacity: [0.3, 1, 0.3] }}
          transition={
            reduced ? { duration: 0 } : { duration: 1.05, repeat: Infinity, delay: i * 0.18 }
          }
        />
      ))}
    </span>
  );
}

function AnswerBody({
  answer,
  steers,
  status,
  reduced,
}: {
  answer: string;
  steers?: readonly RunSteer[];
  status: RunStatus;
  reduced: boolean;
}) {
  if (status === "running" && !answer) return <ThinkingDots reduced={reduced} />;
  const segments = splitAnswerWithSteers(answer, steers);
  return (
    <div className="text-[13.5px] leading-[1.6] whitespace-pre-wrap text-card-foreground">
      {segments.map((seg) =>
        seg.kind === "steer" ? (
          <span
            key={seg.key}
            className="mx-1 inline-flex items-center gap-1 rounded-md bg-trail/12 px-1.5 py-0.5 align-baseline text-xs leading-4 font-medium text-trail-strong"
          >
            <CornerDownRight size={11} aria-hidden="true" className="shrink-0" />
            <span>{seg.value}</span>
          </span>
        ) : (
          <span key={seg.key}>{seg.value}</span>
        ),
      )}
      {status === "running" && (
        <span
          aria-hidden="true"
          className={cn(
            "ms-0.5 inline-block h-[13px] w-[6px] translate-y-[1px] rounded-[1px] bg-card-foreground/80",
            !reduced && "animate-pulse",
          )}
        />
      )}
      {(status === "stopped" || status === "error") && (
        <span aria-hidden="true" className="ms-1 text-muted-foreground">
          |
        </span>
      )}
    </div>
  );
}

function CopyAnswerBtn({ answer }: { answer: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(answer).then(() => {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <button type="button" onClick={handleCopy} className={rcGhostBtn}>
      {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
      <span>{copied ? "已复制" : "复制"}</span>
    </button>
  );
}

function StoppedFooter(props: {
  status: "stopped" | "error";
  answer: string;
  onResume?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  const count = countUnits(props.answer);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
      <span
        className={cn(
          "text-xs",
          props.status === "error" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {props.status === "error" ? `运行中断 · 已输出 ${count} 词` : `已停止 · 共 ${count} 词`}
      </span>
      <div className="flex items-center gap-1">
        {props.onResume && (
          <button type="button" onClick={props.onResume} className={rcPrimaryBtn}>
            <Play size={11} aria-hidden="true" />
            <span>继续</span>
          </button>
        )}
        {props.onRetry && (
          <button type="button" onClick={props.onRetry} className={rcGhostBtn}>
            <RotateCcw size={12} aria-hidden="true" />
            <span>重试</span>
          </button>
        )}
        {props.onDismiss && (
          <button type="button" onClick={props.onDismiss} className={rcGhostBtn}>
            <X size={12} aria-hidden="true" />
            <span>清除</span>
          </button>
        )}
      </div>
    </div>
  );
}

function StageFooter(props: {
  status: RunStatus;
  answer: string;
  took?: number;
  onResume?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  if (props.status === "running") {
    return (
      <div className="flex items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <kbd className="rounded-[5px] bg-muted px-1.5 py-0.5 font-sans text-[11px] leading-none font-medium text-card-foreground ring-1 ring-border">
            Esc
          </kbd>
          <span>停止运行</span>
        </span>
      </div>
    );
  }
  if (props.status === "stopped" || props.status === "error") {
    return <StoppedFooter {...props} status={props.status} />;
  }
  if (props.status === "done") {
    return (
      <div className="flex items-center justify-between gap-2 pt-2">
        <span className="text-xs text-muted-foreground">
          {props.took !== undefined ? `完成 · 耗时 ${formatElapsed(props.took)}` : "已完成"}
        </span>
        <div className="flex items-center gap-1">
          {props.answer && <CopyAnswerBtn answer={props.answer} />}
          {props.onRetry && (
            <button type="button" onClick={props.onRetry} className={rcGhostBtn}>
              <RotateCcw size={12} aria-hidden="true" />
              <span>重试</span>
            </button>
          )}
        </div>
      </div>
    );
  }
  return null;
}

function ConversationTurn(props: {
  agent: RunAgent;
  prompt?: string;
  answer: string;
  status: RunStatus;
  steers?: readonly RunSteer[];
  reduced: boolean;
}) {
  const { agent, prompt, answer, status } = props;
  return (
    <>
      {prompt && (
        <div className="flex justify-end">
          <p className="m-0 max-w-[85%] rounded-2xl bg-muted/85 px-3.5 py-2 text-[13.5px] leading-5 text-card-foreground dark:bg-accent/70">
            {prompt}
          </p>
        </div>
      )}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center gap-2">
          <AgentPixelMark agentId={agent.id} busy={status === "running"} reduced={props.reduced} />
          <span
            title={agent.name}
            className="max-w-[65%] truncate text-[13px] font-semibold text-card-foreground"
          >
            {agent.name}
          </span>
          <span className="shrink-0 text-xs text-muted-foreground">
            {statusLabelText(status, Boolean(answer))}
          </span>
        </div>
        <AnswerBody answer={answer} steers={props.steers} status={status} reduced={props.reduced} />
      </div>
    </>
  );
}

function IdleStage({ agent, reduced }: { agent: RunAgent; reduced: boolean }) {
  return (
    <div className={cn(rcStage, "items-center justify-center text-center")}>
      <div className="flex max-w-[20rem] flex-col items-center gap-2.5">
        <AgentPixelMark agentId={agent.id} busy={false} size={18} reduced={reduced} />
        <p className="m-0 text-[13px] leading-5 text-muted-foreground">
          向 {agent.name} 提问 — 执行途中可随时纠偏、排队或停止。
        </p>
      </div>
    </div>
  );
}

export function ConversationStage(props: {
  agent: RunAgent;
  prompt?: string;
  answer: string;
  status: RunStatus;
  steers?: readonly RunSteer[];
  took?: number;
  reduced: boolean;
  onResume?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
}) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { agent, prompt, answer, status } = props;

  useEffect(() => {
    const el = scrollRef.current;
    if (el && status === "running" && answer.length >= 0) el.scrollTop = el.scrollHeight;
  }, [answer, status]);

  if (!prompt && status === "idle") return <IdleStage agent={agent} reduced={props.reduced} />;

  return (
    <div className={rcStage}>
      <div
        ref={scrollRef}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 固定高度对话滚动区需支持键盘聚焦滚动
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pe-1 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-ring"
      >
        <ConversationTurn {...props} />
      </div>
      <StageFooter
        status={status}
        answer={answer}
        took={props.took}
        onResume={props.onResume}
        onRetry={props.onRetry}
        onDismiss={props.onDismiss}
      />
    </div>
  );
}
