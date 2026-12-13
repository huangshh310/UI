// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import {
  ArrowUp,
  Check,
  CircleCheck,
  Command,
  CornerDownLeft,
  CornerDownRight,
  Pause,
  Play,
  Sparkles,
  X,
  Zap,
} from "lucide-react";
import { LayoutGroup, MotionConfig, motion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from "react";

export const agentSteeringVariants =
  "@container relative box-border w-full max-w-[460px] rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-sm ring-1 ring-border [--steer-blue:oklch(from_var(--ui-info,var(--primary))_l_c_248)] [--steer-pad:14px] [&_*]:box-border";
export const steerButton =
  "inline-flex shrink-0 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-sans text-xs text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring active:scale-95 disabled:cursor-default disabled:opacity-35 motion-safe:transition-colors motion-safe:duration-(--ui-duration-fast) pointer-coarse:min-h-9 pointer-coarse:min-w-9";
export const steerKey =
  "inline-flex h-4 min-w-4 items-center justify-center rounded-sm bg-card px-0.5 font-sans text-[10px] leading-4 text-muted-foreground shadow-2xs ring-1 ring-border";
export const steerSpring = { type: "spring", stiffness: 360, damping: 32, mass: 1 } as const;
export const steerMotion = `@media (prefers-reduced-motion:no-preference){
@keyframes matt-steer-spin{to{transform:rotate(360deg)}}
@keyframes matt-steer-pulse{from{opacity:.45;transform:scale(1)}to{opacity:0;transform:scale(2.6)}}
@keyframes matt-steer-scan{from{background-position:120% 0}to{background-position:-20% 0}}
@keyframes matt-steer-pick{from{background-color:color-mix(in oklch,var(--steer-blue) 12%,transparent)}}
[data-slot=steer-spinner]{animation:matt-steer-spin calc(var(--ui-duration-slow)*2.5) linear infinite}
[data-slot=steer-pulse]{animation:matt-steer-pulse calc(var(--ui-duration-slow)*4) ease-out infinite}
[data-slot=steer-current]{background-image:linear-gradient(105deg, currentColor 42%, var(--steer-blue) 50%, currentColor 58%);background-size:260% 100%;background-clip:text;-webkit-text-fill-color:transparent;animation:matt-steer-scan calc(var(--ui-duration-slow)*6) linear infinite}
[data-slot=steer-picked]{animation:matt-steer-pick calc(var(--ui-duration-slow)*3) ease-out}
}`;
export interface SteerNote {
  id: string;
  text: string;
  picked?: "next" | "now";
}
export interface SteerStep {
  id: string;
  title: string;
  status?: "done" | "active" | "pending";
  duration?: number | string;
  startedAt?: number | Date;
  notes?: readonly SteerNote[];
}
export interface AgentSteeringProps extends Omit<
  ComponentProps<"div">,
  "title" | "children" | "onPause"
> {
  title: string;
  agent?: string;
  steps: readonly SteerStep[];
  queue?: readonly SteerNote[];
  startedAt?: number | Date;
  status?: "running" | "paused" | "done";
  onQueue?: (text: string) => void;
  onInterrupt?: (text: string, queuedId?: string) => void;
  onRemove?: (id: string) => void;
  onPause?: () => void;
  onResume?: () => void;
  draft?: string;
  onDraftChange?: (text: string) => void;
  placeholder?: string;
}
type SteerComposeProps = Pick<
  AgentSteeringProps,
  "draft" | "onDraftChange" | "onInterrupt" | "onQueue" | "placeholder"
>;
function SteerHint({ id, queue, interrupt }: { id: string; queue: boolean; interrupt: boolean }) {
  return (
    <div
      id={id}
      className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs leading-4 text-muted-foreground"
    >
      {queue && (
        <span className="inline-flex items-center gap-1.5">
          <kbd className={steerKey}>
            <CornerDownLeft size={10} aria-hidden />
            <span className="sr-only">Enter</span>
          </kbd>
          下一步
        </span>
      )}
      {interrupt && (
        <span className="inline-flex items-center gap-1">
          <kbd className={steerKey}>
            <Command size={10} aria-hidden />
            <span className="sr-only">Command 或 Ctrl 加</span>
          </kbd>
          <kbd className={steerKey}>
            <CornerDownLeft size={10} aria-hidden />
            <span className="sr-only">Enter</span>
          </kbd>
          立即执行
        </span>
      )}
    </div>
  );
}
function useSteerDraft({ draft, onDraftChange, onQueue, onInterrupt }: SteerComposeProps) {
  const [local, setLocal] = useState("");
  const field = useRef<HTMLTextAreaElement>(null);
  const text = draft ?? local;
  function change(value: string) {
    if (draft === undefined) setLocal(value);
    onDraftChange?.(value);
  }
  function submit(interrupt: boolean) {
    const send = interrupt ? onInterrupt : onQueue;
    if (!send || !text.trim()) return;
    send(text.trim());
    change("");
    field.current?.focus({ preventScroll: true });
  }
  function keyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.nativeEvent.isComposing) return;
    if (event.key === "Escape" && text) {
      event.preventDefault();
      event.stopPropagation();
      change("");
      return;
    }
    if (event.key !== "Enter" || event.shiftKey) return;
    const immediate = event.metaKey || event.ctrlKey;
    if (immediate && !onInterrupt) return;
    event.preventDefault();
    submit(immediate || !onQueue);
  }
  return { text, field, change, keyDown, submit };
}
function SteerCompose(props: SteerComposeProps) {
  const { text, field, change, keyDown, submit } = useSteerDraft(props);
  const hint = useId();
  const immediate = !props.onQueue;
  return (
    <div className="px-(--steer-pad) py-3">
      <div className="flex items-end gap-1 rounded-lg bg-foreground/[.035] p-1.5 pl-2.5 ring-1 ring-border/60 focus-within:ring-ring">
        <textarea
          ref={field}
          aria-label="引导智能体"
          aria-describedby={hint}
          rows={1}
          value={text}
          onChange={(e) => change(e.currentTarget.value)}
          onKeyDown={keyDown}
          placeholder={props.placeholder ?? "补充执行指令…"}
          className="my-1 max-h-28 min-h-5 min-w-0 flex-1 resize-none appearance-none border-0 bg-transparent p-0 font-sans text-[13px] leading-5 text-foreground outline-none placeholder:text-muted-foreground [field-sizing:content]"
        />
        <button
          type="button"
          disabled={!text.trim()}
          aria-label={immediate ? "立即执行" : "加入下一步"}
          onClick={() => submit(immediate)}
          className={cn(
            steerButton,
            "size-7 bg-foreground text-background hover:bg-foreground/85 hover:text-background disabled:opacity-20",
          )}
        >
          <ArrowUp size={15} strokeWidth={2.5} aria-hidden />
        </button>
      </div>
      <SteerHint id={hint} queue={!!props.onQueue} interrupt={!!props.onInterrupt} />
    </div>
  );
}
type SteerQueueProps = Pick<AgentSteeringProps, "queue" | "onInterrupt" | "onRemove" | "status">;
function SteerQueue({ queue, ...actions }: SteerQueueProps) {
  if (!queue?.length) return null;
  const done = actions.status === "done";
  return (
    <div
      data-slot="steer-queue"
      className="grid grid-rows-[1fr] motion-safe:transition-[grid-template-rows] motion-safe:duration-(--ui-duration-normal) motion-safe:starting:grid-rows-[0fr]"
    >
      <div className="min-h-0 overflow-clip">
        <div
          className={cn(
            "border-0 border-t border-solid border-border px-(--steer-pad) pt-2.5",
            done ? "pb-3" : "pb-1",
          )}
        >
          <div className="mb-1.5 flex items-center gap-1.5 text-[11px] leading-4 font-medium text-muted-foreground">
            {done ? "未采纳的指令" : "下一步执行"}
            <span className="rounded-sm bg-muted px-1 tabular-nums">{queue.length}</span>
          </div>
          <SteerNotes queue={queue} {...actions} />
        </div>
      </div>
    </div>
  );
}
function SteerNotes({
  queue,
  onInterrupt,
  onRemove,
  status,
}: SteerQueueProps & { queue: NonNullable<SteerQueueProps["queue"]> }) {
  const done = status === "done";
  return (
    <div className="grid gap-1.5">
      {queue.map((note) => (
        <motion.div
          key={note.id}
          layoutId={note.id}
          transition={steerSpring}
          className="relative flex min-w-0 items-center gap-1 rounded-lg bg-card py-1 pr-1 pl-2.5 shadow-xs ring-1 ring-border before:absolute before:top-2 before:left-0 before:h-4 before:w-0.5 before:rounded-full before:bg-(--steer-blue)"
        >
          <span className="min-w-0 flex-1 whitespace-pre-wrap wrap-anywhere">{note.text}</span>
          {!done && onInterrupt && (
            <button
              aria-label={`立即执行“${note.text}”`}
              type="button"
              onClick={() => onInterrupt(note.text, note.id)}
              className={cn(steerButton, "h-6 px-1.5")}
            >
              <Zap size={11} aria-hidden fill="currentColor" />
              立即执行
            </button>
          )}
          {!done && onRemove && (
            <button
              aria-label={`移除“${note.text}”`}
              type="button"
              onClick={() => onRemove(note.id)}
              className={cn(steerButton, "size-6")}
            >
              <X size={12} aria-hidden />
            </button>
          )}
        </motion.div>
      ))}
    </div>
  );
}
type RunStatus = NonNullable<AgentSteeringProps["status"]>;
function steerElapsed(ms: number, detail: boolean) {
  const sec = Math.floor(ms / 1000);
  if (sec < 60) return `${detail ? (ms / 1000).toFixed(1) : sec}s`;
  return `${Math.floor(sec / 60)}m ${String(sec % 60).padStart(2, "0")}s`;
}
function SteerClock({
  startedAt,
  status,
  detail = false,
}: {
  startedAt?: number | Date;
  status: RunStatus;
  detail?: boolean;
}) {
  const start = Number(startedAt);
  const [text, setText] = useState("");
  useEffect(() => {
    if (!Number.isFinite(start)) return;
    const update = () => setText(steerElapsed(Math.max(0, Date.now() - start), detail));
    update();
    if (status !== "running") return;
    const timer = setInterval(update, detail ? 100 : 1000);
    return () => clearInterval(timer);
  }, [start, status, detail]);
  return Number.isFinite(start) && text ? (
    <>
      {!detail && " · "}
      {text}
    </>
  ) : null;
}
function SteerRun({ status, startedAt }: { status: RunStatus; startedAt?: number | Date }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap text-xs text-muted-foreground tabular-nums">
      <span
        aria-hidden
        className={cn(
          "relative size-1.5 rounded-full",
          { paused: "bg-warning", done: "bg-success", running: "bg-(--steer-blue)" }[status],
        )}
      >
        {status === "running" && (
          <span data-slot="steer-pulse" className="absolute inset-0 rounded-full bg-inherit" />
        )}
      </span>
      <span>
        {{ running: "运行中", paused: "已暂停", done: "已完成" }[status]}
        {status !== "paused" && <SteerClock status={status} startedAt={startedAt} />}
      </span>
    </span>
  );
}
type SteerHeaderProps = Pick<
  AgentSteeringProps,
  "agent" | "title" | "startedAt" | "steps" | "onPause" | "onResume"
> & { status: RunStatus };
function SteerHeader(props: SteerHeaderProps) {
  const { title, agent, status, steps, startedAt, onPause, onResume } = props;
  const paused = status === "paused",
    active = steps.findIndex((s) => s.status === "active");
  const change = paused ? onResume : onPause;
  const Icon = paused ? Play : Pause;
  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 border-0 border-b border-solid border-border px-(--steer-pad) py-[12px]">
      <Sparkles
        aria-hidden
        size={16}
        className={cn("shrink-0", paused ? "text-warning" : "text-(--steer-blue)")}
        fill="currentColor"
        strokeWidth={1}
      />
      <div className="min-w-0 flex-1 basis-24">
        <h2 className="m-0 text-[13px] leading-5 font-medium wrap-anywhere">{title}</h2>
        <div className="flex flex-wrap gap-x-1.5 text-xs leading-5 text-muted-foreground">
          {agent && (
            <>
              <bdi className="truncate">{agent}</bdi>
              <span>·</span>
            </>
          )}
          <span className="tabular-nums">
            {active >= 0 && status !== "done"
              ? `第 ${active + 1}/${steps.length} 步`
              : `共 ${steps.length} 步`}
          </span>
        </div>
      </div>
      <SteerRun status={status} startedAt={startedAt} />
      {change && status !== "done" && (
        <button
          type="button"
          aria-label={paused ? "继续运行" : "暂停运行"}
          className={cn(steerButton, "size-7 shadow-xs ring-1 ring-border")}
          onClick={change}
        >
          <Icon aria-hidden size={12} fill="currentColor" />
        </button>
      )}
    </div>
  );
}
function SteerMarker({ status, running }: { status: SteerStep["status"]; running: boolean }) {
  if (status === "done")
    return (
      <CircleCheck
        aria-hidden
        size={14}
        className="fill-(--steer-blue) text-card"
        strokeWidth={2.5}
      />
    );
  if (status === "active")
    return (
      <span
        aria-hidden
        data-slot={running ? "steer-spinner" : undefined}
        className="size-[13px] rounded-full border-[1.5px] border-solid border-border border-t-(--steer-blue) border-r-(--steer-blue)"
      />
    );
  return <span aria-hidden className="size-3 rounded-full border border-dashed border-input" />;
}
function SteerPicked({ note }: { note: SteerNote }) {
  return (
    <motion.div
      data-slot="steer-picked"
      layoutId={note.id}
      transition={steerSpring}
      className="relative mt-1 flex min-w-0 flex-wrap items-start gap-x-1.5 gap-y-1 rounded-md bg-card px-2 py-1 text-xs leading-4 shadow-xs ring-1 ring-border"
    >
      <CornerDownRight size={12} className="mt-0.5 shrink-0 text-muted-foreground" aria-hidden />
      <span className="min-w-0 flex-1 basis-20 whitespace-pre-wrap wrap-anywhere">{note.text}</span>
      <span className="ml-auto inline-flex items-center gap-0.5 text-(--steer-blue)">
        <Check size={11} aria-hidden strokeWidth={2.5} />
        {note.picked === "now" ? "已立即执行" : "已采纳"}
      </span>
    </motion.div>
  );
}
function SteerDuration({ step, status }: { step: SteerStep; status: RunStatus }) {
  if (step.status === "active")
    return status === "running" ? (
      <SteerClock startedAt={step.startedAt} status={status} detail />
    ) : null;
  if (typeof step.duration === "string") return step.duration;
  return step.duration !== undefined && Number.isFinite(step.duration)
    ? steerElapsed(Math.max(0, step.duration), true)
    : null;
}
function SteerPlan({ steps, status }: { steps: readonly SteerStep[]; status: RunStatus }) {
  return (
    <ol aria-label="执行计划" className="m-0 list-none px-(--steer-pad) pt-2.5 pb-3">
      {steps.map((step) => {
        const active = step.status === "active",
          running = status === "running";
        return (
          <motion.li
            layout="position"
            transition={steerSpring}
            key={step.id}
            aria-current={active ? "step" : undefined}
            className="relative grid grid-cols-[16px_minmax(0,1fr)] items-start gap-x-2.5 py-1.5 before:absolute before:top-[25px] before:bottom-0 before:left-[7.5px] before:w-px before:bg-border last:before:hidden"
          >
            <span className="grid h-5 place-items-center">
              <SteerMarker status={step.status} running={running} />
            </span>
            <div className="min-w-0">
              <div className="flex items-start justify-between gap-2">
                <bdi
                  data-slot={active && running ? "steer-current" : undefined}
                  className={
                    active ? "font-medium wrap-anywhere" : "wrap-anywhere text-muted-foreground"
                  }
                >
                  {step.title}
                </bdi>
                <span className="shrink-0 text-xs leading-5 text-muted-foreground tabular-nums">
                  <SteerDuration step={step} status={status} />
                </span>
              </div>
              {step.notes?.map((note) => (
                <SteerPicked key={note.id} note={note} />
              ))}
            </div>
          </motion.li>
        );
      })}
    </ol>
  );
}
function useSteerAnnouncements(steps: readonly SteerStep[], agent?: string) {
  const live = useRef<HTMLOutputElement>(null);
  const announce = useCallback((message: string) => {
    if (live.current) live.current.textContent = message;
  }, []);
  const previous = useRef<Set<string>>(null);
  useEffect(() => {
    const picked = new Set<string>(),
      added: string[] = [];
    for (const step of steps) {
      if (!step.notes) continue;
      for (const note of step.notes) {
        picked.add(note.id);
        if (previous.current && !previous.current.has(note.id))
          added.push(`${step.title}：${note.text}`);
      }
    }
    previous.current = picked;
    if (added.length) announce(`${agent ?? "智能体"}已采纳，${added.join("；")}`);
  }, [steps, agent, announce]);
  return { live, announce };
}
function useSteerProps({
  title,
  agent,
  steps,
  queue,
  status = "running",
  startedAt,
  onPause,
  onResume,
  onRemove,
  onQueue,
  onInterrupt,
  draft,
  onDraftChange,
  placeholder,
  className,
  ...props
}: AgentSteeringProps) {
  const { live, announce } = useSteerAnnouncements(steps, agent);
  const interrupt =
    onInterrupt &&
    ((text: string, id?: string) => {
      announce(`立即执行：${text}`);
      if (id === undefined) onInterrupt(text);
      else onInterrupt(text, id);
    });
  const enqueue =
    onQueue &&
    ((text: string) => {
      announce(`已加入下一步：${text}`);
      onQueue(text);
    });
  return {
    props,
    className,
    live,
    header: { title, agent, steps, status, startedAt, onPause, onResume },
    actions: { queue, status, onInterrupt: interrupt, onRemove },
    compose: { draft, onDraftChange, onQueue: enqueue, onInterrupt: interrupt, placeholder },
  };
}
export function AgentSteering(input: AgentSteeringProps) {
  const group = useId();
  const { props, className, live, header, actions, compose } = useSteerProps(input);
  return (
    <div {...props} data-slot="agent-steering" className={cn(agentSteeringVariants, className)}>
      <style>{steerMotion}</style>
      <div className="@max-[380px]:[--steer-pad:10px]">
        <SteerHeader {...header} />
        <MotionConfig reducedMotion="user">
          <LayoutGroup id={group}>
            <SteerPlan steps={header.steps} status={header.status} />
            <SteerQueue {...actions} />
            {header.status !== "done" && (compose.onQueue || compose.onInterrupt) && (
              <SteerCompose {...compose} />
            )}
          </LayoutGroup>
        </MotionConfig>
      </div>
      <output ref={live} aria-live="polite" className="sr-only" />
    </div>
  );
}
