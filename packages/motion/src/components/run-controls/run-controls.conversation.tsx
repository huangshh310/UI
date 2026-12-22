import { cn } from "@matt-ui/utils";
import { Check, Copy, CornerDownRight, Play, RotateCcw, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AgentPixelMark } from "./run-controls.composer.js";
import { countUnits, splitAnswerWithSteers, statusLabelText } from "./run-controls.helpers.js";
import type { RunAgent, RunControlsLabels, RunStatus, RunSteer } from "./run-controls.types.js";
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

function CopyAnswerBtn({
  answer,
  labels,
  onCopy,
}: {
  answer: string;
  labels: RunControlsLabels;
  onCopy?: (answer: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) return;
    void navigator.clipboard.writeText(answer).then(() => {
      setCopied(true);
      onCopy?.(answer);
      window.setTimeout(() => setCopied(false), 1500);
    });
  };
  return (
    <button type="button" onClick={handleCopy} className={rcGhostBtn}>
      {copied ? <Check size={12} aria-hidden="true" /> : <Copy size={12} aria-hidden="true" />}
      <span>{copied ? labels.copied : labels.copy}</span>
    </button>
  );
}

interface FooterActionProps {
  labels: RunControlsLabels;
  onResume?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
}

function StoppedFooter(props: FooterActionProps & { status: "stopped" | "error"; answer: string }) {
  const { labels } = props;
  const count = countUnits(props.answer);
  return (
    <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
      <span
        className={cn(
          "text-xs",
          props.status === "error" ? "text-destructive" : "text-muted-foreground",
        )}
      >
        {props.status === "error" ? labels.errorSummary(count) : labels.stoppedSummary(count)}
      </span>
      <div className="flex items-center gap-1">
        {props.onResume && (
          <button type="button" onClick={props.onResume} className={rcPrimaryBtn}>
            <Play size={11} aria-hidden="true" />
            <span>{labels.resume}</span>
          </button>
        )}
        {props.onRetry && (
          <button type="button" onClick={props.onRetry} className={rcGhostBtn}>
            <RotateCcw size={12} aria-hidden="true" />
            <span>{labels.retry}</span>
          </button>
        )}
        {props.onDismiss && (
          <button type="button" onClick={props.onDismiss} className={rcGhostBtn}>
            <X size={12} aria-hidden="true" />
            <span>{labels.dismiss}</span>
          </button>
        )}
      </div>
    </div>
  );
}

function StageFooter(
  props: FooterActionProps & {
    status: RunStatus;
    answer: string;
    took?: number;
    formatElapsed: (seconds: number) => string;
    onCopy?: (answer: string) => void;
  },
) {
  const { labels } = props;
  if (props.status === "running") {
    return (
      <div className="flex items-center justify-between gap-2 pt-2 text-xs text-muted-foreground">
        <span className="inline-flex items-center gap-1.5">
          <kbd className="rounded-[5px] bg-muted px-1.5 py-0.5 font-sans text-[11px] leading-none font-medium text-card-foreground ring-1 ring-border">
            Esc
          </kbd>
          <span>{labels.escStop}</span>
        </span>
      </div>
    );
  }
  if (props.status === "stopped" || props.status === "error") {
    return <StoppedFooter {...props} status={props.status} />;
  }
  if (props.status !== "done") return null;
  return (
    <div className="flex items-center justify-between gap-2 pt-2">
      <span className="text-xs text-muted-foreground">
        {props.took !== undefined ? labels.doneTook(props.formatElapsed(props.took)) : labels.done}
      </span>
      <div className="flex items-center gap-1">
        {props.answer && (
          <CopyAnswerBtn answer={props.answer} labels={labels} onCopy={props.onCopy} />
        )}
        {props.onRetry && (
          <button type="button" onClick={props.onRetry} className={rcGhostBtn}>
            <RotateCcw size={12} aria-hidden="true" />
            <span>{labels.retry}</span>
          </button>
        )}
      </div>
    </div>
  );
}

interface StageProps {
  agent?: RunAgent;
  prompt?: string;
  answer: string;
  status: RunStatus;
  error?: ReactNode;
  steers?: readonly RunSteer[];
  took?: number;
  reduced: boolean;
  formatElapsed: (seconds: number) => string;
  labels: RunControlsLabels;
  onResume?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
  onCopy?: (answer: string) => void;
}

function AgentHeaderRow({
  agent,
  status,
  hasAnswer,
  reduced,
  labels,
}: {
  agent?: RunAgent;
  status: RunStatus;
  hasAnswer: boolean;
  reduced: boolean;
  labels: RunControlsLabels;
}) {
  return (
    <div className="flex items-center gap-2">
      {agent && (
        <>
          <AgentPixelMark agentId={agent.id} busy={status === "running"} reduced={reduced} />
          <span
            title={agent.name}
            className="max-w-[65%] truncate text-[13px] font-semibold text-card-foreground"
          >
            {agent.name}
          </span>
        </>
      )}
      <span className="shrink-0 text-xs text-muted-foreground">
        {statusLabelText(status, hasAnswer, labels)}
      </span>
    </div>
  );
}

function ConversationTurn(props: StageProps) {
  const { agent, prompt, answer, status, error, labels } = props;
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
        <AgentHeaderRow
          agent={agent}
          status={status}
          hasAnswer={Boolean(answer)}
          reduced={props.reduced}
          labels={labels}
        />
        <AnswerBody answer={answer} steers={props.steers} status={status} reduced={props.reduced} />
        {status === "error" && error && (
          <p
            role="alert"
            data-slot="run-controls-error"
            className="m-0 rounded-lg border border-solid border-destructive/35 bg-destructive/[0.06] px-3 py-2 text-xs text-destructive"
          >
            {error}
          </p>
        )}
      </div>
    </>
  );
}

export function ConversationStage(props: StageProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { agent, prompt, answer, status, labels } = props;

  useEffect(() => {
    const el = scrollRef.current;
    if (el && status === "running" && answer.length >= 0) el.scrollTop = el.scrollHeight;
  }, [answer, status]);

  if (!prompt && status === "idle") {
    return (
      <div
        data-slot="run-controls-stage"
        className={cn(rcStage, "items-center justify-center text-center")}
      >
        <div className="flex max-w-[20rem] flex-col items-center gap-2.5">
          {agent && (
            <AgentPixelMark agentId={agent.id} busy={false} size={18} reduced={props.reduced} />
          )}
          <p className="m-0 text-[13px] leading-5 text-muted-foreground">
            {labels.idleHint(agent?.name)}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div data-slot="run-controls-stage" className={rcStage}>
      <div
        ref={scrollRef}
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 固定高度对话滚动区需支持键盘聚焦滚动
        tabIndex={0}
        className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto pe-1 focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <ConversationTurn {...props} />
      </div>
      <StageFooter {...props} />
    </div>
  );
}
