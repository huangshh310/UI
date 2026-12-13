// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import { ArrowUpRight, Sparkles, TriangleAlert } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { type ComponentProps, type ReactNode, useEffect, useMemo, useRef, useState } from "react";

export const laneColors = {
  done: { label: "已完成", block: "bg-foreground/5 text-card-foreground" },
  running: {
    label: "运行中",
    block: "bg-(--lane-blue)/5 text-(--lane-blue) shadow-[inset_-2px_0_0_var(--lane-blue)]",
  },
  waiting: { label: "待确认", block: "bg-warning/10 text-warning" },
  failed: { label: "失败", block: "bg-destructive/10 text-destructive" },
};
export const laneShell =
  "@container/lanes mx-auto w-full max-w-[760px] min-w-0 rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border [--lane-blue:oklch(from_var(--ui-info,var(--primary))_l_c_250)] [&_*]:box-border";
export const laneAction =
  "m-0 inline-flex h-6 cursor-pointer appearance-none items-center justify-center gap-1 rounded-md border-0 px-2 py-0 font-sans text-xs font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring";
export const laneTrigger =
  "@container/task relative m-0 flex h-7 w-full min-w-0 cursor-pointer appearance-none items-center overflow-hidden rounded-md border-0 p-0 text-left font-sans text-xs leading-4 whitespace-nowrap outline-none hover:ring-1 hover:ring-current focus-visible:ring-2 focus-visible:ring-ring aria-expanded:ring-1 aria-expanded:ring-current";
export const lanePopup =
  "box-border max-w-[calc(100vw-24px)] rounded-lg font-sans text-xs leading-4 shadow-lg outline-none transition-[opacity,transform] duration-(--ui-duration-fast) data-starting-style:scale-[0.98] data-starting-style:opacity-0 data-ending-style:opacity-0 motion-reduce:transition-none";
export interface LaneAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
}
export interface LaneTask {
  id: string;
  agentId: string;
  title: string;
  status: "done" | "running" | "waiting" | "failed";
  start: number;
  end?: number;
  handoffTo?: string;
  ask?: string;
  summary?: readonly string[] | string;
  tools?: readonly ReactNode[];
}
export interface AgentLanesProps extends Omit<ComponentProps<"section">, "children" | "title"> {
  agents: readonly LaneAgent[];
  tasks: readonly LaneTask[];
  span?: number;
  now?: number;
  title?: string;
  onApprove?: (task: LaneTask) => void;
  onReject?: (task: LaneTask) => void;
  onOpen?: (task: LaneTask) => void;
}
interface LaneBlock {
  task: LaneTask;
  row: number;
  left: number;
  right: number;
  duration: number;
}
interface LaneRow {
  agent: LaneAgent;
  blocks: LaneBlock[];
  running: boolean;
  waiting: boolean;
}
interface LaneAnswer {
  start: number;
  approved: boolean;
  at: number;
}
function laneDuration(ms: number) {
  if (ms < 60000) return Math.max(0, Math.floor(ms / 1000)) + " 秒";
  return Math.floor(ms / 60000) + " 分钟";
}
function resolvedTask(task: LaneTask, answer: LaneAnswer | undefined): LaneTask {
  if (!answer || task.status !== "waiting" || task.start !== answer.start) return task;
  return answer.approved
    ? { ...task, status: "running", end: undefined }
    : { ...task, status: "failed", end: answer.at };
}
function visibleBlock(task: LaneTask, row: number, now: number, span: number) {
  const cutoff = now - span;
  const end = Math.min(now, task.end ?? now);
  if (end <= cutoff || task.start > now || end < task.start) return;
  const left = Math.max(0, (task.start - cutoff) / span);
  return { task, row, left, right: (end - cutoff) / span, duration: end - task.start };
}
function laneModel(
  agents: readonly LaneAgent[],
  tasks: readonly LaneTask[],
  answers: Map<string, LaneAnswer>,
  now: number,
  span: number,
) {
  const rows: LaneRow[] = agents.map((agent) => ({
    agent,
    blocks: [],
    waiting: false,
    running: false,
  }));
  const indices = new Map(agents.map((a, i) => [a.id, i]));
  const visible = new Map<string, LaneBlock>();
  let waiting = 0,
    running = 0;
  for (const source of tasks) {
    const index = indices.get(source.agentId);
    if (index === undefined) continue;
    const task = resolvedTask(source, answers.get(source.id));
    const block = visibleBlock(task, index, now, span);
    if (!block) continue;
    const row = rows[index]!;
    row.blocks.push(block);
    visible.set(task.id, block);
    if (task.status === "waiting") {
      waiting++;
      row.waiting = true;
    }
    if (task.status === "running") {
      running++;
      row.running = true;
    }
  }
  for (const row of rows) row.blocks.sort((a, b) => a.task.start - b.task.start);
  const links = laneLinks(visible, rows, indices);
  return { rows, links, running, waiting };
}
function laneLinks(visible: Map<string, LaneBlock>, rows: LaneRow[], indices: Map<string, number>) {
  const links = [];
  for (const source of visible.values()) {
    const { handoffTo, end } = source.task;
    if (!handoffTo || end === undefined) continue;
    const index = indices.get(handoffTo);
    const target =
      visible.get(handoffTo) ??
      (index === undefined ? undefined : rows[index]?.blocks.find((b) => b.task.start >= end));
    if (target && source.row !== target.row) links.push({ source, target });
  }
  return links;
}
type LaneModel = ReturnType<typeof laneModel>;
interface LaneActions extends Pick<AgentLanesProps, "onOpen"> {
  decide: (task: LaneTask, approved: boolean) => void;
}
interface TaskProps {
  block: LaneBlock;
  agent: string;
  actions: LaneActions;
}
function LaneCaption({ task }: { task: LaneTask }) {
  const waiting = task.status === "waiting";
  return (
    <span className="flex w-full min-w-0 items-center gap-1 px-0.5 @min-[42px]/task:px-1.5">
      {!!task.tools?.length && (
        <span
          aria-hidden
          className="hidden shrink-0 items-center gap-0.5 @min-[58px]/task:inline-flex"
        >
          {task.tools.slice(0, 2).map((tool, i) => (
            <span
              key={i}
              className="inline-flex size-3 items-center justify-center text-card-foreground [&_svg]:size-3"
            >
              {tool}
            </span>
          ))}
        </span>
      )}
      <span className="min-w-0 flex-1 truncate">{task.title}</span>
      {waiting && (
        <span
          aria-hidden
          className="hidden shrink-0 items-center gap-1 rounded-sm bg-card px-1 text-[11px] shadow-xs @min-[32px]/task:flex"
        >
          <TriangleAlert size={11} />
          <span className="hidden @min-[155px]/task:inline">待确认</span>
        </span>
      )}
    </span>
  );
}
function LaneDecision({
  task,
  decide,
  primary,
}: {
  task: LaneTask;
  decide: (approved: boolean) => void;
  primary: React.Ref<HTMLButtonElement>;
}) {
  return (
    <>
      <div className="font-medium">{task.title}</div>
      <div className="mt-1 leading-5 text-muted-foreground">
        {task.ask ?? "是否允许继续执行此任务？"}
      </div>
      <div className="mt-3 flex flex-row-reverse gap-2">
        <button
          type="button"
          ref={primary}
          className={cn(laneAction, "bg-foreground text-background hover:bg-foreground/90")}
          onClick={() => decide(true)}
        >
          批准
        </button>
        <button
          type="button"
          className={cn(
            laneAction,
            "bg-card text-card-foreground shadow-xs ring-1 ring-border hover:bg-muted",
          )}
          onClick={() => decide(false)}
        >
          拒绝
        </button>
      </div>
    </>
  );
}
function LaneSummary({
  block,
  agent,
  open,
}: {
  block: LaneBlock;
  agent: string;
  open?: () => void;
}) {
  const { task, duration } = block;
  const lines = typeof task.summary === "string" ? [task.summary] : task.summary;
  return (
    <>
      <div className="text-[11px] font-medium">
        {agent} · {laneColors[task.status].label} · {laneDuration(duration)}
      </div>
      {lines?.length ? (
        <ul className="m-0 mt-1 list-disc space-y-0.5 pl-3.5">
          {lines.map((line, index) => (
            <li key={index}>{line}</li>
          ))}
        </ul>
      ) : (
        <div className="mt-1">{task.title}</div>
      )}
      {open && (
        <button
          type="button"
          className={cn(laneAction, "mt-1 bg-transparent px-0 text-inherit hover:underline")}
          onClick={open}
        >
          打开
          <ArrowUpRight size={12} aria-hidden />
        </button>
      )}
    </>
  );
}
function LaneContent({ block, agent, actions, close }: TaskProps & { close: () => void }) {
  const primary = useRef<HTMLButtonElement>(null);
  const { task } = block;
  const waiting = task.status === "waiting";
  function decide(value: boolean) {
    close();
    actions.decide(task, value);
  }
  function open() {
    close();
    actions.onOpen?.(task);
  }
  return (
    <Popover.Portal>
      <Popover.Positioner sideOffset={6} className="z-(--ui-z-popover) outline-none">
        <Popover.Popup
          aria-label={task.title + (waiting ? "审批" : "详情")}
          initialFocus={waiting ? primary : false}
          className={cn(
            lanePopup,
            "wrap-anywhere",
            waiting
              ? "w-[268px] bg-popover p-3 text-popover-foreground ring-1 ring-border"
              : "w-max max-w-[min(260px,calc(100vw-24px))] bg-foreground px-2.5 py-2 text-background",
          )}
        >
          {waiting ? (
            <LaneDecision primary={primary} task={task} decide={decide} />
          ) : (
            <LaneSummary block={block} agent={agent} open={actions.onOpen ? open : undefined} />
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  );
}
function LaneTaskButton(props: TaskProps) {
  const [open, setOpen] = useState(false);
  const { task, duration } = props.block;
  const state = laneColors[task.status];
  const waiting = task.status === "waiting";
  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        type="button"
        openOnHover={!waiting}
        delay={160}
        closeDelay={120}
        className={cn(laneTrigger, state.block)}
        aria-label={`${task.title} ${state.label}，${props.agent}，${laneDuration(duration)}`}
      >
        <LaneCaption task={task} />
      </Popover.Trigger>
      <LaneContent {...props} close={() => setOpen(false)} />
    </Popover.Root>
  );
}
function LaneIdentity({ row }: { row: LaneRow }) {
  const { agent, waiting, running } = row;
  return (
    <div className="flex h-12 min-w-0 items-center gap-2 pr-1.5" title={agent.name}>
      <span
        aria-hidden
        className="inline-flex size-6 shrink-0 items-center justify-center rounded-md bg-card font-medium text-card-foreground shadow-xs ring-1 ring-border [&_svg]:size-3.5"
      >
        {agent.avatar ?? agent.name.slice(0, 1)}
      </span>
      <div data-lane-name="" className="hidden min-w-0 @min-[520px]/lanes:block">
        <div className="flex items-center gap-1.5">
          <span className="truncate text-[13px] font-medium">{agent.name}</span>
          {waiting ? (
            <span className="shrink-0 rounded-sm bg-warning/10 px-1 text-[10px] text-warning">
              待确认
            </span>
          ) : (
            !running && (
              <span className="shrink-0 rounded-sm bg-muted px-1 text-[10px] text-muted-foreground">
                空闲
              </span>
            )
          )}
        </div>
        {agent.model && (
          <div className="mt-0.5 truncate text-[11px] text-muted-foreground">{agent.model}</div>
        )}
      </div>
    </div>
  );
}
function LaneGrid({ span }: { span: number }) {
  const unit = span >= 3600000 ? "h" : span >= 60000 ? "m" : "s";
  const step = span / 6 / (unit === "h" ? 3600000 : unit === "m" ? 60000 : 1000);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 text-[11px] leading-4 tabular-nums text-muted-foreground"
    >
      {[5, 4, 3, 2, 1].map((n) => (
        <div
          key={n}
          className={cn(
            "absolute inset-y-0 flex flex-col items-center",
            n % 2 === 1 && "@max-[350px]/lanes:hidden",
          )}
          style={{ left: ((6 - n) / 6) * 100 + "%" }}
        >
          <span className="absolute top-0 whitespace-nowrap">
            −{Number((step * n).toFixed(1))}
            {unit}
          </span>
          <span className="mt-5 h-full border-0 border-l border-dashed border-border" />
        </div>
      ))}
      <span className="absolute top-0 right-0 rounded-sm bg-(--lane-blue)/5 px-1 text-(--lane-blue)">
        现在
      </span>
    </div>
  );
}
function LaneHandoffs({ links, height }: { links: LaneModel["links"]; height: number }) {
  return (
    <svg
      aria-hidden
      viewBox={"0 0 600 " + height}
      preserveAspectRatio="none"
      fill="none"
      className="pointer-events-none absolute inset-0 size-full overflow-visible"
    >
      {links.map(({ source, target }) => {
        const start = source.right * 600,
          end = target.left * 600;
        const y = source.row * 48 + 24,
          to = target.row * 48 + 24;
        const offset = Math.min(36, Math.max(10, (end - start) * 0.6));
        return (
          <path
            data-lane-handoff=""
            key={source.task.id}
            d={["M", start, y, "C", start + offset, y, end - offset, to, end, to].join(" ")}
            className={
              target.task.status === "running"
                ? "stroke-(--lane-blue)/60"
                : "stroke-muted-foreground/50"
            }
            strokeWidth={1}
            strokeDasharray="3 3"
            vectorEffect="non-scaling-stroke"
          />
        );
      })}
    </svg>
  );
}
function TaskRow({ row, actions }: { row: LaneRow; actions: LaneActions }) {
  const reduced = useReducedMotion();
  return (
    <ul
      aria-label={row.agent.name}
      className="relative m-0 h-12 list-none border-0 border-b border-solid border-border p-0"
    >
      {row.blocks.map((block) => {
        const { left, right, task } = block;
        const width = (right - left) * 100;
        return (
          <motion.li
            key={task.id}
            className="absolute top-2.5 h-7 min-w-0"
            layout={!reduced}
            initial={false}
            style={{
              left: "min(" + left * 100 + "%, calc(100% - 4px))",
              width: "max(4px, " + width + "%)",
            }}
            transition={{ duration: reduced ? 0 : 0.32, ease: "linear" }}
          >
            <LaneTaskButton block={block} agent={row.agent.name} actions={actions} />
          </motion.li>
        );
      })}
    </ul>
  );
}
function LaneTimeline({
  model,
  span,
  actions,
}: {
  model: LaneModel;
  span: number;
  actions: LaneActions;
}) {
  const { rows, links } = model;
  return (
    <div className="grid grid-cols-[2rem_minmax(0,1fr)] px-3 pt-1 pb-3 @min-[520px]/lanes:grid-cols-[154px_minmax(0,1fr)] @min-[520px]/lanes:px-4">
      <div className="pt-5">
        {rows.map((row) => (
          <LaneIdentity key={row.agent.id} row={row} />
        ))}
      </div>
      <div className="relative min-w-0 pt-5">
        <LaneGrid span={span} />
        <div className="relative">
          {links.length > 0 && <LaneHandoffs links={links} height={rows.length * 48} />}
          {rows.map((row) => (
            <TaskRow key={row.agent.id} row={row} actions={actions} />
          ))}
        </div>
      </div>
    </div>
  );
}
function useLaneTime(now: number | undefined) {
  const [time, setTime] = useState(0);
  useEffect(() => {
    if (now !== undefined) return;
    const update = () => setTime(Date.now());
    update();
    const timer = setInterval(update, 1000);
    return () => clearInterval(timer);
  }, [now]);
  return now ?? time;
}
function LaneHeader({ title, model, span }: { title: string; model: LaneModel; span: number }) {
  return (
    <div className="flex min-h-12 flex-wrap items-center gap-x-2.5 gap-y-1 border-0 border-b border-solid border-border px-3 py-2 @min-[520px]/lanes:px-4">
      <span className="inline-flex items-center gap-2 text-[13px] font-medium">
        <Sparkles size={14} aria-hidden className="text-(--lane-blue)" />
        {title}
      </span>
      {model.running > 0 && (
        <span className="hidden items-center gap-1.5 text-muted-foreground @min-[390px]/lanes:inline-flex">
          <span className="size-1.5 rounded-full bg-(--lane-blue)" />
          {model.running} 个运行中
        </span>
      )}
      <output aria-live="polite" className="inline-flex items-center gap-1.5 text-warning">
        {model.waiting > 0 ? (
          <>
            <span className="size-1.5 rounded-full bg-warning" />
            {model.waiting} 个待确认
          </>
        ) : (
          <span className="sr-only">没有待确认任务</span>
        )}
      </output>
      <span className="ml-auto rounded-md bg-muted px-2 py-0.5 text-[11px] text-muted-foreground">
        近 {laneDuration(span)}
      </span>
    </div>
  );
}
export function AgentLanes({
  agents,
  tasks,
  title = "智能体",
  span = 1800000,
  now,
  onOpen,
  onApprove,
  onReject,
  className,
  ...props
}: AgentLanesProps) {
  const clock = useLaneTime(now);
  const windowMs = Math.max(1, span);
  const [answers, setAnswers] = useState(() => new Map<string, LaneAnswer>());
  const model = useMemo(
    () => laneModel(agents, tasks, answers, clock, windowMs),
    [agents, tasks, answers, clock, windowMs],
  );
  function decide(task: LaneTask, approved: boolean) {
    const handler = approved ? onApprove : onReject;
    if (handler) {
      handler(task);
      return;
    }
    setAnswers((old) => new Map(old).set(task.id, { start: task.start, approved, at: clock }));
  }
  return (
    <section {...props} data-slot="agent-lanes" className={cn(laneShell, className)}>
      <LaneHeader title={title} model={model} span={windowMs} />
      <LaneTimeline model={model} span={windowMs} actions={{ decide, onOpen }} />
    </section>
  );
}
