// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
  useMemo,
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
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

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

export type ContextCompactionLegendKind = "user" | "assistant" | "tool" | "file" | "summary";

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

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ContextCompactionData {
  entries: readonly ContextEntry[];
  /** 上下文窗口容量，单位为 token */
  limit: number;
  /** 正在压缩的记录 ID */
  compacting?: readonly string[];
  /** 可选模型名称 */
  model?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextCompactionLabels extends DataStateLabels {
  title: string;
  meterAria: string;
  meterValueText: (used: string, limit: string) => string;
  ofLimit: (limit: string) => string;
  remainingAndThreshold: (remaining: string, threshold: string) => string;
  compactingCount: (count: number) => string;
  compactNow: string;
  entriesAria: (title: string) => string;
  tokens: (formatted: string) => string;
  entryCount: (count: number) => string;
  summaryTitle: (count: string) => string;
  summaryAnnouncement: (
    count: string | undefined,
    before: string | undefined,
    tokens: string,
  ) => string;
  kinds: Record<ContextEntryKind, string>;
  legend: Record<ContextCompactionLegendKind, string>;
}

export interface ContextCompactionBaseProps
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 任务名称，缺省取 labels.title */
  title?: ReactNode;
  /** 标题旁的模型名称；缺省读取 data.model */
  model?: string;
  /** 自动压缩阈值占容量的比例，默认 0.8 */
  threshold?: number;
  /** 禁用手动压缩按钮 */
  compactDisabled?: boolean;
  /** 可见行数，默认 7 */
  rows?: number;
  /** 受控固定预览明细的条目 ID */
  pinnedEntryId?: string;
  /** 非受控初始固定预览明细的条目 ID */
  defaultPinnedEntryId?: string;
  /** 固定预览明细条目变化回调 */
  onPinnedEntryChange?: (id: string | undefined) => void;
  /** 选择条目时回调原始条目 */
  onEntrySelect?: (entry: ContextEntry) => void;
  /** 请求手动压缩；未提供时不渲染底部压缩栏 */
  onCompact?: (entries: readonly ContextEntry[]) => void;
  /** 覆盖 Token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ContextCompactionLabels>;
}

export type ContextCompactionProps<TSource = ContextCompactionData> = ContextCompactionBaseProps &
  DataSourceProps<ContextCompactionData, TSource>;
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

const EntryMeta = ({ entry, view }: { entry: ContextEntry; view: CompactionView }) => {
  if (entry.kind === "summary") {
    const { count, before } = summaryStats(entry, view);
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

const EntryContent = ({
  entry,
  view,
  preview = false,
}: {
  entry: ContextEntry;
  view: CompactionView;
  preview?: boolean;
}) => {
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
      {!preview && <EntryMeta entry={entry} view={view} />}
      <span className="ml-auto shrink-0 text-right text-xs text-muted-foreground tabular-nums">
        {view.formatValue(tokens)}
      </span>
    </>
  );
};

const EntryPreview = ({ entry, view }: { entry: ContextEntry; view: CompactionView }) => {
  const { count, before } = summaryStats(entry, view);
  const summary = entry.kind === "summary";
  const formatted = view.formatValue(entry.tokens);
  return (
    <>
      <div className="mb-1.5 flex items-center justify-between gap-2 font-medium">
        <span className="min-w-0 truncate">
          {summary && count ? view.labels.summaryTitle(count) : entry.label}
        </span>
        <span className="shrink-0 text-xs font-normal text-muted-foreground tabular-nums">
          {before && `${before} → `}
          {summary ? formatted : view.labels.tokens(formatted)}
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
          <EntryContent entry={item} view={view} preview />
        </div>
      ))}
    </>
  );
};
type WindowState = ReturnType<typeof useContextCompaction>;

interface RowProps {
  entry: ContextEntry;
  index: number;
  state: WindowState;
  view: CompactionView;
  pending: boolean;
}

const EntryTooltip = ({
  entry,
  state: { preview, dismiss, optionId, attachPopup },
  view,
  index,
  row,
}: Omit<RowProps, "pending"> & { row: ReactElement }) => (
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
          <EntryPreview entry={entry} view={view} />
        </Tooltip.Popup>
      </Tooltip.Positioner>
    </Tooltip.Portal>
  </Tooltip.Root>
);

const EntryRow = ({ entry, index, state, view, pending }: RowProps) => {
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
      <span className="sr-only">{view.labels.kinds[entry.kind]} </span>
      <EntryContent entry={entry} view={view} />
      <span className="sr-only">
        {entry.kind === "summary"
          ? summaryAnnouncement(entry, view)
          : view.labels.tokens(String(entry.tokens))}
      </span>
    </button>
  );
  if (!details) return row;
  return <EntryTooltip entry={entry} state={state} view={view} index={index} row={row} />;
};

const LEGEND_KINDS: readonly ContextCompactionLegendKind[] = [
  "user",
  "assistant",
  "tool",
  "file",
  "summary",
];

const CompactFooter = ({
  state,
  view,
  disabled,
  onCompact,
}: {
  state: WindowState;
  view: CompactionView;
  disabled: boolean;
  onCompact: () => void;
}) => (
  <div
    data-slot="context-compaction-footer"
    className="mx-4 flex items-center justify-end gap-2 border-0 border-t border-solid border-border py-2"
  >
    <div
      aria-hidden="true"
      className="mr-auto hidden items-center gap-3.5 text-xs text-muted-foreground @[448px]:flex"
    >
      {LEGEND_KINDS.map((kind) => (
        <span
          key={kind}
          onMouseEnter={() => state.setLegend(kind)}
          onMouseLeave={() => state.setLegend(undefined)}
          className="flex h-7 items-center gap-1.5 hover:text-foreground"
        >
          <svg className={entryColors[kind]} width="8" height="8" viewBox="0 0 8 8">
            <rect width="8" height="8" rx="2" fill="currentColor" />
          </svg>
          {view.labels.legend[kind]}
        </span>
      ))}
    </div>
    <button
      type="button"
      data-slot="context-compaction-compact"
      disabled={disabled}
      onClick={onCompact}
      className={cn(
        "h-[30px] shrink-0 cursor-pointer appearance-none rounded-lg border border-solid border-border bg-card px-2.5 py-0 font-sans text-[13px] leading-5 font-medium text-card-foreground shadow-xs transition-colors duration-(--ui-duration-fast) enabled:hover:bg-muted enabled:active:bg-accent disabled:cursor-default disabled:text-muted-foreground motion-reduce:transition-none pointer-coarse:min-h-11",
        compactionFocus,
      )}
    >
      {view.labels.compactNow}
    </button>
  </div>
);

interface EntryListProps {
  entries: readonly ContextEntry[];
  state: WindowState;
  view: CompactionView;
  busy: ReadonlySet<string>;
  ariaTitle: string;
  rows: number;
}

const EntryList = ({ entries, state, view, busy, ariaTitle, rows }: EntryListProps) => {
  const summary = entries.find((entry) => entry.kind === "summary");
  return (
    <>
      <output className="sr-only">
        {busy.size
          ? view.labels.compactingCount(busy.size)
          : summary && summaryAnnouncement(summary, view)}
      </output>
      <div
        data-slot="context-compaction-list"
        {...state.listProps}
        aria-label={view.labels.entriesAria(ariaTitle)}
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
            view={view}
            pending={busy.has(entry.id)}
          />
        ))}
      </div>
    </>
  );
};
interface CompactionHeadingProps {
  title: ReactNode;
  model?: string;
  busySize: number;
  share?: number;
  threshold: number;
  view: CompactionView;
}

const CompactionHeading = ({
  title,
  model,
  busySize,
  share,
  threshold,
  view,
}: CompactionHeadingProps) => (
  <div data-slot="context-compaction-header" className="flex h-5 items-center gap-2">
    <span className="min-w-0 truncate font-medium">{title}</span>
    {model && (
      <span
        className={cn(
          "max-w-[40%] truncate rounded-md bg-foreground/5 px-1.5 text-xs leading-5 text-muted-foreground",
          busySize > 0 && "hidden @[380px]:block",
        )}
      >
        {model}
      </span>
    )}
    <span className="ml-auto flex shrink-0 items-center gap-3.5 tabular-nums">
      {busySize > 0 && (
        <span
          aria-hidden="true"
          className="flex items-center gap-1.5 rounded-md bg-trail/10 px-2 text-xs leading-5 text-trail-strong"
        >
          <span className="inline-flex motion-safe:animate-[matt-compact-pulse_calc(var(--ui-duration-slow)*2)_infinite]">
            <PixelMark agent />
          </span>
          {view.labels.compactingCount(busySize)}
        </span>
      )}
      {share !== undefined && (
        <span className={cn("text-xs font-medium", share >= threshold && "text-warning")}>
          {Math.round(share * 100)}%
        </span>
      )}
    </span>
  </div>
);

interface MeterProps {
  entries: readonly ContextEntry[];
  limit: number;
  threshold: number;
  busy: ReadonlySet<string>;
  state: ReturnType<typeof useContextCompaction>;
  view: CompactionView;
}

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
  const { entries, limit, threshold, view } = props;
  const used = entries.reduce((sum, entry) => sum + entry.tokens, 0);
  const remaining = Math.max(0, limit - used);
  const value = Math.min(used, limit);
  const usedText = view.formatValue(used);
  const limitText = view.formatValue(limit);
  return (
    <div data-slot="context-compaction-meter" className="px-4 pb-2">
      <meter
        className="sr-only"
        aria-label={view.labels.meterAria}
        min={0}
        max={limit}
        value={value}
        aria-valuetext={view.labels.meterValueText(usedText, limitText)}
      />
      <MeterSlices {...props} remaining={remaining} />
      <div className="flex flex-wrap items-center justify-between gap-x-1 text-xs text-muted-foreground tabular-nums">
        <span>
          <span className="font-medium text-card-foreground">{usedText}</span>{" "}
          {view.labels.ofLimit(limitText)}
        </span>
        <span>
          {view.labels.remainingAndThreshold(
            view.formatValue(remaining),
            view.formatValue(Math.round(limit * threshold)),
          )}
        </span>
      </div>
    </div>
  );
};
interface CompactionView {
  labels: ContextCompactionLabels;
  formatValue: (tokens: number) => string;
}

export const DEFAULT_CONTEXT_COMPACTION_LABELS: ContextCompactionLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  title: "Context",
  meterAria: "Context usage",
  meterValueText: (used, limit) => `${used} of ${limit} tokens`,
  ofLimit: (limit) => `of ${limit}`,
  remainingAndThreshold: (remaining, threshold) => `${remaining} left · compacts at ${threshold}`,
  compactingCount: (count) => `Compacting ${count}`,
  compactNow: "Compact now",
  entriesAria: (title) => `${title} entries`,
  tokens: (formatted) => `${formatted} tokens`,
  entryCount: (count) => `${count} ${count === 1 ? "entry" : "entries"}`,
  summaryTitle: (count) => `${count} in one summary`,
  summaryAnnouncement: (count, before, tokens) =>
    `${count ?? "Entries"} in one summary, ${before ? `${before} → ` : ""}${tokens} tokens`,
  kinds: {
    system: "System",
    tools: "Tool definitions",
    user: "You",
    assistant: "Agent",
    tool: "Tool",
    file: "File",
    summary: "Summary",
  },
  legend: {
    user: "You",
    assistant: "Agent",
    tool: "Tools",
    file: "Files",
    summary: "Summary",
  },
};

const compactNumber = new Intl.NumberFormat(undefined, {
  notation: "compact",
  maximumFractionDigits: 1,
});

export const formatCompactionTokens = (tokens: number): string =>
  compactNumber.format(tokens >= 100_000 ? Math.round(tokens / 1000) * 1000 : tokens);

const summaryStats = (entry: ContextEntry, view: CompactionView) => {
  const count = entry.count ?? entry.replaces?.length;
  const before = entry.before ?? entry.replaces?.reduce((sum, item) => sum + item.tokens, 0);
  return {
    count: count == null ? undefined : view.labels.entryCount(count),
    before: before == null ? undefined : view.formatValue(before),
  };
};

const summaryAnnouncement = (entry: ContextEntry, view: CompactionView) => {
  const { count, before } = summaryStats(entry, view);
  return view.labels.summaryAnnouncement(count, before, view.formatValue(entry.tokens));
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
    const row = el.children[index]?.getBoundingClientRect();
    if (!row) return;
    if (row.top < bounds.top) el.scrollTop += row.top - bounds.top;
    else if (row.bottom > bounds.bottom) el.scrollTop += row.bottom - bounds.bottom;
  }, [index, newest]);
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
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

interface UsePreviewOptions {
  pinnedEntryId?: string;
  defaultPinnedEntryId?: string;
  onPinnedEntryChange?: (id: string | undefined) => void;
}

const usePreview = ({
  pinnedEntryId,
  defaultPinnedEntryId,
  onPinnedEntryChange,
}: UsePreviewOptions) => {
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
  const [innerPinned, setInnerPinned] = useState<string | undefined>(defaultPinnedEntryId);
  const [dismissed, setDismissed] = useState(false);
  const pinned = pinnedEntryId !== undefined ? pinnedEntryId : innerPinned;

  const setPinned = (next: string | undefined) => {
    if (pinnedEntryId === undefined) setInnerPinned(next);
    onPinnedEntryChange?.(next);
  };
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

const useListKeys = (
  entries: readonly ContextEntry[],
  preview: ReturnType<typeof usePreview>,
  onEntrySelect?: (entry: ContextEntry) => void,
) => {
  const [cursor, setCursor] = useState<string>();
  const index = cursor === undefined ? -1 : entries.findIndex((entry) => entry.id === cursor);
  const scroll = useListScroll(index, entries.at(-1)?.id);
  const select = (entry: ContextEntry) => {
    scroll.ref.current?.focus({ preventScroll: true });
    setCursor(entry.id);
    preview.toggle(entry);
    onEntrySelect?.(entry);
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

interface UseContextCompactionOptions extends UsePreviewOptions {
  onEntrySelect?: (entry: ContextEntry) => void;
}

const useContextCompaction = (
  entries: readonly ContextEntry[],
  options: UseContextCompactionOptions = {},
) => {
  const prefix = useId();
  const preview = usePreview(options);
  const { index, select, handlers } = useListKeys(entries, preview, options.onEntrySelect);
  const [legend, setLegend] = useState<ContextEntryKind>();
  const rawActive = preview.pinned ?? preview.hover ?? entries[index]?.id;
  const active =
    rawActive !== undefined && entries.some((entry) => entry.id === rawActive)
      ? rawActive
      : undefined;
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
const EMPTY_DATA: ContextCompactionData = { entries: [], limit: 1 };

function nativeDivProps<TSource>(props: ContextCompactionProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    title: _title,
    model: _model,
    threshold: _threshold,
    compactDisabled: _compactDisabled,
    rows: _rows,
    pinnedEntryId: _pinnedEntryId,
    defaultPinnedEntryId: _defaultPinnedEntryId,
    onPinnedEntryChange: _onPinnedEntryChange,
    onEntrySelect: _onEntrySelect,
    onCompact: _onCompact,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useCompactionView<TSource>(props: ContextCompactionProps<TSource>): CompactionView {
  const labels = useMemo(
    () => ({
      ...DEFAULT_CONTEXT_COMPACTION_LABELS,
      ...props.labels,
      kinds: { ...DEFAULT_CONTEXT_COMPACTION_LABELS.kinds, ...props.labels?.kinds },
      legend: { ...DEFAULT_CONTEXT_COMPACTION_LABELS.legend, ...props.labels?.legend },
    }),
    [props.labels],
  );
  return { labels, formatValue: props.formatValue ?? formatCompactionTokens };
}

function useCompactionDerived<TSource>(
  props: ContextCompactionProps<TSource>,
  view: CompactionView,
) {
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !adapted || adapted.entries.length === 0);
  const current = adapted ?? EMPTY_DATA;
  const busy = useMemo(() => new Set(current.compacting), [current.compacting]);
  const limit = Math.max(1, current.limit);
  const threshold = Math.max(0, Math.min(1, props.threshold ?? 0.8));
  const used = useMemo(
    () => current.entries.reduce((sum, entry) => sum + entry.tokens, 0),
    [current.entries],
  );
  const title = props.title ?? view.labels.title;
  const ariaTitle = typeof title === "string" ? title : view.labels.title;
  const state = useContextCompaction(current.entries, {
    pinnedEntryId: props.pinnedEntryId,
    defaultPinnedEntryId: props.defaultPinnedEntryId,
    onPinnedEntryChange: props.onPinnedEntryChange,
    onEntrySelect: props.onEntrySelect,
  });
  return {
    status,
    settled: status === "success",
    current,
    busy,
    limit,
    threshold,
    used,
    title,
    ariaTitle,
    state,
  };
}

const CompactionBody = ({
  derived: d,
  rows,
  view,
}: {
  derived: ReturnType<typeof useCompactionDerived>;
  rows: number;
  view: CompactionView;
}) => (
  <>
    <CompactionMeter
      entries={d.current.entries}
      limit={d.limit}
      threshold={d.threshold}
      busy={d.busy}
      state={d.state}
      view={view}
    />
    <EntryList
      entries={d.current.entries}
      state={d.state}
      view={view}
      busy={d.busy}
      ariaTitle={d.ariaTitle}
      rows={rows}
    />
  </>
);

export function ContextCompaction<TSource = ContextCompactionData>(
  props: ContextCompactionProps<TSource>,
) {
  const view = useCompactionView(props);
  const d = useCompactionDerived(props, view);

  return (
    <div
      {...nativeDivProps(props)}
      aria-busy={d.status === "loading" || undefined}
      data-slot="context-compaction"
      data-status={d.status}
      className={cn(compactionShell, props.className)}
    >
      <style>{compactionMotion}</style>
      <div className="px-4 pt-3.5 pb-1">
        <CompactionHeading
          title={d.title}
          model={props.model ?? d.current.model}
          busySize={d.settled ? d.busy.size : 0}
          share={d.settled ? d.used / d.limit : undefined}
          threshold={d.threshold}
          view={view}
        />
      </div>
      <DataState
        status={d.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={view.labels}
        skeletonRows={4}
      >
        <CompactionBody derived={d} rows={props.rows ?? 7} view={view} />
      </DataState>
      {props.onCompact && (
        <CompactFooter
          state={d.state}
          view={view}
          disabled={!d.settled || Boolean(props.compactDisabled) || d.busy.size > 0}
          onCompact={() => props.onCompact?.(d.current.entries)}
        />
      )}
    </div>
  );
}
