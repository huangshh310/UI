// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import { cn } from "@/lib/utils";
import { ArrowRight, Check, ChevronDown, FoldVertical, LoaderCircle, X } from "lucide-react";
import {
  type CSSProperties,
  type ComponentProps,
  type ReactNode,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const windowShell =
  "@container box-border w-full max-w-[360px] min-w-0 overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground tabular-nums shadow-xs ring-1 ring-border [&_*]:box-border";
export const windowPalette = [
  "text-window-system",
  "text-window-tools",
  "text-window-files",
  "text-window-chat",
  "text-window-memory",
  "text-context-tools",
  "text-context-tool",
];
export const windowButton =
  "m-0 inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-sans text-[12px] font-medium text-inherit outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-accent disabled:cursor-default pointer-coarse:min-h-11";
export const windowMotion = `
@media (prefers-reduced-motion: no-preference) {
@keyframes matt-window-cell { 50% { opacity: .18; transform: scale(.72) } }
@keyframes matt-window-reveal { from { opacity: 0; transform: translateY(-3px) } }
}
`;
export interface ContextWindowItem {
  id: string;
  label: string;
  tokens: number;
}
export interface ContextPart {
  id: string;
  label: string;
  tokens?: number;
  items?: ContextWindowItem[];
  locked?: boolean;
  compact?: boolean | number;
  color?: string;
}
export interface ContextWindowProps extends Omit<ComponentProps<"div">, "children"> {
  parts: ContextPart[];
  limit: number;
  model?: string;
  modelIcon?: ReactNode;
  expanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  compacting?: string;
  onRemoveItem?: (partId: string, itemId: string) => void;
  onCompact?: (partId: string) => void | Promise<void>;
  action?: { label: string; onClick: () => void };
  warnAt?: number;
  cells?: number;
  columns?: number;
}
function windowTokens(value: number) {
  if (value < 1000) return String(Math.round(value));
  const unit = value >= 1_000_000 ? 1_000_000 : 1000;
  return `${Number((value / unit).toFixed(1))}${unit === 1000 ? "K" : "M"}`;
}

function WindowReading({ value }: { value: number }) {
  const node = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);
  useEffect(() => {
    const target = node.current!;
    const start = previous.current;
    if (
      start === value ||
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      !window.requestAnimationFrame
    ) {
      target.textContent = windowTokens(value);
      previous.current = value;
      return;
    }
    const duration = parseFloat(getComputedStyle(target).getPropertyValue("--ui-duration-slow"));
    if (!duration) {
      previous.current = value;
      return;
    }
    const begin = performance.now();
    let frame: number;
    const tick = (now: number) => {
      const t = Math.min(1, (now - begin) / duration);
      previous.current = value + (start - value) * (1 - t) ** 3;
      target.textContent = windowTokens(previous.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    tick(begin);
    return () => cancelAnimationFrame(frame);
  }, [value]);
  return (
    <span ref={node} className="text-[24px] font-medium leading-8 tracking-tight">
      {windowTokens(value)}
    </span>
  );
}

interface FieldProps {
  rows: { id: string; tokens: number; color?: string }[];
  limit: number;
  cells: number;
  columns: number;
  hovered?: string;
  pending?: string;
}
function WindowField({ rows, limit, cells, columns, hovered, pending }: FieldProps) {
  // 按累计边界取整，避免每一类的舍入误差挤占尾部空格。
  const count = Math.max(1, Math.floor(cells));
  const width = Math.max(1, Math.floor(columns));
  const styles = rows.map((row) => (row.color ? { color: row.color } : undefined));
  const ends: number[] = [];
  let sum = 0;
  for (const row of rows) {
    sum += row.tokens;
    ends.push(Math.round((sum * count) / limit));
  }
  return (
    <div
      aria-hidden="true"
      className="mt-2.5 grid gap-[2px] [grid-template-columns:repeat(var(--cols),minmax(0,1fr))] @max-[310px]:[grid-template-columns:repeat(var(--narrow),minmax(0,1fr))]"
      style={{ "--cols": width, "--narrow": Math.min(27, width) } as CSSProperties}
    >
      {Array.from({ length: count }, (_, i) => {
        const index = ends.findIndex((end) => end > i);
        const row = rows[index];
        const active = row && row.id === pending;
        return (
          <span
            key={i}
            className={cn(
              "aspect-square rounded-[2px] transition-[color,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none",
              row ? ["bg-current", windowPalette[index % windowPalette.length]] : "bg-foreground/6",
              hovered && hovered !== row?.id && "opacity-25",
              active &&
                "motion-safe:animate-[matt-window-cell_calc(var(--ui-duration-slow)*2)_ease-in-out_infinite]",
            )}
            style={
              active
                ? {
                    color: row.color,
                    animationDelay: `calc(var(--ui-duration-fast) * ${i % width} / 5)`,
                  }
                : styles[index]
            }
          />
        );
      })}
    </div>
  );
}
interface PartRowProps {
  row: ContextPart & { tokens: number };
  index: number;
  open: boolean;
  hovered?: string;
  pending?: string;
  saved: boolean;
  onHover: (id?: string) => void;
  toggle: () => void;
  remove: (itemId: string) => void;
  compact: () => void;
}

function canCompact(row: ContextPart & { tokens: number }) {
  return !row.locked && row.compact !== undefined && row.compact !== false && row.tokens > 0;
}
function CompactButton({ row, pending, saved, compact }: PartRowProps) {
  const working = pending === row.id;
  if (!(saved || working || canCompact(row))) return null;
  const label = saved ? "Compacted" : "Compact";
  const Icon = working ? LoaderCircle : saved ? Check : FoldVertical;
  return (
    <button
      type="button"
      aria-label={`${label} ${row.label}`}
      aria-busy={working}
      disabled={!!pending || saved}
      onClick={compact}
      className={cn(
        windowButton,
        "ml-auto h-6 shrink-0 px-1 text-muted-foreground pointer-coarse:min-w-11",
        saved && "text-success",
      )}
    >
      <Icon
        aria-hidden
        size={12}
        className={working ? "animate-spin motion-reduce:animate-none" : undefined}
      />
      <span className="@max-[310px]:hidden">{label}</span>
    </button>
  );
}
function WindowItems({ row, remove }: Pick<PartRowProps, "row" | "remove">) {
  return (
    <>
      {" "}
      {row.items?.map((item) => (
        <div
          key={item.id}
          className="flex min-h-7 items-center gap-2 pr-1.5 pl-[26px] text-[12px] text-muted-foreground"
        >
          <span className="min-w-0 flex-1 truncate" title={item.label}>
            {item.label}
          </span>
          <span>{windowTokens(item.tokens)}</span>
          {!row.locked && (
            <button
              type="button"
              aria-label={`Remove ${item.label}`}
              className={cn(
                windowButton,
                "size-5 shrink-0 hover:bg-destructive/10 hover:text-destructive pointer-coarse:min-w-11",
              )}
              onClick={() => {
                remove(item.id);
              }}
            >
              <X aria-hidden size={12} />
            </button>
          )}
        </div>
      ))}
    </>
  );
}
function FileGroup({
  row,
  open,
  toggle,
  remove,
  children,
}: PartRowProps & { children: React.ReactNode }) {
  const group = useId();
  const trigger = useRef<HTMLButtonElement>(null);
  return (
    <>
      <button
        ref={trigger}
        type="button"
        className={cn(
          windowButton,
          "h-8 w-full justify-start gap-2.5 px-2 text-[13px] font-normal hover:bg-transparent",
        )}
        aria-expanded={open}
        aria-controls={group}
        onClick={toggle}
      >
        {children}
      </button>
      <div
        id={group}
        hidden={!open}
        className="pb-1.5 animate-[matt-window-reveal_var(--ui-duration-fast)_ease-out] motion-reduce:animate-none"
      >
        <WindowItems
          row={row}
          remove={(id) => {
            trigger.current?.focus();
            remove(id);
          }}
        />
      </div>
    </>
  );
}
function PartLabel({ row, index }: PartRowProps) {
  return (
    <>
      <span
        aria-hidden
        className={cn(
          "size-2 shrink-0 rounded-[2px] bg-current",
          windowPalette[index % windowPalette.length],
        )}
        style={row.color ? { color: row.color } : undefined}
      />
      <span className="truncate">{row.label}</span>
    </>
  );
}
function WindowPartRow(props: PartRowProps) {
  const { row, open, hovered, onHover } = props;
  const current = hovered === row.id;
  const count = (
    <span
      className={cn(
        "min-w-11 text-right shrink-0 text-muted-foreground",
        current && "text-foreground",
      )}
    >
      {windowTokens(row.tokens)}
    </span>
  );
  return (
    <div
      onPointerEnter={(e) => {
        if (e.pointerType !== "touch") onHover(row.id);
      }}
      onPointerLeave={() => onHover()}
      className={cn(
        "rounded-md transition-colors duration-(--ui-duration-fast)",
        current && "bg-foreground/[0.035]",
        hovered && !current && "text-muted-foreground",
      )}
    >
      {row.items ? (
        <FileGroup {...props}>
          <PartLabel {...props} />{" "}
          <ChevronDown
            aria-hidden
            size={12}
            className={cn(
              "-ml-1.5 shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast)",
              open && "rotate-180",
            )}
          />
          <span className="ml-auto">{count}</span>
        </FileGroup>
      ) : (
        <div className="flex h-8 items-center gap-2.5 px-2 pointer-coarse:h-11">
          <PartLabel {...props} />
          <span className="ml-auto flex items-center gap-3">
            <CompactButton {...props} />
            {count}
          </span>
        </div>
      )}
    </div>
  );
}
interface Compression {
  id: string;
  before: number;
}

type WindowRow = ContextPart & { tokens: number };

function useCompressionNotice(rows: WindowRow[], pending?: string) {
  const [notice, setNotice] = useState<{ id: string; saved: number } | "failed">();
  const start = useRef<Compression | null>(null);
  useEffect(() => {
    const last = start.current;
    if (last && pending !== last.id) {
      const after = rows.find((row) => row.id === last.id)?.tokens ?? 0;
      if (last.before > after) setNotice({ id: last.id, saved: last.before - after });
      start.current = null;
    }
    if (pending && !start.current) {
      start.current = { id: pending, before: rows.find((row) => row.id === pending)?.tokens ?? 0 };
    }
  }, [pending, rows]);
  useEffect(() => {
    if (!notice) return;
    const clear = window.setTimeout(() => setNotice(undefined), 3000);
    return () => clearTimeout(clear);
  }, [notice]);

  function fail() {
    start.current = null;
    setNotice("failed");
  }
  return { notice, setNotice, fail };
}
function useWindowCompression(
  rows: WindowRow[],
  compacting: string | undefined,
  onCompact: ContextWindowProps["onCompact"],
  save: (id: string, tokens: number) => void,
) {
  const [busy, setBusy] = useState<string>();
  const pending = compacting ?? busy;

  const { notice, setNotice, fail } = useCompressionNotice(rows, pending);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  async function compact(row: (typeof rows)[number]) {
    setNotice(undefined);

    setBusy(row.id);
    if (onCompact) {
      try {
        await onCompact(row.id);
      } catch {
        fail();
      } finally {
        setBusy(undefined);
      }
      return;
    }
    const ratio = typeof row.compact === "number" ? Math.min(1, Math.max(0, row.compact)) : 0.28;
    timer.current = window.setTimeout(
      () => {
        save(row.id, Math.round(row.tokens * ratio));
        setBusy(undefined);
      },
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ? 0 : 1400,
    );
  }

  return { pending, notice, compact };
}

function prepareRows(
  parts: ContextPart[],
  removed: Map<string, Set<string>>,
  reduced: Map<string, number>,
) {
  return parts.map((part) => {
    const ignored = removed.get(part.id);
    const items = ignored ? part.items?.filter((item) => !ignored.has(item.id)) : part.items;
    const local = reduced.get(part.id);
    const tokens =
      local ?? items?.reduce((total, item) => total + item.tokens, 0) ?? part.tokens ?? 0;
    return {
      ...part,
      items,
      tokens: Math.max(0, tokens),
      compact: local === undefined ? part.compact : false,
    };
  });
}
function useWindowRows({
  parts,
  expanded,
  onExpandedChange,
  compacting,
  onRemoveItem,
  onCompact,
}: ContextWindowProps) {
  const [opened, setOpened] = useState<string[]>([]);
  const open = expanded ?? opened;
  const [hover, setHover] = useState<string>();
  const [removed, setRemoved] = useState<Map<string, Set<string>>>(() => new Map());
  const [reduced, setReduced] = useState<Map<string, number>>(() => new Map());

  const rows = useMemo(() => prepareRows(parts, removed, reduced), [parts, removed, reduced]);
  const { pending, notice, compact } = useWindowCompression(
    rows,
    compacting,
    onCompact,
    (id, tokens) => setReduced((current) => new Map(current).set(id, tokens)),
  );
  function remove(id: string, item: string) {
    setHover(undefined);
    if (onRemoveItem) onRemoveItem(id, item);
    else setRemoved((current) => new Map(current).set(id, new Set(current.get(id)).add(item)));
  }
  function toggle(id: string) {
    const next = open.includes(id) ? open.filter((key) => key !== id) : [...open, id];
    if (!expanded) setOpened(next);
    onExpandedChange?.(next);
  }

  const selected = pending ? undefined : rows.find((row) => row.id === hover);
  return {
    rows,
    notice,
    pending,
    selected,
    open,
    toggle,
    remove,
    setHover,
    compact: (row: WindowRow) => {
      setHover(undefined);
      void compact(row);
    },
  };
}

function windowUsage(rows: WindowRow[], limit: number, warnAt: number) {
  const used = rows.reduce((total, row) => total + row.tokens, 0);
  const capacity = Math.max(1, limit);
  const share = used / capacity;
  const percent = Math.round(share * 100);
  const left = windowTokens(Math.max(0, limit - used));
  const warn = share >= warnAt;
  const full = share >= 0.95;

  const tone = full ? "text-destructive" : warn ? "text-warning" : "text-muted-foreground";

  return { used, capacity, percent, left, warn, full, tone };
}
type WindowState = ReturnType<typeof useWindowRows> & ReturnType<typeof windowUsage>;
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
