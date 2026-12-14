import { cn } from "@matt-ui/utils";
import { GripVertical, LoaderCircle } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import { useRef, type PointerEvent, type KeyboardEvent } from "react";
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
export function TaskButton(props: TaskProps) {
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
