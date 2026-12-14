// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { Tooltip } from "@base-ui/react/tooltip";
import { File, FlaskConical, Layers, Search, Settings, SquareTerminal, Wrench } from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type ReactElement,
  type ReactNode,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from "react";

export const compactionShell =
  "@container box-border w-full max-w-[460px] min-w-0 rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border [&_*]:box-border";

export const entryColors = {
  system: "text-muted-foreground/55",
  tools: "text-context-tools",
  user: "text-context-user",
  assistant: "text-trail",
  tool: "text-context-tool",
  file: "text-context-file",
  summary: "text-context-summary",
} satisfies Record<ContextEntryKind, string>;

export const compactionFocus =
  "outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const compactionMotion = `
@keyframes matt-compact-sweep {from{transform:translateX(-100%)}to{transform:translateX(300%)}}
@keyframes matt-compact-enter {from{opacity:0;transform:translateY(4px)}}
@keyframes matt-compact-pulse {50%{opacity:.35}}
`;

export const compactionSweep =
  "pointer-events-none absolute inset-y-0 left-0 w-1/2 motion-safe:animate-[matt-compact-sweep_calc(var(--ui-duration-slow)*4)_linear_infinite]";
export const compactionEnter =
  "animate-[matt-compact-enter_var(--ui-duration-normal)_ease-out] motion-reduce:animate-none";
export type ContextEntryKind =
  "system" | "tools" | "user" | "assistant" | "tool" | "file" | "summary";

export interface ContextEntryApp {
  name: string;
  /** 24 × 24 坐标系的单色路径。提供 icon 时优先使用 icon。 */
  path?: string;
  icon?: ReactNode;
  color?: string;
  tile?: string;
}

export interface ContextEntry {
  id: string;
  kind: ContextEntryKind;
  label: string;
  tokens: number;
  /** 摘要替换的原始记录。没有明细时也可单独提供压缩前用量和条数。 */
  replaces?: readonly ContextEntry[];
  before?: number;
  count?: number;
  apps?: readonly ContextEntryApp[];
  total?: number;
}

export interface ContextCompactionProps extends Omit<ComponentProps<"div">, "children"> {
  entries: readonly ContextEntry[];
  /** 上下文窗口容量，单位为 token。 */
  limit: number;
  /** 自动压缩阈值占容量的比例，默认 0.8。 */
  threshold?: number;
  compacting?: readonly string[];
  model?: string;
  /** 请求手动压缩。由调用方选择记录并在完成后将其替换为摘要。 */
  onCompact?: () => void;
  compactDisabled?: boolean;
  rows?: number;
}
const PixelMark = ({ agent = false }: { agent?: boolean }) => (
  <svg aria-hidden="true" width="12" height="12" viewBox="0 0 12 12" fill="currentColor">
    <path
      d={
        agent
          ? "M5 0h3v3H5zM0 4h3v3H0zM9 4h3v3H9zM0 9h3v3H0zM9 9h3v3H9z"
          : "M0 0h3v3H0zM4.5 0h3v3h-3zM9 0h3v3H9zM0 4.5h3v3H0zM4.5 4.5h3v3h-3zM9 4.5h3v3H9zM0 9h3v3H0zM4.5 9h3v3h-3zM9 9h3v3H9z"
      }
    />
  </svg>
);

const entryIcons = {
  system: <Settings size={15} strokeWidth={1.65} />,
  tools: <Wrench size={15} strokeWidth={1.65} />,
  summary: <Layers size={15} strokeWidth={1.65} />,
};

const EntryIcon = ({ entry }: { entry: ContextEntry }) => {
  const { kind, label } = entry;
  if (kind === "user" || kind === "assistant") return <PixelMark agent={kind === "assistant"} />;
  if (kind === "file") {
    const ext = label.split(".").at(-1);
    return (
      <span className="relative grid place-items-center">
        <File size={18} strokeWidth={1.25} className="text-muted-foreground/50" />
        {ext && ext.length <= 3 && (
          <span className="absolute bottom-0.5 text-[5px] leading-none font-bold text-trail-strong uppercase">
            {ext}
          </span>
        )}
      </span>
    );
  }
  if (kind !== "tool") return entryIcons[kind];
  if (label.startsWith("search")) return <Search size={15} strokeWidth={1.65} />;
  if (label.startsWith("run_tests")) return <FlaskConical size={15} strokeWidth={1.65} />;
  return <SquareTerminal size={15} strokeWidth={1.65} />;
};

const AppMark = ({ app }: { app: ContextEntryApp }) => (
  <span
    aria-hidden="true"
    style={{ color: app.color, backgroundColor: app.tile }}
    className="grid size-4 shrink-0 place-items-center rounded-sm bg-popover text-[10px] leading-none font-semibold text-popover-foreground shadow-xs ring-1 ring-border [&_svg]:size-3"
  >
    {app.icon ??
      (app.path ? (
        <svg viewBox="0 0 24 24" fill="currentColor">
          <path d={app.path} />
        </svg>
      ) : (
        app.name.slice(0, 1)
      ))}
  </span>
);

const EntryMeta = ({ entry }: { entry: ContextEntry }) => {
  if (entry.kind === "summary") {
    const { count, before } = summaryStats(entry);
    return (
      <span className="hidden shrink-0 gap-1 text-xs text-muted-foreground @[390px]:flex">
        {count}
        {count && before && " · "}
        {before && <s>{before}</s>}
      </span>
    );
  }
  const { apps } = entry;
  if (!apps?.length) return null;
  const extra = (entry.total ?? apps.length) - 3;
  return (
    <span className="ml-3 flex shrink-0 -space-x-0.5">
      {apps.slice(0, 3).map((app) => (
        <AppMark key={app.name} app={app} />
      ))}
      {extra > 0 && <span className="pl-1.5 text-xs text-muted-foreground">+{extra}</span>}
    </span>
  );
};

const EntryContent = ({ entry, preview = false }: { entry: ContextEntry; preview?: boolean }) => {
  const { kind, label, tokens } = entry;
  return (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "grid size-4 shrink-0 place-items-center",
          kind === "user" ? "text-foreground" : entryColors[kind],
        )}
      >
        <EntryIcon entry={entry} />
      </span>
      <span
        className={cn(
          "min-w-0 truncate",
          (kind === "system" || kind === "tools" || preview) && "text-muted-foreground",
        )}
      >
        {label}
      </span>
      {!preview && <EntryMeta entry={entry} />}
      <span className="ml-auto shrink-0 text-right text-xs text-muted-foreground tabular-nums">
        {tokenLabel(tokens)}
      </span>
    </>
  );
};

const EntryPreview = ({ entry }: { entry: ContextEntry }) => {
  const { count, before } = summaryStats(entry);
  const summary = entry.kind === "summary";
  return (
    <>
      <div className="mb-1.5 flex items-center justify-between gap-2 font-medium">
        <span className="min-w-0 truncate">
          {summary && count ? `${count} in one summary` : entry.label}
        </span>
        <span className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums">
          {before && `${before} → `}
          {tokenLabel(entry.tokens)}
          {!summary && " tokens"}
        </span>
      </div>
      {entry.apps && (
        <div className="grid grid-cols-2 gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {entry.apps.map((app) => (
            <div key={app.name} className="flex h-6 items-center gap-2">
              <AppMark app={app} />
              <span className="truncate">{app.name}</span>
            </div>
          ))}
        </div>
      )}
      {entry.replaces?.map((item) => (
        <div key={item.id} className="flex h-6 items-center gap-2 text-xs">
          <EntryContent entry={item} preview />
        </div>
      ))}
    </>
  );
};
interface MeterProps extends Pick<ContextCompactionProps, "entries" | "limit" | "title" | "model"> {
  threshold: number;
  busy: ReadonlySet<string>;
  state: ReturnType<typeof useContextCompaction>;
}

const MeterHeading = ({ title, model, busy, threshold, share }: MeterProps & { share: number }) => (
  <div className="flex h-5 items-center gap-2">
    <span className="min-w-0 truncate font-medium">{title}</span>
    {model && (
      <span
        className={cn(
          "max-w-[40%] truncate rounded-md bg-foreground/5 px-1.5 text-xs leading-5 text-muted-foreground",
          busy.size > 0 && "hidden @[380px]:block",
        )}
      >
        {model}
      </span>
    )}
    <span className="ml-auto flex shrink-0 items-center gap-3.5 tabular-nums">
      {busy.size > 0 && (
        <span
          aria-hidden="true"
          className="flex items-center gap-1.5 rounded-md bg-trail/10 px-2 text-xs leading-5 text-trail-strong"
        >
          <span className="inline-flex motion-safe:animate-[matt-compact-pulse_calc(var(--ui-duration-slow)*2)_infinite]">
            <PixelMark agent />
          </span>
          Compacting {busy.size}
        </span>
      )}
      <span className={cn("text-xs font-medium", share >= threshold && "text-warning")}>
        {Math.round(share * 100)}%
      </span>
    </span>
  </div>
);

const ThresholdMark = ({ threshold }: { threshold: number }) => (
  <svg
    width="2"
    height="16"
    className="pointer-events-none absolute -top-1 text-conflict"
    style={{ left: `calc(${threshold * 100}% - 1px)` }}
  >
    <path d="M.5 0v16" stroke="currentColor" strokeDasharray="2 2" />
  </svg>
);

const MeterSlices = ({
  entries,
  busy,
  state,
  threshold,
  remaining,
}: MeterProps & { remaining: number }) => (
  <div aria-hidden="true" className="relative mt-4 mb-2">
    <div
      className="flex h-2 overflow-hidden rounded-sm bg-foreground/5"
      onMouseLeave={() => state.highlight()}
    >
      {entries.map((entry) => (
        <span
          key={entry.id}
          onMouseEnter={() => state.highlight(entry.id)}
          style={{ flexGrow: entry.tokens }}
          className={cn(
            "relative h-full basis-0 overflow-hidden bg-current transition-[flex-grow,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none",
            entryColors[entry.kind],
            (state.active || state.legend) && !state.matches(entry) && "opacity-35",
          )}
        >
          <span className="absolute inset-y-0 right-0 w-px max-w-1/3 bg-card" />
          {busy.has(entry.id) && (
            <span
              className={cn(
                compactionSweep,
                "bg-linear-to-r from-transparent via-card/80 to-transparent",
              )}
            />
          )}
        </span>
      ))}
      <span
        className="basis-0 transition-[flex-grow] duration-(--ui-duration-normal) motion-reduce:transition-none"
        style={{ flexGrow: remaining }}
        onMouseEnter={() => state.highlight()}
      />
    </div>
    <ThresholdMark threshold={threshold} />
  </div>
);

const CompactionMeter = (props: MeterProps) => {
  const { entries, limit, threshold } = props;
  const used = entries.reduce((sum, entry) => sum + entry.tokens, 0);
  const remaining = Math.max(0, limit - used);
  const value = Math.min(used, limit);
  return (
    <div className="px-4 pt-3.5 pb-2">
      <MeterHeading {...props} share={used / limit} />
      <meter
        className="sr-only"
        aria-label="Context usage"
        min={0}
        max={limit}
        value={value}
        aria-valuetext={`${tokenLabel(used)} of ${tokenLabel(limit)} tokens`}
      />
      <MeterSlices {...props} remaining={remaining} />
      <div className="flex flex-wrap items-center justify-between gap-x-1 text-xs text-muted-foreground tabular-nums">
        <span>
          <span className="font-medium text-card-foreground">{tokenLabel(used)}</span> of{" "}
          {tokenLabel(limit)}
        </span>
        <span>
          {tokenLabel(remaining)} left · compacts at {tokenLabel(Math.round(limit * threshold))}
        </span>
      </div>
    </div>
  );
};
const compactNumber = new Intl.NumberFormat("en-US", {
  notation: "compact",
  maximumFractionDigits: 1,
});

const tokenLabel = (tokens: number) =>
  compactNumber.format(tokens >= 100_000 ? Math.round(tokens / 1000) * 1000 : tokens);

const entryCount = (count: number) => `${count} ${count === 1 ? "entry" : "entries"}`;

const summaryStats = (entry: ContextEntry) => {
  const count = entry.count ?? entry.replaces?.length;
  const before = entry.before ?? entry.replaces?.reduce((sum, item) => sum + item.tokens, 0);
  return {
    count: count == null ? undefined : entryCount(count),
    before: before == null ? undefined : tokenLabel(before),
  };
};

const entryKinds = {
  system: "System",
  tools: "Tool definitions",
  user: "You",
  assistant: "Agent",
  tool: "Tool",
  file: "File",
  summary: "Summary",
};

const summaryAnnouncement = (entry: ContextEntry) => {
  const { count, before } = summaryStats(entry);
  return `${count ?? "Entries"} in one summary, ${before ? `${before} → ` : ""}${tokenLabel(entry.tokens)} tokens`;
};
const hasPreview = (entry: ContextEntry) => Boolean(entry.apps?.length || entry.replaces?.length);

const useListScroll = (index: number, newest?: string) => {
  const ref = useRef<HTMLDivElement>(null);
  const following = useRef(true);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || newest === undefined) return;
    if (index === -1) {
      if (following.current) el.scrollTop = el.scrollHeight;
      return;
    }
    const bounds = el.getBoundingClientRect();
    const row = el.children[index]!.getBoundingClientRect();
    if (row.top < bounds.top) el.scrollTop += row.top - bounds.top;
    else if (row.bottom > bounds.bottom) el.scrollTop += row.bottom - bounds.bottom;
  }, [index, newest]);
  const onScroll = () => {
    const el = ref.current!;
    following.current = el.scrollHeight - el.clientHeight - el.scrollTop <= 2;
  };
  return { ref, onScroll };
};

const moveIndex = (key: string, index: number, last: number) => {
  switch (key) {
    case "ArrowUp":
      return Math.max(0, index - 1);
    case "ArrowDown":
      return Math.min(last, index + 1);
    case "Home":
      return 0;
    case "End":
      return last;
    default:
      return undefined;
  }
};

const usePreview = () => {
  const popup = useRef<HTMLDivElement>(null);
  const attachPopup = (element: HTMLDivElement | null) => {
    popup.current = element;
  };
  const pagePopup = (key: string) => {
    const el = popup.current;
    if (!el || (key !== "PageUp" && key !== "PageDown")) return false;
    el.scrollTop += el.clientHeight * (key === "PageUp" ? -1 : 1);
    return true;
  };
  const [hover, setHover] = useState<string>();
  const [pinned, setPinned] = useState<string>();
  const [dismissed, setDismissed] = useState(false);
  const dismiss = () => {
    setPinned(undefined);
    setDismissed(true);
  };
  const highlight = (id?: string) => {
    setHover(id);
    if (id !== undefined) setDismissed(false);
  };
  const release = () => {
    setPinned(undefined);
    setHover(undefined);
    setDismissed(false);
  };
  const toggle = (entry: ContextEntry) => {
    if (pinned === entry.id || !hasPreview(entry)) dismiss();
    else {
      setPinned(entry.id);
      setDismissed(false);
    }
  };
  return { attachPopup, pagePopup, hover, pinned, dismissed, dismiss, highlight, release, toggle };
};

const useListKeys = (entries: readonly ContextEntry[], preview: ReturnType<typeof usePreview>) => {
  const [cursor, setCursor] = useState<string>();
  const index = cursor === undefined ? -1 : entries.findIndex((entry) => entry.id === cursor);
  const scroll = useListScroll(index, entries.at(-1)?.id);
  const select = (entry: ContextEntry) => {
    scroll.ref.current?.focus({ preventScroll: true });
    setCursor(entry.id);
    preview.toggle(entry);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const next = moveIndex(event.key, index, entries.length - 1);
    if (next !== undefined) {
      preview.release();
      setCursor(entries[next]?.id);
    } else if (event.key === "Escape") preview.dismiss();
    else if (event.key === "Enter" || event.key === " ") {
      if (entries[index]) select(entries[index]);
    } else if (!preview.pagePopup(event.key)) return;
    event.preventDefault();
  };
  const onFocus = () => {
    setCursor(entries[0]?.id);
    preview.release();
  };
  const onBlur = () => {
    setCursor(undefined);
    preview.dismiss();
  };
  return { index, select, handlers: { ...scroll, onKeyDown, onFocus, onBlur } };
};

const useContextCompaction = (entries: readonly ContextEntry[]) => {
  const prefix = useId();
  const preview = usePreview();
  const { index, select, handlers } = useListKeys(entries, preview);
  const [legend, setLegend] = useState<ContextEntryKind>();
  const active = preview.pinned ?? preview.hover ?? entries[index]?.id;
  if (active !== undefined && !entries.some((entry) => entry.id === active)) preview.release();
  const optionId = (i: number) => `${prefix}-${i}`;
  const matches = (entry: ContextEntry) =>
    legend
      ? entry.kind === legend || (legend === "tool" && entry.kind === "tools")
      : active === entry.id;
  return {
    active,
    legend,
    setLegend,
    matches,
    optionId,
    highlight: preview.highlight,
    dismiss: preview.dismiss,
    attachPopup: preview.attachPopup,
    preview: preview.dismissed ? undefined : active,
    listProps: {
      ...handlers,
      role: "listbox",
      tabIndex: 0,
      "aria-activedescendant": index >= 0 ? optionId(index) : undefined,
    },
    optionProps: (entry: ContextEntry, i: number) => ({
      role: "option",
      id: optionId(i),
      tabIndex: -1,
      "aria-selected": active === entry.id,
      onMouseEnter: () => preview.highlight(entry.id),
      onMouseLeave: () => preview.highlight(),
      onClick: () => select(entry),
    }),
  };
};
type WindowState = ReturnType<typeof useContextCompaction>;
interface RowProps {
  entry: ContextEntry;
  index: number;
  state: WindowState;
  pending: boolean;
}

const EntryRow = ({ entry, index, state, pending }: RowProps) => {
  const details = hasPreview(entry);
  const row = (
    <button
      type="button"
      {...state.optionProps(entry, index)}
      onMouseDown={(event) => event.preventDefault()}
      className={cn(
        "relative flex h-8 w-full appearance-none items-center gap-2 overflow-hidden rounded-md border-0 bg-transparent px-2 py-0 text-left font-sans text-[13px] leading-5 font-normal text-inherit outline-none transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none",
        compactionEnter,
        details && "cursor-pointer",
        state.matches(entry) && "bg-foreground/5",
        pending && "bg-trail/5 text-muted-foreground",
      )}
    >
      {pending && (
        <span
          className={cn(
            compactionSweep,
            "bg-linear-to-r from-transparent via-trail/10 to-transparent",
          )}
        />
      )}
      <span className="sr-only">{entryKinds[entry.kind]} </span>
      <EntryContent entry={entry} />
      <span className="sr-only">
        {entry.kind === "summary" ? summaryAnnouncement(entry) : `${entry.tokens} tokens`}
      </span>
    </button>
  );
  if (!details) return row;
  return <EntryTooltip entry={entry} state={state} index={index} row={row} />;
};

const EntryTooltip = ({
  entry,
  state: { preview, dismiss, optionId, attachPopup },
  index,
  row,
}: Omit<RowProps, "pending"> & { row: ReactElement }) => {
  return (
    <Tooltip.Root
      open={preview === entry.id}
      onOpenChange={(open, event) => {
        if (!open && (event.reason === "outside-press" || event.reason === "escape-key")) dismiss();
      }}
    >
      <Tooltip.Trigger
        id={optionId(index)}
        render={row}
        tabIndex={-1}
        closeOnClick={false}
        delay={0}
      />
      <Tooltip.Portal>
        <Tooltip.Positioner
          side="bottom"
          align="start"
          sideOffset={2}
          className="z-(--ui-z-tooltip) data-[anchor-hidden]:hidden"
        >
          <Tooltip.Popup
            role="tooltip"
            ref={attachPopup}
            onMouseDown={(event) => event.preventDefault()}
            className={cn(
              "box-border max-h-[min(22rem,var(--available-height))] w-[300px] max-w-[var(--available-width)] overflow-y-auto overscroll-contain rounded-xl bg-popover px-3 py-2.5 font-sans text-[13px] leading-5 text-popover-foreground shadow-md ring-1 ring-border [scrollbar-width:thin]",
              compactionEnter,
            )}
          >
            <EntryPreview entry={entry} />
          </Tooltip.Popup>
        </Tooltip.Positioner>
      </Tooltip.Portal>
    </Tooltip.Root>
  );
};

const legend = ["user", "assistant", "tool", "file", "summary"] as const;
const legendLabels = {
  user: "You",
  assistant: "Agent",
  tool: "Tools",
  file: "Files",
  summary: "Summary",
};

const CompactFooter = ({
  state,
  disabled,
  onCompact,
}: {
  state: WindowState;
  disabled: boolean;
  onCompact: () => void;
}) => (
  <div className="mx-4 flex items-center justify-end gap-2 border-0 border-t border-solid border-border py-2">
    <div
      aria-hidden="true"
      className="mr-auto hidden items-center gap-3.5 text-xs text-muted-foreground @[448px]:flex"
    >
      {legend.map((kind) => (
        <span
          key={kind}
          onMouseEnter={() => state.setLegend(kind)}
          onMouseLeave={() => state.setLegend(undefined)}
          className="flex h-7 items-center gap-1.5 hover:text-foreground"
        >
          <svg className={entryColors[kind]} width="8" height="8" viewBox="0 0 8 8">
            <rect width="8" height="8" rx="2" fill="currentColor" />
          </svg>
          {legendLabels[kind]}
        </span>
      ))}
    </div>
    <button
      type="button"
      disabled={disabled}
      onClick={() => onCompact()}
      className={cn(
        "h-[30px] shrink-0 cursor-pointer appearance-none rounded-lg border border-solid border-border bg-card px-2.5 py-0 font-sans text-[13px] leading-5 font-medium text-card-foreground shadow-xs transition-colors duration-(--ui-duration-fast) enabled:hover:bg-muted enabled:active:bg-accent disabled:cursor-default disabled:text-muted-foreground motion-reduce:transition-none pointer-coarse:min-h-11",
        compactionFocus,
      )}
    >
      Compact now
    </button>
  </div>
);

interface ListProps {
  entries: readonly ContextEntry[];
  state: WindowState;
  busy: ReadonlySet<string>;
  title: string;
  rows: number;
}

const EntryList = ({ entries, state, busy, title, rows }: ListProps) => {
  const summary = entries.find((entry) => entry.kind === "summary");
  return (
    <>
      <output className="sr-only">
        {busy.size ? `Compacting ${busy.size}` : summary && summaryAnnouncement(summary)}
      </output>
      {entries.length ? (
        <div
          {...state.listProps}
          aria-label={`${title} entries`}
          aria-busy={busy.size > 0}
          className={cn(
            "mx-2 mb-2 overflow-x-hidden overflow-y-auto overscroll-contain rounded-md [scrollbar-width:thin] [scrollbar-color:color-mix(in_srgb,currentColor_20%,transparent)_transparent]",
            compactionFocus,
          )}
          style={{ height: `${Math.max(1, rows) * 2}rem` }}
        >
          {entries.map((entry, index) => (
            <EntryRow
              key={entry.id}
              entry={entry}
              index={index}
              state={state}
              pending={busy.has(entry.id)}
            />
          ))}
        </div>
      ) : (
        <div className="grid h-24 place-items-center text-muted-foreground">No context yet</div>
      )}
    </>
  );
};

export const ContextCompaction = ({
  entries,
  limit,
  threshold = 0.8,
  compacting,
  title = "Context",
  model,
  onCompact,
  compactDisabled = false,
  rows = 7,
  className,
  ...props
}: ContextCompactionProps) => {
  const state = useContextCompaction(entries);
  const busy = new Set(compacting);
  return (
    <div data-slot="context-compaction" className={cn(compactionShell, className)} {...props}>
      <style>{compactionMotion}</style>
      <CompactionMeter
        title={title}
        model={model}
        limit={Math.max(1, limit)}
        threshold={Math.max(0, Math.min(1, threshold))}
        entries={entries}
        busy={busy}
        state={state}
      />
      <EntryList entries={entries} state={state} busy={busy} title={title} rows={rows} />
      {onCompact && (
        <CompactFooter
          state={state}
          disabled={compactDisabled || busy.size > 0 || entries.length === 0}
          onCompact={onCompact}
        />
      )}
    </div>
  );
};
