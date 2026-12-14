"use client";
import { useId } from "react";
import { useWindowRows, windowUsage, type WindowState } from "./context-window.state.js";
import { ArrowRight } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { ContextWindowProps } from "./context-window.types.js";
import { windowButton, windowMotion, windowShell } from "./context-window.variants.js";
import { WindowField, WindowReading, windowTokens } from "./context-window.field.js";
import { WindowPartRow } from "./context-window.row.js";

function WindowHead({
  state,
  heading,
  props,
}: {
  state: WindowState;
  heading: string;
  props: ContextWindowProps;
}) {
  const { used, selected, tone, full, warn, percent } = state;
  const { title = "Context window", model, modelIcon, limit } = props;
  return (
    <>
      {" "}
      <div className="flex h-5 items-center justify-between gap-2">
        <span id={heading} className="truncate font-medium">
          {title}
        </span>
        {model && (
          <span className="inline-flex max-w-[55%] items-center gap-1 rounded-md bg-foreground/6 px-1.5 text-[11px] font-medium text-muted-foreground @max-[310px]:max-w-[45%] [&_svg]:size-3 [&_svg]:shrink-0">
            {modelIcon}
            <span className="truncate">{model}</span>
          </span>
        )}
      </div>
      <div aria-hidden className="mt-2.5 flex h-8 items-center gap-2">
        <WindowReading value={selected?.tokens ?? used} />
        <span className="min-w-0 truncate text-[12px] text-muted-foreground">
          {selected?.label ?? `of ${windowTokens(limit)} tokens`}
        </span>
        <span
          className={cn(
            "ml-auto rounded-md px-1.5 text-[12px] font-medium",
            tone,
            full ? "bg-destructive/10" : warn ? "bg-warning/10" : "bg-foreground/6",
          )}
        >
          {percent}%
        </span>
      </div>
      <span className="sr-only">
        {windowTokens(used)} of {windowTokens(limit)} tokens used, {percent} percent
      </span>
    </>
  );
}
function WindowList({ state }: { state: WindowState }) {
  const { rows, open, selected, pending, notice, setHover, toggle, remove, compact } = state;
  return (
    <div className="mx-2 mt-2.5 mb-2">
      {rows.map((row, index) => (
        <WindowPartRow
          key={row.id}
          row={row}
          index={index}
          open={open.includes(row.id)}
          hovered={selected?.id}
          pending={pending}
          saved={!!notice && notice !== "failed" && notice.id === row.id}
          onHover={setHover}
          toggle={() => toggle(row.id)}
          remove={(item) => remove(row.id, item)}
          compact={() => void compact(row)}
        />
      ))}
    </div>
  );
}

function WindowStatus({ state }: { state: WindowState }) {
  const { pending, notice, tone, selected, capacity, full, left, warn } = state;
  if (pending) return <output className="text-muted-foreground">Compacting…</output>;
  if (notice === "failed")
    return <output className="text-destructive">Compaction failed. Try again.</output>;
  if (notice)
    return <output className="text-success">Saved {windowTokens(notice.saved)} tokens</output>;
  if (selected)
    return (
      <output className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
        <span className="text-foreground">{selected.label}</span> ·{" "}
        {Math.round((selected.tokens / capacity) * 100)}% of the window
      </output>
    );
  return (
    <output className={tone}>
      {full ? `Window full · ${left} left` : `${left} ${warn ? "left" : "free"}`}
    </output>
  );
}
function WindowFooter({
  state,
  action,
}: {
  state: WindowState;
  action: ContextWindowProps["action"];
}) {
  return (
    <div className="flex min-h-11 items-center justify-between gap-2 border-0 border-t border-solid border-border py-1.5 pr-2 pl-4 text-[12px]">
      <WindowStatus state={state} />
      {action && (
        <button
          type="button"
          onClick={action.onClick}
          className={cn(
            windowButton,
            "min-h-7 shrink-0 gap-2 bg-card px-2.5 text-[13px] shadow-xs ring-1 ring-border",
          )}
        >
          {action.label}
          <ArrowRight aria-hidden size={13} className="text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
export function ContextWindow({
  parts,
  limit,
  title,
  model,
  modelIcon,
  expanded,
  onExpandedChange,
  compacting,
  onRemoveItem,
  onCompact,
  action,
  warnAt = 0.8,
  cells = 216,
  columns = 36,
  className,
  ...props
}: ContextWindowProps) {
  const heading = useId();
  const controls = { expanded, onExpandedChange, compacting, onRemoveItem, onCompact };
  const state = useWindowRows({ parts, limit, ...controls });
  const usage = windowUsage(state.rows, limit, warnAt);
  const view = { ...state, ...usage };
  return (
    <div data-slot="context-window" className={cn(windowShell, className)} {...props}>
      <style>{windowMotion}</style>
      <fieldset className="m-0 min-w-0 border-0 p-0" aria-labelledby={heading}>
        <div className="px-4 pt-3.5">
          <WindowHead
            state={view}
            heading={heading}
            props={{ parts, limit, title, model, modelIcon }}
          />
          <WindowField
            rows={state.rows}
            limit={usage.capacity}
            cells={cells}
            columns={columns}
            hovered={state.selected?.id}
            pending={state.pending}
          />
        </div>
        <WindowList state={view} />
        <WindowFooter state={view} action={action} />
      </fieldset>
    </div>
  );
}
