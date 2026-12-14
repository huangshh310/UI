"use client";
import { cn } from "@matt-ui/utils";
import { Sparkles } from "lucide-react";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { groupTasks, type BoardActions, type Dispatch } from "./delegate-board.model.js";
import { Queues } from "./delegate-board.queues.js";
import type { DelegateBoardProps, DelegateMode, DelegateTask } from "./delegate-board.types.js";
import { boardAction, delegateBoardVariants } from "./delegate-board.variants.js";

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
