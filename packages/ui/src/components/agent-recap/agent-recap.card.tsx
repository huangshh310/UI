import { cn } from "@matt-ui/utils";
import { Check, CircleDashed, LoaderCircle } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { RecapItem } from "./agent-recap.model.js";
import type { AgentRecapProps, RecapEvent } from "./agent-recap.types.js";
import { recapButton, recapCard } from "./agent-recap.variants.js";

export interface RecapActions extends Pick<AgentRecapProps, "onAction" | "onUndo" | "onRedo"> {
  announce: (text: string) => void;
  toggle: (event: RecapEvent) => void;
  hover: (id: string | null) => void;
  focus: (id: string | null) => void;
}

interface RecapCardProps {
  item: RecapItem;
  changed: boolean;
  actions: RecapActions;
  number: Intl.NumberFormat;
}

function recapLabels(event: RecapEvent, changed: boolean) {
  if (event.kind === "done") {
    return changed
      ? { label: "重做", tag: "已撤销", result: "已重做" }
      : { label: "撤销", tag: "已完成", result: "已撤销" };
  }
  const failed = event.kind === "failed";
  const result = event.doneLabel ?? (failed ? "已修复" : "已处理");
  if (changed) return { label: "撤销", tag: result, result: "已撤销" };
  return { label: event.action ?? (failed ? "重试" : "处理"), tag: null, result };
}

function runRecapAction(
  actions: RecapActions,
  event: RecapEvent,
  changed: boolean,
  review: boolean,
) {
  if (review) return actions.onAction?.(event, "review");
  if (event.kind === "done" && changed) return actions.onRedo?.(event);
  if (changed || event.kind === "done") return actions.onUndo?.(event);
  return actions.onAction?.(event, "primary");
}

function useRecapAction({ item: { event }, actions, changed }: RecapCardProps) {
  const [pending, setPending] = useState<"review" | "primary" | null>(null);
  const [error, setError] = useState(false);
  const labels = recapLabels(event, changed);
  async function run(action: "review" | "primary") {
    if (pending) return;
    setError(false);
    const review = action === "review";
    try {
      const work = runRecapAction(actions, event, changed, review);
      if (work) {
        setPending(action);
        await work;
      }
    } catch {
      setError(true);
      actions.announce(`操作失败：${event.title}`);
      return;
    } finally {
      setPending(null);
    }
    if (!review) {
      actions.toggle(event);
      actions.announce(`${labels.result}：${event.title}`);
    }
  }
  return { pending, error, run, ...labels };
}

function RecapTag({ error, tag, undone }: { error: boolean; tag: string | null; undone: boolean }) {
  if (error) return <span className="truncate text-destructive">操作失败</span>;
  if (!tag) return null;
  return (
    <span
      className={cn(
        "truncate rounded-sm px-1.5 py-0.5 text-[11px] font-medium",
        undone ? "bg-muted text-muted-foreground" : "bg-success/10 text-success",
      )}
    >
      {tag}
    </span>
  );
}

function RecapPending() {
  return (
    <>
      <LoaderCircle
        aria-hidden
        size={12}
        className="mr-1 inline-block align-middle motion-safe:animate-spin"
      />
      处理中
    </>
  );
}

function RecapControls(props: RecapCardProps) {
  const {
    item: { event },
    changed,
  } = props;
  const { pending, error, run, label, tag } = useRecapAction(props);
  const undone = event.kind === "done" && changed;
  const focusEvents = {
    onFocus: () => props.actions.focus(event.id),
    onBlur: () => props.actions.focus(null),
  };
  return (
    <div className="flex items-center gap-1" aria-busy={!!pending}>
      <RecapTag error={error} tag={tag} undone={undone} />
      <span className="ml-auto" />
      {event.kind === "needs" && !changed && props.actions.onAction && (
        <button
          {...focusEvents}
          type="button"
          className={recapButton}
          aria-label={`查看：${event.title}`}
          aria-disabled={!!pending}
          onClick={() => void run("review")}
        >
          {pending === "review" ? "加载中" : "查看"}
        </button>
      )}
      <button
        {...focusEvents}
        type="button"
        className={cn(
          recapButton,
          !tag &&
            "border border-solid border-border bg-card font-medium text-card-foreground shadow-sm dark:bg-accent",
        )}
        aria-label={`${label}：${event.title}`}
        aria-disabled={!!pending}
        onClick={() => void run("primary")}
      >
        {pending === "primary" ? <RecapPending /> : label}
      </button>
    </div>
  );
}

function RecapDescription({ item, changed, number }: RecapCardProps) {
  const { event, date, time } = item;
  const resolved = changed && event.kind !== "done";
  const failed = !changed && event.kind === "failed";
  return (
    <div className="flex min-w-0 gap-2">
      <span
        aria-hidden
        className={cn(
          "mt-0.5 grid size-4 shrink-0 place-items-center rounded-sm",
          resolved && "bg-success/10 text-success",
        )}
      >
        {resolved ? <Check size={12} /> : (event.logo ?? <CircleDashed size={13} />)}
      </span>
      <div className="min-w-0 flex-1">
        <div
          className={cn(
            "truncate text-[13px] leading-5 font-medium",
            changed && "text-muted-foreground",
          )}
          title={event.title}
        >
          {event.title}
        </div>
        <div className="mt-0.5 flex items-center gap-2 text-muted-foreground">
          <span
            className={cn("flex-1 truncate", failed && "text-destructive")}
            title={event.detail}
          >
            {event.detail}
          </span>
          {event.count != null && (
            <span className="rounded-sm bg-muted px-1 text-[11px] tabular-nums">
              {number.format(event.count)}
            </span>
          )}
          <time className="shrink-0 text-[11px] tabular-nums" dateTime={date.toISOString()}>
            {time}
          </time>
        </div>
      </div>
    </div>
  );
}

export function RecapCard(props: RecapCardProps) {
  const { item, actions, changed } = props;
  const { id } = item.event;
  return (
    <li
      className={cn(recapCard, changed && "bg-card/60")}
      data-slot="recap-card"
      style={{ "--recap-delay": `${item.delay}ms` } as CSSProperties}
      onPointerEnter={() => actions.hover(id)}
      onPointerLeave={() => actions.hover(null)}
    >
      <RecapDescription {...props} />
      <RecapControls {...props} />
    </li>
  );
}
