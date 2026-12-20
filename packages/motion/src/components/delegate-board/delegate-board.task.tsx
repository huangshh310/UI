import { cn } from "@matt-ui/utils";
import { GripVertical, LoaderCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, type KeyboardEvent, type PointerEvent } from "react";
import type { BoardActions } from "./delegate-board.model.js";
import type { DelegateTask } from "./delegate-board.types.js";
import { taskButton } from "./delegate-board.variants.js";

interface TaskProps {
  task: DelegateTask;
  from: number;
  count: number;
  actions: BoardActions;
  running?: boolean;
}

function handleConfirmOrArrow(
  key: string,
  held: boolean,
  { task, from, count, actions }: TaskProps,
): boolean {
  const { selected, assign, pick } = actions;
  if (held && selected && (key === "ArrowUp" || key === "ArrowDown")) {
    const delta = key === "ArrowUp" ? -1 : 1;
    pick(task, Math.max(-1, Math.min(count - 1, selected.target + delta)));
    return true;
  }
  if (key !== "Enter" && key !== " ") return false;
  if (held && selected) assign(task, selected.target);
  else pick(task, Math.max(0, from));
  return true;
}

function handleKeyAction(key: string, props: TaskProps): boolean {
  const { task, count, actions } = props;
  if (key === "Escape") {
    actions.cancel();
    return true;
  }
  const slot = Number(key);
  if (slot > 0 && slot <= count) {
    actions.assign(task, slot - 1);
    return true;
  }
  const held = actions.selected?.task.id === task.id;
  return handleConfirmOrArrow(key, held, props);
}

function keyboard(event: KeyboardEvent<HTMLButtonElement>, props: TaskProps) {
  if (!props.actions.interactive) return;
  if (handleKeyAction(event.key, props)) event.preventDefault();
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
    if (!actions.interactive || !e.isPrimary || e.button !== 0) return;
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
    e.currentTarget.style.translate = `${x}px ${y}px`;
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

export function TaskButton(props: TaskProps) {
  const { task, from, actions, running } = props;
  const pointer = usePickup(props);
  const held = actions.selected?.task.id === task.id;
  const reduced = useReducedMotion();
  const baseClass = cn(
    taskButton,
    !actions.interactive && "cursor-default active:cursor-default",
    from === -1
      ? "w-full gap-2 rounded-lg bg-card px-2 py-2.5 text-left shadow-sm ring-1 ring-border/60"
      : running
        ? "bg-trail/10 text-trail-strong"
        : "hover:bg-muted",
    held && "ring-2 ring-info",
  );

  if (!actions.interactive) {
    return (
      <div data-delegate-task={task.id} className={baseClass}>
        <TaskContents task={task} from={from} running={running} actions={actions} />
      </div>
    );
  }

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
      className={baseClass}
    >
      <TaskContents task={task} from={from} running={running} actions={actions} />
    </motion.button>
  );
}

function TaskContents({
  task,
  from,
  running,
  actions,
}: Pick<TaskProps, "task" | "from" | "running" | "actions">) {
  return (
    <>
      {from === -1 ? (
        actions.interactive ? (
          <GripVertical aria-hidden size={13} className="shrink-0 text-muted-foreground" />
        ) : null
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
            {actions.labels.estimateMinutes(task.estimate)}
          </span>
        )}
      </span>
    </>
  );
}
