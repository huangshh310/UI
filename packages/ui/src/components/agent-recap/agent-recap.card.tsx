import { cn } from "@matt-ui/utils";
import { Check, CircleDashed, LoaderCircle } from "lucide-react";
import { useState, type CSSProperties } from "react";
import type { RecapPoint } from "./agent-recap.model.js";
import type { AgentRecapBaseProps, AgentRecapItem, AgentRecapLabels } from "./agent-recap.types.js";
import { recapButton, recapCard } from "./agent-recap.variants.js";

export interface RecapActions extends Pick<AgentRecapBaseProps, "onAction" | "onUndo" | "onRedo"> {
  announce: (text: string) => void;
  toggle: (event: AgentRecapItem) => void;
  hover: (id: string | null) => void;
  focus: (id: string | null) => void;
}

interface RecapCardProps {
  item: RecapPoint;
  changed: boolean;
  actions: RecapActions;
  number: Intl.NumberFormat;
  labels: AgentRecapLabels;
}

function recapLabels(event: AgentRecapItem, changed: boolean, text: AgentRecapLabels) {
  if (event.kind === "done") {
    return changed
      ? { label: text.redo, tag: text.undone, result: text.redone }
      : { label: text.undo, tag: text.completed, result: text.undone };
  }
  const failed = event.kind === "failed";
  const result = event.doneLabel ?? (failed ? text.fixed : text.handled);
  if (changed) return { label: text.undo, tag: result, result: text.undone };
  return { label: event.action ?? (failed ? text.retryItem : text.handle), tag: null, result };
}

/** 主按钮对应的业务回调；未提供时主按钮不渲染 */
function primaryHandler(actions: RecapActions, event: AgentRecapItem, changed: boolean) {
  const { onAction, onUndo, onRedo } = actions;
  if (event.kind === "done") return changed ? onRedo : onUndo;
  if (changed) return onUndo;
  return onAction && ((item: AgentRecapItem) => onAction(item, "primary"));
}

function useRecapAction({ item: { event }, actions, changed, labels: text }: RecapCardProps) {
  const [pending, setPending] = useState<"review" | "primary" | null>(null);
  const [error, setError] = useState(false);
  const labels = recapLabels(event, changed, text);
  const primary = primaryHandler(actions, event, changed);
  async function run(action: "review" | "primary") {
    const handler =
      action === "review" ? (item: AgentRecapItem) => actions.onAction?.(item, "review") : primary;
    if (pending || !handler) return;
    setError(false);
    try {
      const work = handler(event);
      if (work) {
        setPending(action);
        await work;
      }
    } catch {
      setError(true);
      actions.announce(text.actionName(text.actionFailed, event.title));
      return;
    } finally {
      setPending(null);
    }
    if (action === "primary") {
      actions.toggle(event);
      actions.announce(text.actionName(labels.result, event.title));
    }
  }
  return { pending, error, run, hasPrimary: Boolean(primary), ...labels };
}

interface RecapTagProps {
  error: boolean;
  tag: string | null;
  undone: boolean;
  failedLabel: string;
}

function RecapTag({ error, tag, undone, failedLabel }: RecapTagProps) {
  if (error) return <span className="truncate text-destructive">{failedLabel}</span>;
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

function RecapPending({ label }: { label: string }) {
  return (
    <>
      <LoaderCircle
        aria-hidden
        size={12}
        className="mr-1 inline-block align-middle motion-safe:animate-spin"
      />
      {label}
    </>
  );
}

function RecapControls(props: RecapCardProps) {
  const {
    item: { event },
    changed,
  } = props;
  const { labels: text } = props;
  const { pending, error, run, label, tag, hasPrimary } = useRecapAction(props);
  const undone = event.kind === "done" && changed;
  const focusEvents = {
    onFocus: () => props.actions.focus(event.id),
    onBlur: () => props.actions.focus(null),
  };
  return (
    <div className="flex items-center gap-1" aria-busy={!!pending}>
      <RecapTag error={error} tag={tag} undone={undone} failedLabel={text.actionFailed} />
      <span className="ml-auto" />
      {event.kind === "needs" && !changed && props.actions.onAction && (
        <button
          {...focusEvents}
          type="button"
          className={recapButton}
          aria-label={text.actionName(text.review, event.title)}
          aria-disabled={!!pending}
          onClick={() => void run("review")}
        >
          {pending === "review" ? text.reviewLoading : text.review}
        </button>
      )}
      {hasPrimary && (
        <button
          {...focusEvents}
          type="button"
          className={cn(
            recapButton,
            !tag &&
              "border border-solid border-border bg-card font-medium text-card-foreground shadow-sm dark:bg-accent",
          )}
          aria-label={text.actionName(label, event.title)}
          aria-disabled={!!pending}
          onClick={() => void run("primary")}
        >
          {pending === "primary" ? <RecapPending label={text.pending} /> : label}
        </button>
      )}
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
