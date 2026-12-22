// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  ArrowUp,
  Check,
  ChevronDown,
  Copy,
  CornerDownRight,
  ListOrdered,
  Pencil,
  Play,
  RotateCcw,
  Shield,
  Square,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const rcRoot =
  "@container/rc group/rc mx-auto box-border w-full max-w-[33rem] min-w-0 font-sans text-[13px] leading-5 text-card-foreground tabular-nums [&_*]:box-border";

export const rcFrame =
  "flex flex-col overflow-visible rounded-2xl bg-card shadow-xs ring-1 ring-border group-data-[surface=classic]/rc:gap-1.5 group-data-[surface=classic]/rc:rounded-[20px] group-data-[surface=classic]/rc:bg-muted group-data-[surface=classic]/rc:p-1.5 dark:group-data-[surface=classic]/rc:bg-card/85";

export const rcStage =
  "flex h-[276px] flex-col rounded-t-2xl bg-card px-4 pt-4 pb-3 group-data-[surface=classic]/rc:rounded-[14px] group-data-[surface=classic]/rc:shadow-2xs group-data-[surface=classic]/rc:ring-1 group-data-[surface=classic]/rc:ring-border dark:group-data-[surface=classic]/rc:bg-muted/75";

export const rcQueueTray =
  "border-0 border-t border-solid border-border bg-muted/55 px-3.5 py-2 group-data-[surface=classic]/rc:border-0 group-data-[surface=classic]/rc:bg-transparent group-data-[surface=classic]/rc:px-2 group-data-[surface=classic]/rc:py-1 dark:bg-background/45 dark:group-data-[surface=classic]/rc:bg-transparent";

export const rcComposer =
  "relative flex flex-col gap-2 rounded-b-2xl border-0 border-t border-solid border-border bg-card px-3.5 pt-2.5 pb-2.5 group-data-[surface=classic]/rc:rounded-[14px] group-data-[surface=classic]/rc:border-0 group-data-[surface=classic]/rc:shadow-2xs group-data-[surface=classic]/rc:ring-1 group-data-[surface=classic]/rc:ring-border dark:group-data-[surface=classic]/rc:bg-muted/75";

export const rcGhostBtn =
  "m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-md border-0 bg-transparent px-2 font-sans text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none";

export const rcPrimaryBtn =
  "m-0 inline-flex h-7 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 bg-foreground px-2.5 font-sans text-xs font-medium text-background transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-35 motion-reduce:transition-none";

export const rcCircleBtn =
  "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-full border-0 bg-foreground p-0 text-background transition-opacity duration-(--ui-duration-fast) hover:opacity-90 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground disabled:opacity-100 motion-reduce:transition-none";

export const rcOutlineBtn =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-card px-2.5 font-sans text-xs font-medium text-card-foreground ring-1 ring-border transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none";

export const rcSegGroup =
  "inline-flex items-center rounded-lg bg-muted/75 p-0.5 ring-1 ring-border/70 dark:bg-background/60";

export const rcSegItem =
  "m-0 inline-flex h-6 cursor-pointer appearance-none items-center rounded-[6px] border-0 bg-transparent px-2 font-sans text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring aria-checked:bg-card aria-checked:text-card-foreground aria-checked:shadow-2xs aria-checked:ring-1 aria-checked:ring-border motion-reduce:transition-none";
export type RunStatus = "idle" | "running" | "stopped" | "error" | "done";
export type RunMode = "chat" | "act";
export type RunPermission = "ask" | "edits" | "full";
export type RunControlsSurface = "clean" | "classic";

export interface RunAgent {
  id: string;
  name: string;
}

export interface RunSteer {
  at: number;
  text: string;
}

export interface RunQueueItem {
  id: string;
  text: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RunControlsLabels {
  modeGroup: string;
  chat: string;
  act: string;
  permissionGroup: string;
  permissionCurrent: (label: string) => string;
  permissionAsk: string;
  permissionAskDesc: string;
  permissionEdits: string;
  permissionEditsDesc: string;
  permissionFull: string;
  permissionFullDesc: string;
  contextUsage: (pct: number) => string;
  queueList: string;
  queueNext: string;
  unqueue: (text: string) => string;
  queue: string;
  steer: string;
  stop: string;
  send: string;
  inputRunning: string;
  inputIdle: string;
  placeholderRunning: string;
  placeholderIdle: string;
  hintRunning: string;
  hintIdle: string;
  copy: string;
  copied: string;
  resume: string;
  retry: string;
  dismiss: string;
  escStop: string;
  stoppedSummary: (count: number) => string;
  errorSummary: (count: number) => string;
  doneTook: (elapsed: string) => string;
  done: string;
  thinking: string;
  streaming: string;
  stopped: string;
  failed: string;
  queueAnnounce: (status: string, count: number) => string;
  /** 空闲态提示；未提供 agent 时 agentName 为 undefined */
  idleHint: (agentName: string | undefined) => string;
}

export interface RunControlsProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onCopy"
> {
  /** 执行代理；提供时显示名称并以 id 生成像素标识 */
  agent?: RunAgent;
  prompt?: string;
  answer?: string;
  status?: RunStatus;
  /** status 为 "error" 时展示的错误信息，以 role=alert 播报 */
  error?: ReactNode;
  steers?: readonly RunSteer[];
  queue?: readonly RunQueueItem[];
  /** 受控的输入框内容 */
  value?: string;
  /** 非受控的输入框初始内容 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 禁用输入框与发送、纠偏、排队按钮 */
  disabled?: boolean;
  mode?: RunMode;
  defaultMode?: RunMode;
  onModeChange?: (mode: RunMode) => void;
  permission?: RunPermission;
  defaultPermission?: RunPermission;
  onPermissionChange?: (permission: RunPermission) => void;
  /** 上下文窗口占用比例 0~1 */
  context?: number;
  /** 完成耗时（秒） */
  took?: number;
  placeholder?: string;
  surface?: RunControlsSurface;
  /** 覆盖完成耗时格式，默认 "1:06" */
  formatElapsed?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunControlsLabels>;
  onSend?: (text: string) => void;
  onSteer?: (text: string) => void;
  onQueue?: (text: string) => void;
  onUnqueue?: (id: string) => void;
  onStop?: () => void;
  onResume?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
  /** 复制回答后触发 */
  onCopy?: (answer: string) => void;
}
function AgentPixelMark({
  agentId,
  busy,
  size = 14,
  reduced,
}: {
  agentId: string;
  busy: boolean;
  size?: number;
  reduced: boolean;
}) {
  const seed = markSeed(agentId);
  const animate = busy && !reduced;
  return (
    <span
      aria-hidden="true"
      style={{ width: size, height: size, color: "var(--ui-trail)" }}
      className="inline-flex shrink-0 items-center justify-center"
    >
      <svg width={size} height={size} viewBox="0 0 12 12" fill="currentColor">
        {Array.from({ length: 9 }, (_, i) => {
          const on = ((seed >>> i) & 1) === 1 || i === 4;
          if (!on) return null;
          const r = Math.floor(i / 3);
          const c = i % 3;
          return (
            <motion.rect
              key={i}
              x={c * 4.5}
              y={r * 4.5}
              width="3"
              height="3"
              rx="0.6"
              initial={false}
              animate={animate ? { opacity: [0.35, 1, 0.35] } : { opacity: 1 }}
              transition={
                animate
                  ? { duration: 1.0, repeat: Infinity, delay: (r + c) * 0.12 }
                  : { duration: 0.15 }
              }
            />
          );
        })}
      </svg>
    </span>
  );
}

function QueueRow({
  item,
  isNext,
  reduced,
  labels,
  onUnqueue,
}: {
  item: RunQueueItem;
  isNext: boolean;
  reduced: boolean;
  labels: RunControlsLabels;
  onUnqueue?: (id: string) => void;
}) {
  return (
    <motion.li
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
      transition={reduced ? { duration: 0 } : { duration: 0.16 }}
      className="flex items-center gap-2 rounded-lg px-1 py-0.5 text-xs"
    >
      <ListOrdered size={13} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      <span title={item.text} className="min-w-0 flex-1 truncate text-card-foreground">
        {item.text}
      </span>
      {isNext && (
        <span className="shrink-0 text-[11px] text-muted-foreground">{labels.queueNext}</span>
      )}
      {onUnqueue && (
        <button
          type="button"
          aria-label={labels.unqueue(item.text)}
          onClick={() => onUnqueue(item.id)}
          className="m-0 inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </motion.li>
  );
}

function QueueTray({
  queue,
  reduced,
  labels,
  onUnqueue,
}: {
  queue?: readonly RunQueueItem[];
  reduced: boolean;
  labels: RunControlsLabels;
  onUnqueue?: (id: string) => void;
}) {
  if (!queue?.length) return null;
  return (
    <div data-slot="run-controls-queue" className={rcQueueTray}>
      <ul
        aria-label={labels.queueList}
        className="m-0 flex max-h-32 list-none flex-col gap-1 overflow-y-auto p-0"
      >
        <AnimatePresence initial={false}>
          {queue.map((item, idx) => (
            <QueueRow
              key={item.id}
              item={item}
              isNext={idx === 0}
              reduced={reduced}
              labels={labels}
              onUnqueue={onUnqueue}
            />
          ))}
        </AnimatePresence>
      </ul>
    </div>
  );
}

interface ActionSlotProps {
  running: boolean;
  hasText: boolean;
  disabled: boolean;
  labels: RunControlsLabels;
  onSend?: () => void;
  onStop?: () => void;
  onSteer?: () => void;
  onQueue?: () => void;
}

function RunningTextActions({
  disabled,
  labels,
  onQueue,
  onSteer,
}: {
  disabled: boolean;
  labels: RunControlsLabels;
  onQueue?: () => void;
  onSteer?: () => void;
}) {
  return (
    <div className="inline-flex items-center gap-1.5">
      {onQueue && (
        <button type="button" disabled={disabled} onClick={onQueue} className={rcOutlineBtn}>
          <ListOrdered size={12} aria-hidden="true" />
          <span>{labels.queue}</span>
        </button>
      )}
      {onSteer && (
        <button type="button" disabled={disabled} onClick={onSteer} className={rcPrimaryBtn}>
          <CornerDownRight size={12} aria-hidden="true" />
          <span>{labels.steer}</span>
        </button>
      )}
    </div>
  );
}

function ActionSlot(props: ActionSlotProps) {
  const { running, hasText, disabled, labels, onSend, onStop, onSteer, onQueue } = props;
  if (running && hasText && (onQueue || onSteer)) {
    return (
      <RunningTextActions disabled={disabled} labels={labels} onQueue={onQueue} onSteer={onSteer} />
    );
  }
  if (running) {
    return onStop ? (
      <button type="button" aria-label={labels.stop} onClick={onStop} className={rcCircleBtn}>
        <Square size={10} fill="currentColor" aria-hidden="true" />
      </button>
    ) : null;
  }
  return onSend ? (
    <button
      type="button"
      aria-label={labels.send}
      disabled={disabled || !hasText}
      onClick={onSend}
      className={rcCircleBtn}
    >
      <ArrowUp size={14} aria-hidden="true" />
    </button>
  ) : null;
}

interface ComposerBoxProps {
  draft: string;
  hintId: string;
  status: RunStatus;
  placeholder?: string;
  disabled: boolean;
  mode: RunMode;
  permission: RunPermission;
  menuOpen: boolean;
  context?: number;
  reduced: boolean;
  labels: RunControlsLabels;
  onDraftChange: (next: string) => void;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
  onModeChange: (next: RunMode) => void;
  onPermissionChange: (next: RunPermission) => void;
  onMenuOpenChange: (next: boolean) => void;
  onSend?: () => void;
  onStop?: () => void;
  onSteer?: () => void;
  onQueue?: () => void;
}

function ComposerToolbar({ props, running }: { props: ComposerBoxProps; running: boolean }) {
  const { labels } = props;
  return (
    <div className="flex items-center justify-between gap-2 pt-0.5">
      <div className="flex min-w-0 items-center gap-1.5">
        <ModeSwitch mode={props.mode} labels={labels} onChange={props.onModeChange} />
        <PermissionMenu
          permission={props.permission}
          disabled={props.disabled || props.mode === "chat"}
          open={props.menuOpen}
          reduced={props.reduced}
          labels={labels}
          onOpenChange={props.onMenuOpenChange}
          onChange={props.onPermissionChange}
        />
      </div>
      <div className="flex shrink-0 items-center gap-2.5">
        <ContextRing value={props.context} labels={labels} />
        <ActionSlot
          running={running}
          hasText={props.draft.trim().length > 0}
          disabled={props.disabled}
          labels={labels}
          onSend={props.onSend}
          onStop={props.onStop}
          onSteer={props.onSteer}
          onQueue={props.onQueue}
        />
      </div>
    </div>
  );
}

function ComposerBox(props: ComposerBoxProps) {
  const { labels } = props;
  const running = props.status === "running";
  const placeholder =
    props.placeholder ?? (running ? labels.placeholderRunning : labels.placeholderIdle);
  return (
    <div data-slot="run-controls-composer" className={rcComposer}>
      <textarea
        rows={2}
        value={props.draft}
        disabled={props.disabled}
        aria-label={running ? labels.inputRunning : labels.inputIdle}
        aria-describedby={props.hintId}
        placeholder={placeholder}
        onChange={(e) => props.onDraftChange(e.currentTarget.value)}
        onKeyDown={props.onKeyDown}
        className="m-0 w-full resize-none border-0 bg-transparent p-0 font-sans text-[13.5px] leading-5 text-card-foreground placeholder:text-muted-foreground focus:outline-none disabled:cursor-not-allowed disabled:opacity-50"
      />
      <span id={props.hintId} className="sr-only">
        {running ? labels.hintRunning : labels.hintIdle}
      </span>
      <ComposerToolbar props={props} running={running} />
    </div>
  );
}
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

function ConversationStage(props: StageProps) {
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
interface AnswerSegment {
  kind: "text" | "steer";
  value: string;
  key: string;
}

function markSeed(id: string): number {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}

export function formatElapsed(seconds: number): string {
  const total = Math.max(0, Math.round(seconds));
  const mins = Math.floor(total / 60);
  const secs = total % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function countUnits(text: string): number {
  const trimmed = text.trim();
  if (!trimmed) return 0;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    const seg = new Intl.Segmenter(undefined, { granularity: "word" });
    let count = 0;
    for (const part of seg.segment(trimmed)) {
      if (part.isWordLike) count += 1;
    }
    return count;
  }
  return trimmed.split(/\s+/).length;
}

function splitAnswerWithSteers(
  answer: string,
  steers: readonly RunSteer[] | undefined,
): AnswerSegment[] {
  if (!steers?.length) return answer ? [{ kind: "text", value: answer, key: "t-0" }] : [];
  // oxlint-disable-next-line unicorn/no-array-sort
  const sorted = [...steers].sort((a, b) => a.at - b.at);
  const segments: AnswerSegment[] = [];
  let cursor = 0;
  sorted.forEach((steer, idx) => {
    const pos = Math.max(cursor, Math.min(answer.length, steer.at));
    if (pos > cursor) {
      segments.push({ kind: "text", value: answer.slice(cursor, pos), key: `t-${idx}` });
    }
    segments.push({ kind: "steer", value: steer.text, key: `s-${idx}` });
    cursor = pos;
  });
  if (cursor < answer.length) {
    segments.push({ kind: "text", value: answer.slice(cursor), key: "t-end" });
  }
  return segments;
}

export const DEFAULT_RUN_CONTROLS_LABELS: RunControlsLabels = {
  modeGroup: "运行模式",
  chat: "对话",
  act: "执行",
  permissionGroup: "代理权限级别",
  permissionCurrent: (label) => `权限：${label}`,
  permissionAsk: "每次确认",
  permissionAskDesc: "执行每项改动前先询问",
  permissionEdits: "自动编辑",
  permissionEditsDesc: "自动修改文件，其余操作仍询问",
  permissionFull: "完全权限",
  permissionFullDesc: "直接运行命令与改动，无需确认",
  contextUsage: (pct) => `上下文窗口已占用 ${pct}%`,
  queueList: "待发队列",
  queueNext: "下一条",
  unqueue: (text) => `从队列移除「${text}」`,
  queue: "排队",
  steer: "纠偏",
  stop: "停止运行 (Esc)",
  send: "发送消息 (Enter)",
  inputRunning: "纠偏或排队消息",
  inputIdle: "发送消息",
  placeholderRunning: "立即纠偏，或按 Alt+Enter 加入排队…",
  placeholderIdle: "输入指令交给代理执行…",
  hintRunning:
    "按 Enter 立即纠偏，按 Alt+Enter 加入待发队列，按 Shift+Enter 换行，按 Esc 停止运行。",
  hintIdle: "按 Enter 发送消息，按 Shift+Enter 换行。",
  copy: "复制",
  copied: "已复制",
  resume: "继续",
  retry: "重试",
  dismiss: "清除",
  escStop: "停止运行",
  stoppedSummary: (count) => `已停止 · 共 ${count} 词`,
  errorSummary: (count) => `运行中断 · 已输出 ${count} 词`,
  doneTook: (elapsed) => `完成 · 耗时 ${elapsed}`,
  done: "已完成",
  thinking: "思考中",
  streaming: "输出中",
  stopped: "已停止",
  failed: "运行出错",
  queueAnnounce: (status, count) => `${status}，队列中有 ${count} 条待发消息`,
  idleHint: (agentName) => `向 ${agentName ?? "代理"} 提问 — 执行途中可随时纠偏、排队或停止。`,
};

function statusLabelText(status: RunStatus, hasAnswer: boolean, labels: RunControlsLabels): string {
  if (status === "running") return hasAnswer ? labels.streaming : labels.thinking;
  if (status === "stopped") return labels.stopped;
  if (status === "error") return labels.failed;
  if (status === "done") return labels.done;
  return "";
}

function liveStatusMessage(
  status: RunStatus,
  hasAnswer: boolean,
  queueLen: number,
  labels: RunControlsLabels,
): string {
  const base = statusLabelText(status, hasAnswer, labels);
  if (!base && queueLen === 0) return "";
  return queueLen > 0 ? labels.queueAnnounce(base, queueLen) : base;
}
interface PermissionOption {
  value: RunPermission;
  label: string;
  desc: string;
  danger?: boolean;
}

function buildPermissionOptions(labels: RunControlsLabels): readonly PermissionOption[] {
  return [
    { value: "ask", label: labels.permissionAsk, desc: labels.permissionAskDesc },
    { value: "edits", label: labels.permissionEdits, desc: labels.permissionEditsDesc },
    {
      value: "full",
      label: labels.permissionFull,
      desc: labels.permissionFullDesc,
      danger: true,
    },
  ];
}

function PermissionIcon({ value, size = 13 }: { value: RunPermission; size?: number }) {
  if (value === "edits") return <Pencil size={size} aria-hidden="true" className="shrink-0" />;
  if (value === "full") return <Zap size={size} aria-hidden="true" className="shrink-0" />;
  return <Shield size={size} aria-hidden="true" className="shrink-0" />;
}

function ModeSwitch({
  mode,
  labels,
  onChange,
}: {
  mode: RunMode;
  labels: RunControlsLabels;
  onChange: (next: RunMode) => void;
}) {
  const groupName = useId();
  const options = [
    ["chat", labels.chat],
    ["act", labels.act],
  ] as const;
  return (
    <fieldset data-slot="run-controls-mode" className={cn("m-0 border-0 p-0", rcSegGroup)}>
      <legend className="sr-only">{labels.modeGroup}</legend>
      {options.map(([val, label]) => {
        const active = mode === val;
        return (
          <label
            key={val}
            className={cn(
              rcSegItem,
              "relative has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-ring",
              active && "bg-card text-card-foreground shadow-2xs ring-1 ring-border",
            )}
          >
            <input
              type="radio"
              name={groupName}
              value={val}
              checked={active}
              onChange={() => onChange(val)}
              className="absolute inset-0 m-0 cursor-pointer opacity-0"
            />
            <span>{label}</span>
          </label>
        );
      })}
    </fieldset>
  );
}

function nextMenuIndex(key: string, idx: number, count: number): number {
  if (key === "ArrowDown") return (idx + 1) % count;
  if (key === "ArrowUp") return (idx - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return -1;
}

function PermissionMenuItem({
  opt,
  checked,
  onPick,
  onKeyDown,
}: {
  opt: PermissionOption;
  checked: boolean;
  onPick: () => void;
  onKeyDown: (e: KeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={checked}
      onClick={onPick}
      onKeyDown={onKeyDown}
      className="m-0 flex w-full cursor-pointer appearance-none items-start gap-2.5 rounded-lg border-0 bg-transparent px-2.5 py-2 text-start font-sans transition-colors hover:bg-muted focus-visible:bg-muted focus-visible:outline-none"
    >
      <span className={cn("mt-0.5", opt.danger ? "text-destructive" : "text-muted-foreground")}>
        <PermissionIcon value={opt.value} size={14} />
      </span>
      <span className="min-w-0 flex-1">
        <span
          className={cn(
            "block text-xs font-medium",
            opt.danger ? "text-destructive" : "text-popover-foreground",
          )}
        >
          {opt.label}
        </span>
        <span className="block text-[11px] leading-4 text-muted-foreground">{opt.desc}</span>
      </span>
      {checked && (
        <Check size={13} aria-hidden="true" className="mt-0.5 shrink-0 text-card-foreground" />
      )}
    </button>
  );
}

function useOutsideClose(
  ref: RefObject<HTMLDivElement | null>,
  open: boolean,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointer = (e: PointerEvent) => {
      if (!ref.current?.contains(e.target as Node)) onClose();
    };
    window.addEventListener("pointerdown", onPointer);
    return () => window.removeEventListener("pointerdown", onPointer);
  }, [ref, open, onClose]);
}

function PermissionMenuList({
  options,
  permission,
  groupLabel,
  reduced,
  onSelect,
  onClose,
}: {
  options: readonly PermissionOption[];
  permission: RunPermission;
  groupLabel: string;
  reduced: boolean;
  onSelect: (next: RunPermission) => void;
  onClose: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    menuRef.current?.querySelector<HTMLButtonElement>('[aria-checked="true"]')?.focus();
  }, []);

  const handleMenuKey = (e: KeyboardEvent<HTMLButtonElement>, idx: number) => {
    if (e.key === "Escape") return (e.preventDefault(), onClose());
    const nextIdx = nextMenuIndex(e.key, idx, options.length);
    if (nextIdx < 0) return;
    e.preventDefault();
    const items = menuRef.current?.querySelectorAll<HTMLButtonElement>('[role="menuitemradio"]');
    items?.[nextIdx]?.focus();
  };

  return (
    <motion.div
      ref={menuRef}
      role="menu"
      aria-label={groupLabel}
      initial={reduced ? false : { opacity: 0, y: 4 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduced ? { opacity: 0 } : { opacity: 0, y: 4 }}
      transition={reduced ? { duration: 0 } : { duration: 0.14 }}
      className="absolute bottom-full left-0 z-20 mb-2 w-60 rounded-xl bg-popover p-1.5 text-popover-foreground shadow-lg ring-1 ring-border"
    >
      {options.map((opt, idx) => (
        <PermissionMenuItem
          key={opt.value}
          opt={opt}
          checked={opt.value === permission}
          onPick={() => (onSelect(opt.value), onClose())}
          onKeyDown={(e) => handleMenuKey(e, idx)}
        />
      ))}
    </motion.div>
  );
}

interface PermissionMenuProps {
  permission: RunPermission;
  disabled: boolean;
  open: boolean;
  reduced: boolean;
  labels: RunControlsLabels;
  onOpenChange: (next: boolean) => void;
  onChange: (next: RunPermission) => void;
}

function PermissionMenu(props: PermissionMenuProps) {
  const { permission, disabled, open, reduced, labels, onOpenChange, onChange } = props;
  const wrapRef = useRef<HTMLDivElement>(null);
  const options = buildPermissionOptions(labels);
  const current = options.find((o) => o.value === permission) ?? options[0]!;
  useOutsideClose(wrapRef, open, () => onOpenChange(false));
  const tone =
    current.danger && !disabled
      ? "text-destructive"
      : "text-muted-foreground hover:text-foreground";

  return (
    <div ref={wrapRef} data-slot="run-controls-permission" className="relative">
      <button
        type="button"
        disabled={disabled}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={cn(
          "m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1 rounded-lg border-0 bg-transparent px-2 font-sans text-xs font-medium transition-colors hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring disabled:cursor-not-allowed disabled:opacity-45",
          tone,
        )}
      >
        <PermissionIcon value={permission} />
        <span className="hidden @min-[26rem]/rc:inline">{current.label}</span>
        <span className="sr-only @min-[26rem]/rc:hidden">
          {labels.permissionCurrent(current.label)}
        </span>
        <ChevronDown size={11} aria-hidden="true" className="shrink-0 opacity-70" />
      </button>
      <AnimatePresence>
        {open && !disabled && (
          <PermissionMenuList
            options={options}
            permission={permission}
            groupLabel={labels.permissionGroup}
            reduced={reduced}
            onSelect={onChange}
            onClose={() => onOpenChange(false)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}

function ContextRing({ value, labels }: { value?: number; labels: RunControlsLabels }) {
  if (value === undefined) return null;
  const clamped = Math.max(0, Math.min(1, value));
  const pct = Math.round(clamped * 100);
  const warn = clamped >= 0.8;
  const circ = 2 * Math.PI * 6;
  const usageText = labels.contextUsage(pct);
  return (
    <span
      data-slot="run-controls-context"
      title={usageText}
      className={cn(
        "inline-flex shrink-0 items-center gap-1.5 text-xs tabular-nums",
        warn ? "font-medium text-warning" : "text-muted-foreground",
      )}
    >
      <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" className="-rotate-90">
        <circle cx="8" cy="8" r="6" fill="none" stroke="var(--ui-border)" strokeWidth="2" />
        <circle
          cx="8"
          cy="8"
          r="6"
          fill="none"
          stroke={warn ? "var(--ui-conflict)" : "var(--ui-muted-foreground)"}
          strokeWidth="2"
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={circ * (1 - clamped)}
        />
      </svg>
      <span className="hidden @min-[26rem]/rc:inline">{pct}%</span>
      <span className="sr-only @min-[26rem]/rc:hidden">{usageText}</span>
    </span>
  );
}
function stripRunControlsProps(raw: RunControlsProps) {
  const {
    agent: _a,
    prompt: _p,
    answer: _an,
    status: _st,
    error: _er,
    steers: _sr,
    queue: _q,
    value: _vl,
    defaultValue: _dv,
    onValueChange: _ovc,
    disabled: _dis,
    mode: _m,
    defaultMode: _dm,
    onModeChange: _omc,
    permission: _pm,
    defaultPermission: _dp,
    onPermissionChange: _opc,
    context: _cx,
    took: _tk,
    placeholder: _pl,
    surface: _sf,
    formatElapsed: _fe,
    labels: _lb,
    onSend: _os,
    onSteer: _ost,
    onQueue: _oq,
    onUnqueue: _ouq,
    onStop: _osp,
    onResume: _ors,
    onRetry: _ort,
    onDismiss: _odm,
    onCopy: _ocp,
    className: _cn,
    ...rest
  } = raw;
  return rest;
}

function useGlobalEscStop(
  running: boolean,
  menuOpen: boolean,
  onCloseMenu: () => void,
  onStop?: () => void,
) {
  useEffect(() => {
    if (!running) return;
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (menuOpen) return onCloseMenu();
      onStop?.();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [running, menuOpen, onCloseMenu, onStop]);
}

function useDraftControl(
  raw: Pick<RunControlsProps, "value" | "defaultValue" | "onValueChange" | "disabled">,
) {
  const [innerDraft, setInnerDraft] = useState(raw.defaultValue ?? "");
  const draft = raw.value ?? innerDraft;

  const setDraft = useCallback(
    (next: string) => {
      if (raw.value === undefined) setInnerDraft(next);
      raw.onValueChange?.(next);
    },
    [raw],
  );

  const submitWith = useCallback(
    (fn?: (text: string) => void) => {
      if (raw.disabled || !fn) return;
      const trimmed = draft.trim();
      if (!trimmed) return;
      fn(trimmed);
      setDraft("");
    },
    [draft, raw.disabled, setDraft],
  );

  return { draft, setDraft, submitWith };
}

function useControlsState(raw: RunControlsProps) {
  const [innerMode, setInnerMode] = useState<RunMode>(raw.defaultMode ?? "act");
  const [innerPerm, setInnerPerm] = useState<RunPermission>(raw.defaultPermission ?? "ask");
  const [menuOpen, setMenuOpen] = useState(false);
  const { draft, setDraft, submitWith } = useDraftControl(raw);
  const status = raw.status ?? "idle";

  const handleModeChange = useCallback(
    (next: RunMode) => {
      if (raw.mode === undefined) setInnerMode(next);
      if (next === "chat") setMenuOpen(false);
      raw.onModeChange?.(next);
    },
    [raw],
  );

  const handlePermChange = useCallback(
    (next: RunPermission) => {
      if (raw.permission === undefined) setInnerPerm(next);
      raw.onPermissionChange?.(next);
    },
    [raw],
  );

  const closeMenu = useCallback(() => setMenuOpen(false), []);
  useGlobalEscStop(status === "running", menuOpen, closeMenu, raw.onStop);

  return {
    mode: raw.mode ?? innerMode,
    permission: raw.permission ?? innerPerm,
    status,
    draft,
    menuOpen,
    setDraft,
    setMenuOpen,
    handleModeChange,
    handlePermChange,
    submitWith,
  };
}

function useTextareaHandler(st: ReturnType<typeof useControlsState>, raw: RunControlsProps) {
  return useCallback(
    (e: KeyboardEvent<HTMLTextAreaElement>) => {
      if (e.key === "Escape") {
        e.preventDefault();
        if (st.menuOpen) return st.setMenuOpen(false);
        if (st.status === "running") raw.onStop?.();
        return;
      }
      if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
      e.preventDefault();
      if (st.status !== "running") return st.submitWith(raw.onSend);
      if (e.altKey) return st.submitWith(raw.onQueue);
      st.submitWith(raw.onSteer);
    },
    [st, raw],
  );
}

interface FrameProps {
  raw: RunControlsProps;
  st: ReturnType<typeof useControlsState>;
  labels: RunControlsLabels;
  hintId: string;
  reduced: boolean;
  onKeyDown: (e: KeyboardEvent<HTMLTextAreaElement>) => void;
}

function RunControlsFrame({ raw, st, labels, hintId, reduced, onKeyDown }: FrameProps) {
  return (
    <div data-slot="run-controls-frame" className={rcFrame}>
      <ConversationStage
        agent={raw.agent}
        prompt={raw.prompt}
        answer={raw.answer ?? ""}
        status={st.status}
        error={raw.error}
        steers={raw.steers}
        took={raw.took}
        reduced={reduced}
        formatElapsed={raw.formatElapsed ?? formatElapsed}
        labels={labels}
        onResume={raw.onResume}
        onRetry={raw.onRetry}
        onDismiss={raw.onDismiss}
        onCopy={raw.onCopy}
      />
      <QueueTray queue={raw.queue} reduced={reduced} labels={labels} onUnqueue={raw.onUnqueue} />
      <ComposerBox
        draft={st.draft}
        hintId={hintId}
        status={st.status}
        placeholder={raw.placeholder}
        disabled={Boolean(raw.disabled)}
        mode={st.mode}
        permission={st.permission}
        menuOpen={st.menuOpen}
        context={raw.context}
        reduced={reduced}
        labels={labels}
        onDraftChange={st.setDraft}
        onKeyDown={onKeyDown}
        onModeChange={st.handleModeChange}
        onPermissionChange={st.handlePermChange}
        onMenuOpenChange={st.setMenuOpen}
        onSend={raw.onSend ? () => st.submitWith(raw.onSend) : undefined}
        onStop={raw.onStop}
        onSteer={raw.onSteer ? () => st.submitWith(raw.onSteer) : undefined}
        onQueue={raw.onQueue ? () => st.submitWith(raw.onQueue) : undefined}
      />
    </div>
  );
}

export function RunControls(raw: RunControlsProps) {
  const reduced = Boolean(useReducedMotion());
  const hintId = useId();
  const labels = useMemo(() => ({ ...DEFAULT_RUN_CONTROLS_LABELS, ...raw.labels }), [raw.labels]);
  const st = useControlsState(raw);
  const onKeyDown = useTextareaHandler(st, raw);
  return (
    <div
      {...stripRunControlsProps(raw)}
      data-slot="run-controls"
      data-surface={raw.surface ?? "clean"}
      data-status={st.status}
      className={cn(rcRoot, raw.className)}
    >
      <RunControlsFrame
        raw={raw}
        st={st}
        labels={labels}
        hintId={hintId}
        reduced={reduced}
        onKeyDown={onKeyDown}
      />
      <output className="sr-only" aria-live="polite" aria-atomic="true">
        {liveStatusMessage(st.status, Boolean(raw.answer), raw.queue?.length ?? 0, labels)}
      </output>
    </div>
  );
}
