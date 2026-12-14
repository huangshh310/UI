// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { GripVertical, LoaderCircle, Sparkles } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type PointerEvent,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const delegateBoardVariants =
  "@container/delegate mx-auto w-full max-w-[756px] min-w-0 rounded-xl bg-card font-sans text-xs leading-4 text-card-foreground shadow-sm ring-1 ring-border select-none [&_*]:box-border";
export const taskButton =
  "relative m-0 flex max-w-full touch-none appearance-none items-center gap-1 rounded-md border-0 p-1 font-[inherit] text-inherit outline-none focus-visible:ring-2 focus-visible:ring-ring cursor-grab active:cursor-grabbing";
export const boardAction =
  "m-0 inline-flex shrink-0 cursor-pointer appearance-none items-center gap-2 rounded-md border-0 bg-transparent p-1 font-[inherit] text-muted-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring";
export type DelegateMode = "manual" | "auto";
export interface DelegateAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
  current?: number;
  rate?: number;
}
export interface DelegateTask {
  id: string;
  title: string;
  estimate: number;
  tools?: readonly ReactNode[];
  agentId?: string | null;
}
export interface DelegateBoardProps extends Omit<ComponentProps<"div">, "children"> {
  agents: readonly DelegateAgent[];
  tasks: readonly DelegateTask[];
  now?: number;
  formatCost?: (amount: number) => string;
  onAssign?: (taskId: string, agentId: string | null) => void;
  mode?: DelegateMode;
  defaultMode?: DelegateMode;
  onModeChange?: (mode: DelegateMode) => void;
  suggestion?: { taskId: string; agentId: string } | null;
}
interface Queue {
  agent: DelegateAgent;
  minutes: number;
  tasks: DelegateTask[];
  cost: number;
}
interface Dispatch {
  task: DelegateTask;
  target: number;
}
interface BoardView {
  queues: Queue[];
  pile: DelegateTask[];
  cost: number;
  priced: boolean;
  auto?: Dispatch;
}
interface BoardActions {
  selected?: Dispatch;
  pick: (task: DelegateTask, target: number) => void;
  cancel: () => void;
  assign: (task: DelegateTask, target: number) => void;
  now?: number;
  price: NonNullable<DelegateBoardProps["formatCost"]>;
  instructions: string;
  automatic: boolean;
}
function groupTasks(
  agents: readonly DelegateAgent[],
  tasks: readonly DelegateTask[],
  local: ReadonlyMap<string, string | null>,
): BoardView {
  const lookup = new Map<string, Queue>();
  for (const agent of agents)
    lookup.set(agent.id, { agent, minutes: agent.current ?? 0, cost: 0, tasks: [] });
  const pile: DelegateTask[] = [];

  for (const task of tasks) {
    const id = local.has(task.id) ? local.get(task.id) : task.agentId;
    const queue = id == null ? undefined : lookup.get(id);
    if (!queue) {
      pile.push(task);
      continue;
    }
    if (queue.tasks.length || queue.agent.current === undefined) queue.minutes += task.estimate;
    queue.tasks.push(task);
  }
  return queueTotals([...lookup.values()], pile);
}
function queueTotals(queues: Queue[], pile: DelegateTask[]) {
  let cost = 0;
  for (const queue of queues) {
    queue.cost = queue.minutes * (queue.agent.rate ?? 0);
    cost += queue.cost;
  }
  let first = 0;
  queues.forEach((queue, index) => {
    if (queue.minutes < queues[first]!.minutes) first = index;
  });
  const auto = pile[0] && queues.length ? { task: pile[0], target: first } : undefined;
  return { queues, pile, cost, priced: queues.some((q) => q.agent.rate !== undefined), auto };
}
function busyUntil(now: number | undefined, minutes: number) {
  if (!minutes) return "Free";
  if (now === undefined) return "Busy · " + minutes + " min";
  const date = new Date(now + minutes * 60000);
  const nextDay = new Date(now).toDateString() !== date.toDateString();
  return (
    "Busy until " +
    date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      weekday: nextDay ? "short" : undefined,
    })
  );
}
interface LaneProps {
  queue: Queue;
  actions: BoardActions;
  index: number;
  count: number;
}
function AgentSummary({ queue, actions, index }: LaneProps) {
  const { agent } = queue;
  const { selected, price } = actions;
  return (
    <div className="flex flex-wrap items-start gap-2">
      <span className="grid size-7 shrink-0 place-items-center rounded-md bg-card font-semibold shadow-sm ring-1 ring-border">
        {agent.avatar ?? agent.name.at(0)}
      </span>
      <div className="min-w-0 flex-1">
        <div className="truncate text-[13px] font-medium">
          {!!selected && <span className="mr-1 text-muted-foreground">{index + 1}</span>}
          {agent.name}
        </div>
        <div className="truncate text-muted-foreground">
          {agent.model} {agent.rate !== undefined && price(agent.rate) + "/min"}
        </div>
      </div>
      <Availability queue={queue} actions={actions} index={index} />
    </div>
  );
}
function OverflowTasks({ tasks }: { tasks: Queue["tasks"] }) {
  const id = useId();
  return (
    <li className="group/more relative">
      <button type="button" className={boardAction} aria-describedby={id}>
        +{tasks.length - 3}
      </button>
      <span
        role="tooltip"
        id={id}
        className="absolute right-0 bottom-full z-(--ui-z-tooltip) hidden w-44 rounded-lg bg-popover p-2 text-popover-foreground shadow-md group-hover/more:block group-focus-within/more:block"
      >
        {tasks.slice(3).map((t) => (
          <span key={t.id} className="block break-words">
            {t.title}
          </span>
        ))}
      </span>
    </li>
  );
}
function QueueLane(props: LaneProps) {
  const { queue, actions, index, count } = props;
  return (
    <div
      data-delegate-target={index}
      className={cn(
        "min-h-[78px] rounded-lg px-2 py-2.5 transition-colors motion-reduce:transition-none",
        actions.selected?.target === index && "bg-trail/5 ring-1 ring-trail/40",
      )}
    >
      <AgentSummary {...props} />
      <ul
        aria-label={queue.agent.name}
        className="m-0 mt-1 flex list-none flex-wrap items-center gap-1 p-0 pl-9"
      >
        {queue.tasks.slice(0, 3).map((task, i) => (
          <li className="min-w-0 max-w-full" key={task.id}>
            <TaskButton
              task={task}
              from={index}
              count={count}
              actions={actions}
              running={i === 0}
            />
          </li>
        ))}
        {queue.tasks.length > 3 && <OverflowTasks tasks={queue.tasks} />}
      </ul>
    </div>
  );
}
function Queues({ view, actions }: { view: BoardView; actions: BoardActions }) {
  const uid = useId();
  return (
    <div className="grid gap-5 p-3 @min-[560px]/delegate:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
      <section
        data-delegate-target="-1"
        aria-label={"Unassigned " + uid}
        className={cn(
          "min-w-0 rounded-lg bg-muted/30 p-2",
          actions.selected?.target === -1 && "ring-1 ring-info",
        )}
      >
        <div className="mb-3 text-muted-foreground">
          Unassigned{" "}
          <span className="ml-1 rounded-sm bg-card px-1 py-0.5 tabular-nums">
            {view.pile.length}
          </span>
        </div>
        <div className="grid gap-2">
          {view.pile.map((task) => (
            <TaskButton
              key={task.id}
              task={task}
              from={-1}
              count={view.queues.length}
              actions={actions}
            />
          ))}
          {!view.pile.length && (
            <div className="py-6 text-center text-muted-foreground">All tasks assigned</div>
          )}
        </div>
      </section>
      <section aria-label={"Agents " + uid} className="min-w-0">
        <div className="mb-1 flex items-center justify-between px-1 text-muted-foreground">
          Agents{view.priced && <span>{actions.price(view.cost)} in queues</span>}
        </div>
        {view.queues.map((queue, index) => (
          <QueueLane
            key={queue.agent.id}
            queue={queue}
            actions={actions}
            index={index}
            count={view.queues.length}
          />
        ))}
      </section>
    </div>
  );
}

function Availability({ queue, actions, index }: Omit<LaneProps, "count">) {
  const { agent, minutes, tasks } = queue;
  const { selected, price, now } = actions;
  const proposed =
    selected?.target === index && !tasks.includes(selected.task) ? selected.task : undefined;
  return (
    <div
      className={cn(
        "rounded-md px-1.5 py-0.5",
        proposed
          ? "bg-trail/10 text-trail-strong"
          : minutes
            ? "bg-muted"
            : "bg-success/10 text-success",
      )}
    >
      {busyUntil(now, minutes + (proposed?.estimate ?? 0))}
      {proposed && agent.rate !== undefined && " · +" + price(proposed.estimate * agent.rate)}
    </div>
  );
}
interface TaskProps {
  task: DelegateTask;
  from: number;
  count: number;
  actions: BoardActions;
  running?: boolean;
}
function keyboard(
  event: KeyboardEvent<HTMLButtonElement>,
  { task, from, count, actions }: TaskProps,
) {
  const { key } = event;
  const { selected, assign, cancel, pick } = actions;
  const held = selected?.task.id === task.id;
  if (key === "Escape") cancel();
  else if (Number(key) > 0 && Number(key) <= count) assign(task, Number(key) - 1);
  else if (held && ["ArrowUp", "ArrowDown"].includes(key))
    pick(task, Math.max(-1, Math.min(count - 1, selected.target + (key === "ArrowUp" ? -1 : 1))));
  else if (["Enter", " "].includes(key)) {
    if (held) assign(task, selected.target);
    else pick(task, Math.max(0, from));
  } else return;
  event.preventDefault();
}
function dropIndex(event: PointerEvent<HTMLButtonElement>) {
  const destination = document
    .elementFromPoint(event.clientX, event.clientY)
    ?.closest<HTMLElement>("[data-delegate-target]");
  const root = event.currentTarget.closest("[data-slot=delegate-board]");
  return destination && root?.contains(destination)
    ? Number(destination.dataset.delegateTarget)
    : -2;
}
function usePickup({ task, actions, from }: TaskProps) {
  const origin = useRef<{ x: number; y: number; drag: boolean } | null>(null);
  function onPointerDown(e: PointerEvent<HTMLButtonElement>) {
    if (!e.isPrimary || e.button !== 0) return;
    origin.current = { x: e.clientX, y: e.clientY, drag: false };
    e.currentTarget.setPointerCapture(e.pointerId);
  }
  function onPointerMove(e: PointerEvent<HTMLButtonElement>) {
    const p = origin.current;
    if (!p || !e.isPrimary) return;
    const x = e.clientX - p.x;
    const y = e.clientY - p.y;
    if (!p.drag && Math.hypot(x, y) < 4) return;
    p.drag = true;
    e.currentTarget.style.translate = x + "px " + y + "px";
    e.currentTarget.style.pointerEvents = "none";
    e.currentTarget.style.zIndex = "var(--ui-z-overlay)";
    actions.pick(task, dropIndex(e));
  }
  function release(e: PointerEvent<HTMLButtonElement>) {
    const p = origin.current;
    if (!p) return;
    origin.current = null;
    const target = p.drag ? dropIndex(e) : from;
    const style = e.currentTarget.style;
    style.translate = "";
    style.pointerEvents = "";
    style.zIndex = "";
    if (e.type !== "pointerup") actions.cancel();
    else if (p.drag) {
      if (target >= -1) actions.assign(task, target);
      else actions.cancel();
    } else if (actions.selected?.task.id === task.id) actions.cancel();
    else actions.pick(task, Math.max(0, from));
  }
  return {
    onPointerDown,
    onPointerMove,
    onPointerUp: release,
    onPointerCancel: release,
    onLostPointerCapture: release,
  };
}
function TaskButton(props: TaskProps) {
  const { task, from, actions, running } = props;
  const pointer = usePickup(props);
  const held = actions.selected?.task.id === task.id;
  const reduced = useReducedMotion();
  return (
    <motion.button
      type="button"
      initial={false}
      animate={{ y: reduced ? 0 : [4, 0] }}
      transition={{ type: "spring", stiffness: 350, damping: 30 }}
      data-delegate-task={task.id}
      aria-pressed={held}
      aria-describedby={actions.instructions}
      {...pointer}
      onKeyDown={(e) => keyboard(e, props)}
      className={cn(
        taskButton,
        from === -1
          ? "w-full gap-2 rounded-lg bg-card px-2 py-2.5 text-left shadow-sm ring-1 ring-border/60"
          : running
            ? "bg-trail/10 text-trail-strong"
            : "hover:bg-muted",
        held && "ring-2 ring-info",
      )}
    >
      <TaskContents task={task} from={from} running={running} />
    </motion.button>
  );
}

function TaskContents({ task, from, running }: Pick<TaskProps, "task" | "from" | "running">) {
  return (
    <>
      {" "}
      {from === -1 ? (
        <GripVertical aria-hidden size={13} className="shrink-0 text-muted-foreground" />
      ) : (
        running && (
          <LoaderCircle aria-hidden size={12} className="shrink-0 motion-safe:animate-spin" />
        )
      )}
      {from !== -1 && !running && task.tools && (
        <span aria-hidden className="flex shrink-0 gap-1">
          {task.tools}
        </span>
      )}
      <span className="min-w-0">
        <span
          title={task.title}
          className={cn("block truncate", from === -1 && "text-[13px] font-medium")}
        >
          {task.title}
        </span>
        {from === -1 && (
          <span className="mt-1 flex items-center gap-1 text-xs text-muted-foreground [&_svg]:shrink-0">
            <span aria-hidden className="inline-flex items-center gap-1">
              {task.tools}
            </span>{" "}
            ~{task.estimate} min
          </span>
        )}
      </span>
    </>
  );
}
const dollars = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
function useClock(now: number | undefined) {
  const [time, tick] = useState<number>();
  useEffect(() => {
    if (now !== undefined) return;
    const first = requestAnimationFrame(() => tick(Date.now()));
    const clock = setInterval(() => tick(Date.now()), 15000);
    return () => {
      cancelAnimationFrame(first);
      clearInterval(clock);
    };
  }, [now]);
  return now ?? time;
}
function useAuto(next: Dispatch | undefined, assign: BoardActions["assign"]) {
  const scheduled = useRef(assign);
  useEffect(() => {
    scheduled.current = assign;
  }, [assign]);
  useEffect(() => {
    if (!next) return;
    const timer = setTimeout(() => scheduled.current(next.task, next.target), 1000);
    return () => clearTimeout(timer);
  }, [next]);
}
function useTaskFocus() {
  const root = useRef<HTMLDivElement>(null);
  const pending = useRef<string | null>(null);
  useEffect(() => {
    if (pending.current === null) return;
    const item = Array.from(
      root.current?.querySelectorAll<HTMLButtonElement>("[data-delegate-task]") ?? [],
    ).find((n) => n.dataset.delegateTask === pending.current);
    item?.focus({ preventScroll: true });
    pending.current = null;
  });
  function requestFocus(id: string) {
    pending.current = id;
  }
  return { root, requestFocus };
}
function useAllocation(
  { agents, tasks, onAssign, now, formatCost = dollars.format, suggestion }: DelegateBoardProps,
  automatic: boolean,
) {
  const [moves, setMoves] = useState(new Map<string, string | null>());
  const [picked, setPicked] = useState<Dispatch>();
  const [status, say] = useState("");
  const view = useMemo(() => groupTasks(agents, tasks, moves), [agents, tasks, moves]);
  const { root, requestFocus } = useTaskFocus();
  function assign(task: DelegateTask, target: number) {
    const agent = agents[target];
    const id = agent?.id ?? null;
    setPicked(undefined);
    if (!automatic) requestFocus(task.id);
    if (onAssign) onAssign(task.id, id);
    else setMoves(new Map(moves).set(task.id, id));
    say(task.title + " → " + (agent?.name ?? "Unassigned"));
  }
  function pick(task: DelegateTask, target: number) {
    if (picked?.task === task && picked.target === target) return;
    setPicked({ task, target });
    say(
      "Picked up " + task.title + ". Choose an agent with the arrow keys, Enter to hand it over.",
    );
  }
  useAuto(automatic && !picked ? view.auto : undefined, assign);
  const suggested = tasks.find((t) => t.id === suggestion?.taskId);
  const selected =
    picked ??
    (suggested
      ? { task: suggested, target: agents.findIndex((a) => a.id === suggestion?.agentId) }
      : undefined);
  const actions: BoardActions = {
    selected,
    assign,
    pick,
    cancel: () => {
      setPicked(undefined);
      say("Assignment cancelled");
    },
    instructions: useId(),
    now: useClock(now),
    price: formatCost,
    automatic,
  };
  return { view, actions, status, root };
}
function BoardHeader({
  title,
  automatic,
  toggle,
}: {
  title: string;
  automatic: boolean;
  toggle: () => void;
}) {
  return (
    <div className="flex items-center gap-2 border-0 border-b border-solid border-border px-4 py-3">
      <Sparkles aria-hidden size={14} className="shrink-0 text-info" />
      <span className="truncate text-sm font-medium">{title}</span>
      <span className="hidden truncate text-muted-foreground @min-[560px]/delegate:block">
        {automatic ? "New tasks go to whoever is free first" : "Drag a task onto an agent"}
      </span>
      <button
        type="button"
        role="switch"
        aria-checked={automatic}
        className={cn(boardAction, "ml-auto")}
        onClick={toggle}
      >
        Auto
        <span
          aria-hidden
          className={cn(
            "flex h-4 w-7 items-center rounded-full p-0.5",
            automatic ? "bg-info" : "bg-input",
          )}
        >
          <span
            className={cn(
              "size-3 rounded-full bg-card shadow-sm transition-transform motion-reduce:transition-none",
              automatic && "translate-x-3",
            )}
          />
        </span>
      </button>
    </div>
  );
}
export function DelegateBoard(props: DelegateBoardProps) {
  const {
    agents,
    tasks,
    mode,
    defaultMode = "manual",
    onModeChange,
    now,
    onAssign,
    formatCost,
    suggestion,
    title = "Delegate",
    className,
    ...rest
  } = props;
  const [internal, setMode] = useState<DelegateMode>(defaultMode);
  const automatic = (mode ?? internal) === "auto";
  const { view, actions, root, status } = useAllocation(
    { agents, tasks, now, onAssign, formatCost, suggestion },
    automatic,
  );
  function toggle() {
    const value = automatic ? "manual" : "auto";
    setMode(value);
    onModeChange?.(value);
    actions.cancel();
  }
  return (
    <div {...rest} data-slot="delegate-board" className={cn(delegateBoardVariants, className)}>
      <div ref={root}>
        <BoardHeader title={title} automatic={automatic} toggle={toggle} />
        <Queues view={view} actions={actions} />
      </div>
      <span className="sr-only" id={actions.instructions}>
        Drag to an agent or press Enter, choose with arrow keys and press Enter again. Number keys
        assign directly.
      </span>
      <output className="sr-only">{status}</output>
    </div>
  );
}
