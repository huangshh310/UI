/**
 * ContextWindow 的标题栏、读数条、分类列表、状态输出与底栏部件。
 */
import { cn } from "@matt-ui/utils";
import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { WindowField, WindowReading } from "./context-window.field.js";
import { WindowPartRow } from "./context-window.row.js";
import type { WindowState } from "./context-window.state.js";
import type {
  ContextWindowBaseProps,
  ContextWindowData,
  ContextWindowLabels,
} from "./context-window.types.js";
import { windowButton, windowPalette } from "./context-window.variants.js";

export const WindowHeaderBar = ({
  heading,
  title,
  model,
  modelIcon,
}: {
  heading: string;
  title: ReactNode;
  model?: string;
  modelIcon?: ReactNode;
}) => (
  <div data-slot="context-window-header" className="flex h-5 items-center justify-between gap-2">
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
);

const WindowReadingBar = ({
  state,
  limit,
  format,
  labels,
}: {
  state: WindowState;
  limit: number;
  format: (tokens: number) => string;
  labels: ContextWindowLabels;
}) => (
  <>
    <div
      data-slot="context-window-reading"
      aria-hidden="true"
      className="mt-2.5 flex h-8 items-center gap-2"
    >
      <WindowReading value={state.selected?.tokens ?? state.used} format={format} />
      <span className="min-w-0 truncate text-[12px] text-muted-foreground">
        {state.selected?.label ?? labels.ofLimit(format(limit))}
      </span>
      <span
        className={cn(
          "ml-auto rounded-md px-1.5 text-[12px] font-medium",
          state.tone,
          state.full ? "bg-destructive/10" : state.warn ? "bg-warning/10" : "bg-foreground/6",
        )}
      >
        {state.percent}%
      </span>
    </div>
    <span className="sr-only">
      {labels.usageSummary(format(state.used), format(limit), state.percent)}
    </span>
  </>
);

function WindowStatus({
  state,
  format,
  labels,
}: {
  state: WindowState;
  format: (tokens: number) => string;
  labels: ContextWindowLabels;
}) {
  const { pending, notice, tone, selected, capacity, full, left, warn } = state;
  if (pending) return <output className="text-muted-foreground">{labels.compactingStatus}</output>;
  if (notice === "failed") {
    return <output className="text-destructive">{labels.compactFailedStatus}</output>;
  }
  if (notice) {
    return <output className="text-success">{labels.savedStatus(format(notice.saved))}</output>;
  }
  if (selected) {
    const sharePct = Math.round((selected.tokens / capacity) * 100);
    return (
      <output className="min-w-0 text-muted-foreground [overflow-wrap:anywhere]">
        <span className="text-foreground">{selected.label}</span> ·{" "}
        {labels.partShareStatus(sharePct)}
      </output>
    );
  }
  return (
    <output className={tone}>
      {full
        ? labels.windowFullStatus(left)
        : warn
          ? labels.leftStatus(left)
          : labels.freeStatus(left)}
    </output>
  );
}

const WindowFooterBar = ({
  state,
  format,
  labels,
  actionLabel,
  onAction,
}: {
  state: WindowState;
  format: (tokens: number) => string;
  labels: ContextWindowLabels;
  actionLabel?: ReactNode;
  onAction?: () => void;
}) => (
  <div
    data-slot="context-window-footer"
    className="flex min-h-11 items-center justify-between gap-2 border-0 border-t border-solid border-border py-1.5 pr-2 pl-4 text-[12px]"
  >
    <div data-slot="context-window-status">
      <WindowStatus state={state} format={format} labels={labels} />
    </div>
    {onAction && (
      <button
        type="button"
        data-slot="context-window-action"
        onClick={onAction}
        className={cn(
          windowButton,
          "min-h-7 shrink-0 gap-2 bg-card px-2.5 text-[13px] shadow-xs ring-1 ring-border",
        )}
      >
        {actionLabel ?? labels.action}
        <ArrowRight aria-hidden="true" size={13} className="text-muted-foreground" />
      </button>
    )}
  </div>
);

const WindowPartsList = ({
  props,
  state,
  palette,
  format,
  labels,
}: {
  props: ContextWindowBaseProps;
  state: WindowState;
  palette: readonly string[];
  format: (tokens: number) => string;
  labels: ContextWindowLabels;
}) => (
  <div data-slot="context-window-list" className="mx-2 mt-2.5 mb-2">
    {state.rows.map((row, index) => (
      <WindowPartRow
        key={row.id}
        row={row}
        index={index}
        open={state.open.includes(row.id)}
        hovered={state.selected?.id}
        pending={state.pending}
        saved={Boolean(state.notice && state.notice !== "failed" && state.notice.id === row.id)}
        canRemove={Boolean(props.onRemoveItem)}
        canTriggerCompact={Boolean(props.onCompact)}
        palette={palette}
        format={format}
        labels={labels}
        onHover={state.setHover}
        toggle={() => state.toggle(row.id)}
        remove={(item) => state.remove(row.id, item)}
        compact={() => void state.compact(row)}
      />
    ))}
  </div>
);

export const WindowSuccessContent = ({
  props,
  data,
  state,
  format,
  labels,
}: {
  props: ContextWindowBaseProps;
  data: ContextWindowData;
  state: WindowState;
  format: (tokens: number) => string;
  labels: ContextWindowLabels;
}) => {
  const palette = props.palette ?? windowPalette;
  return (
    <>
      <div className="px-4">
        <WindowReadingBar state={state} limit={data.limit} format={format} labels={labels} />
        <WindowField
          rows={state.rows}
          limit={state.capacity}
          cells={props.cells ?? 216}
          columns={props.columns ?? 36}
          palette={palette}
          hovered={state.selected?.id}
          pending={state.pending}
        />
      </div>
      <WindowPartsList
        props={props}
        state={state}
        palette={palette}
        format={format}
        labels={labels}
      />
      <WindowFooterBar
        state={state}
        format={format}
        labels={labels}
        actionLabel={props.actionLabel}
        onAction={props.onAction}
      />
    </>
  );
};
