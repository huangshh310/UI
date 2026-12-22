// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ContextWindow：上下文窗口占用分布、文件明细移除与对话压缩面板。
 * 数据由使用者通过 data 提供（可经 adapter 转换），支持 loading / empty / error / success 状态。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
  "m-0 inline-flex cursor-pointer items-center justify-center gap-1 rounded-md border-0 bg-transparent p-0 font-sans text-[12px] font-medium text-inherit outline-none transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring active:bg-accent disabled:cursor-default pointer-coarse:min-h-11";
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
  /** 标记该分组是否支持压缩（需配合 onCompact 回调渲染压缩按钮） */
  compact?: boolean;
  color?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口转换 */
export interface ContextWindowData {
  /** 按顺序展示的上下文分类列表 */
  parts: ContextPart[];
  /** 上下文总容量（token 数） */
  limit: number;
  /** 可选当前模型名称 */
  model?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ContextWindowLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 读数右侧总量文案 */
  ofLimit: (limit: string) => string;
  /** 读屏汇总读数 */
  usageSummary: (used: string, limit: string, percent: number) => string;
  /** 压缩按钮文案 */
  compact: string;
  /** 已压缩按钮文案 */
  compacted: string;
  /** 压缩按钮无障碍名称 */
  compactAria: (actionLabel: string, partLabel: string) => string;
  /** 移除文件按钮无障碍名称 */
  removeItemAria: (itemLabel: string) => string;
  /** 正在压缩状态文案 */
  compactingStatus: string;
  /** 压缩失败状态文案 */
  compactFailedStatus: string;
  /** 压缩后释放量播报文案 */
  savedStatus: (saved: string) => string;
  /** 悬停某分类时的占比文案 */
  partShareStatus: (percent: number) => string;
  /** 窗口已满状态文案 */
  windowFullStatus: (left: string) => string;
  /** 预警态剩余容量文案 */
  leftStatus: (left: string) => string;
  /** 正常态可用容量文案 */
  freeStatus: (left: string) => string;
  /** 底部行动按钮默认文案 */
  action: string;
}

export interface ContextWindowBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 面板标题，省略时取 labels.title */
  title?: ReactNode;
  /** 覆盖右上角展示的模型名称（缺省时取 data.model） */
  model?: string;
  /** 模型名称左侧图标 */
  modelIcon?: ReactNode;
  /** 受控展开的分类 ID 列表 */
  expanded?: string[];
  /** 非受控初始展开的分类 ID 列表 */
  defaultExpanded?: string[];
  /** 展开或收起分类时触发 */
  onExpandedChange?: (ids: string[]) => void;
  /** 外部控制的正在压缩分类 ID */
  compacting?: string;
  /** 移除子项回调；未提供时不渲染移除按钮 */
  onRemoveItem?: (partId: string, itemId: string) => void;
  /** 压缩分类回调；未提供时不渲染压缩按钮 */
  onCompact?: (partId: string) => void | Promise<void>;
  /** 底部行动按钮文案，省略时取 labels.action */
  actionLabel?: ReactNode;
  /** 底部行动按钮回调；未提供时不渲染该按钮 */
  onAction?: () => void;
  /** 进入预警态的用量比例，默认 0.8 */
  warnAt?: number;
  /** 格子总数，默认 216 */
  cells?: number;
  /** 格子每行列数，默认 36 */
  columns?: number;
  /** 覆盖默认分类色板（支持 CSS 色值或 text-* 工具类） */
  palette?: readonly string[];
  /** 覆盖 token 数值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<ContextWindowLabels>;
}

export type ContextWindowProps<TSource = ContextWindowData> = ContextWindowBaseProps &
  DataSourceProps<ContextWindowData, TSource>;
export function windowTokens(value: number) {
  if (value < 1000) return String(Math.round(value));
  const unit = value >= 1_000_000 ? 1_000_000 : 1000;
  return `${Number((value / unit).toFixed(1))}${unit === 1000 ? "K" : "M"}`;
}

function resolvePaletteSwatch(
  color: string | undefined,
  index: number,
  palette: readonly string[],
): { className?: string; style?: CSSProperties } {
  if (color) return { style: { color } };
  const entry = palette[index % palette.length];
  if (!entry) return {};
  return entry.startsWith("text-") ? { className: entry } : { style: { color: entry } };
}

function WindowReading({ value, format }: { value: number; format: (tokens: number) => string }) {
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
      target.textContent = format(value);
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
      target.textContent = format(previous.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    tick(begin);
    return () => cancelAnimationFrame(frame);
  }, [value, format]);

  return (
    <span ref={node} className="text-[24px] leading-8 font-medium tracking-tight">
      {format(value)}
    </span>
  );
}

interface FieldProps {
  rows: { id: string; tokens: number; color?: string }[];
  limit: number;
  cells: number;
  columns: number;
  palette?: readonly string[];
  hovered?: string;
  pending?: string;
}

interface FieldCellProps {
  index: number;
  width: number;
  rowId?: string;
  swatch?: { className?: string; style?: CSSProperties };
  hovered?: string;
  pending?: string;
}

const FieldCell = ({ index, width, rowId, swatch, hovered, pending }: FieldCellProps) => {
  const active = Boolean(rowId && rowId === pending);
  const style: CSSProperties | undefined = active
    ? { ...swatch?.style, animationDelay: `calc(var(--ui-duration-fast) * ${index % width} / 5)` }
    : swatch?.style;
  return (
    <span
      className={cn(
        "aspect-square rounded-[2px] transition-[color,opacity] duration-(--ui-duration-normal) motion-reduce:transition-none",
        rowId ? ["bg-current", swatch?.className] : "bg-foreground/6",
        hovered && hovered !== rowId && "opacity-25",
        active &&
          "motion-safe:animate-[matt-window-cell_calc(var(--ui-duration-slow)*2)_ease-in-out_infinite]",
      )}
      style={style}
    />
  );
};

function WindowField({
  rows,
  limit,
  cells,
  columns,
  palette = windowPalette,
  hovered,
  pending,
}: FieldProps) {
  // 按累计边界取整，避免每一类的舍入误差挤占尾部空格。
  const count = Math.max(1, Math.floor(cells));
  const width = Math.max(1, Math.floor(columns));
  const swatches = rows.map((row, index) => resolvePaletteSwatch(row.color, index, palette));
  const ends: number[] = [];
  let sum = 0;
  for (const row of rows) {
    sum += row.tokens;
    ends.push(Math.round((sum * count) / limit));
  }

  return (
    <div
      data-slot="context-window-field"
      aria-hidden="true"
      className="mt-2.5 grid gap-[2px] [grid-template-columns:repeat(var(--cols),minmax(0,1fr))] @max-[310px]:[grid-template-columns:repeat(var(--narrow),minmax(0,1fr))]"
      style={{ "--cols": width, "--narrow": Math.min(27, width) } as CSSProperties}
    >
      {Array.from({ length: count }, (_, i) => {
        const idx = ends.findIndex((end) => end > i);
        const row = rows[idx];
        return (
          <FieldCell
            key={i}
            index={i}
            width={width}
            rowId={row?.id}
            swatch={idx >= 0 ? swatches[idx] : undefined}
            hovered={hovered}
            pending={pending}
          />
        );
      })}
    </div>
  );
}
const WindowHeaderBar = ({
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

const WindowSuccessContent = ({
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
interface PartRowProps {
  row: WindowRow;
  index: number;
  open: boolean;
  hovered?: string;
  pending?: string;
  saved: boolean;
  canRemove: boolean;
  canTriggerCompact: boolean;
  palette: readonly string[];
  format: (tokens: number) => string;
  labels: ContextWindowLabels;
  onHover: (id?: string) => void;
  toggle: () => void;
  remove: (itemId: string) => void;
  compact: () => void;
}

function canCompactRow(row: WindowRow, canTriggerCompact: boolean) {
  return canTriggerCompact && !row.locked && Boolean(row.compact) && row.tokens > 0;
}

function CompactButton({ row, pending, saved, canTriggerCompact, labels, compact }: PartRowProps) {
  const working = pending === row.id;
  if (!(saved || working || canCompactRow(row, canTriggerCompact))) return null;
  const label = saved ? labels.compacted : labels.compact;
  const Icon = working ? LoaderCircle : saved ? Check : FoldVertical;
  return (
    <button
      type="button"
      data-slot="context-window-compact"
      aria-label={labels.compactAria(label, row.label)}
      aria-busy={working}
      disabled={Boolean(pending) || saved}
      onClick={compact}
      className={cn(
        windowButton,
        "ml-auto h-6 shrink-0 px-1 text-muted-foreground pointer-coarse:min-w-11",
        saved && "text-success",
      )}
    >
      <Icon
        aria-hidden="true"
        size={12}
        className={working ? "animate-spin motion-reduce:animate-none" : undefined}
      />
      <span className="@max-[310px]:hidden">{label}</span>
    </button>
  );
}

function WindowItems({
  row,
  canRemove,
  format,
  labels,
  remove,
}: Pick<PartRowProps, "row" | "canRemove" | "format" | "labels" | "remove">) {
  return (
    <div data-slot="context-window-items">
      {row.items?.map((item) => (
        <div
          key={item.id}
          className="flex min-h-7 items-center gap-2 pr-1.5 pl-[26px] text-[12px] text-muted-foreground"
        >
          <span className="min-w-0 flex-1 truncate" title={item.label}>
            {item.label}
          </span>
          <span>{format(item.tokens)}</span>
          {canRemove && !row.locked && (
            <button
              type="button"
              data-slot="context-window-remove"
              aria-label={labels.removeItemAria(item.label)}
              className={cn(
                windowButton,
                "size-5 shrink-0 hover:bg-destructive/10 hover:text-destructive pointer-coarse:min-w-11",
              )}
              onClick={() => remove(item.id)}
            >
              <X aria-hidden="true" size={12} />
            </button>
          )}
        </div>
      ))}
    </div>
  );
}

function FileGroup({
  row,
  open,
  canRemove,
  format,
  labels,
  toggle,
  remove,
  children,
}: PartRowProps & { children: ReactNode }) {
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
          canRemove={canRemove}
          format={format}
          labels={labels}
          remove={(id) => {
            trigger.current?.focus();
            remove(id);
          }}
        />
      </div>
    </>
  );
}

function PartLabel({ row, index, palette }: Pick<PartRowProps, "row" | "index" | "palette">) {
  const swatch = resolvePaletteSwatch(row.color, index, palette);
  return (
    <>
      <span
        aria-hidden="true"
        className={cn("size-2 shrink-0 rounded-[2px] bg-current", swatch.className)}
        style={swatch.style}
      />
      <span className="truncate">{row.label}</span>
    </>
  );
}

const RowTokenCount = ({ text, active }: { text: string; active: boolean }) => (
  <span
    className={cn(
      "min-w-11 shrink-0 text-right text-muted-foreground",
      active && "text-foreground",
    )}
  >
    {text}
  </span>
);

function WindowPartRow(props: PartRowProps) {
  const { row, open, hovered, format, onHover } = props;
  const current = hovered === row.id;
  const count = <RowTokenCount text={format(row.tokens)} active={current} />;
  return (
    <div
      data-slot="context-window-row"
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
          <PartLabel row={row} index={props.index} palette={props.palette ?? windowPalette} />
          <ChevronDown
            aria-hidden="true"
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
          <PartLabel row={row} index={props.index} palette={props.palette ?? windowPalette} />
          <span className="ml-auto flex items-center gap-3">
            <CompactButton {...props} />
            {count}
          </span>
        </div>
      )}
    </div>
  );
}
export const DEFAULT_CONTEXT_WINDOW_LABELS: ContextWindowLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无上下文占用数据",
  title: "上下文窗口",
  ofLimit: (limit) => `/ ${limit} tokens`,
  usageSummary: (used, limit, percent) => `已用 ${used} / ${limit} tokens，占比 ${percent}%`,
  compact: "压缩",
  compacted: "已压缩",
  compactAria: (actionLabel, partLabel) => `${actionLabel} ${partLabel}`,
  removeItemAria: (itemLabel) => `移除 ${itemLabel}`,
  compactingStatus: "正在压缩…",
  compactFailedStatus: "压缩失败，请重试",
  savedStatus: (saved) => `已释放 ${saved} tokens`,
  partShareStatus: (percent) => `占窗口 ${percent}%`,
  windowFullStatus: (left) => `窗口已满 · 剩余 ${left}`,
  leftStatus: (left) => `剩余 ${left}`,
  freeStatus: (left) => `可用 ${left}`,
  action: "新建会话",
};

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
  onCompact: ContextWindowBaseProps["onCompact"],
) {
  const [busy, setBusy] = useState<string>();
  const pending = compacting ?? busy;
  const { notice, setNotice, fail } = useCompressionNotice(rows, pending);

  async function compact(row: WindowRow) {
    if (!onCompact) return;
    setNotice(undefined);
    setBusy(row.id);
    try {
      await onCompact(row.id);
    } catch {
      fail();
    } finally {
      setBusy(undefined);
    }
  }

  return { pending, notice, compact };
}

function prepareRows(parts: ContextPart[]): WindowRow[] {
  return parts.map((part) => {
    const tokens = part.items?.reduce((total, item) => total + item.tokens, 0) ?? part.tokens ?? 0;
    return { ...part, tokens: Math.max(0, tokens) };
  });
}

interface WindowRowOptions {
  parts: ContextPart[];
  expanded?: string[];
  defaultExpanded?: string[];
  onExpandedChange?: (ids: string[]) => void;
  compacting?: string;
  onRemoveItem?: (partId: string, itemId: string) => void;
  onCompact?: (partId: string) => void | Promise<void>;
}

function useWindowRows({
  parts,
  expanded,
  defaultExpanded,
  onExpandedChange,
  compacting,
  onRemoveItem,
  onCompact,
}: WindowRowOptions) {
  const [opened, setOpened] = useState<string[]>(defaultExpanded ?? []);
  const open = expanded ?? opened;
  const [hover, setHover] = useState<string>();

  const rows = useMemo(() => prepareRows(parts), [parts]);
  const { pending, notice, compact } = useWindowCompression(rows, compacting, onCompact);

  function remove(id: string, item: string) {
    setHover(undefined);
    onRemoveItem?.(id, item);
  }

  function toggle(id: string) {
    const next = open.includes(id) ? open.filter((key) => key !== id) : [...open, id];
    if (expanded === undefined) setOpened(next);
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

function windowUsage(
  rows: WindowRow[],
  limit: number,
  warnAt: number,
  format: (tokens: number) => string,
) {
  const used = rows.reduce((total, row) => total + row.tokens, 0);
  const capacity = Math.max(1, limit);
  const share = used / capacity;
  const percent = Math.round(share * 100);
  const left = format(Math.max(0, limit - used));
  const warn = share >= warnAt;
  const full = share >= 0.95;
  const tone = full ? "text-destructive" : warn ? "text-warning" : "text-muted-foreground";

  return { used, capacity, percent, left, warn, full, tone };
}

type WindowState = ReturnType<typeof useWindowRows> & ReturnType<typeof windowUsage>;
function nativeDivProps<TSource>(props: ContextWindowProps<TSource>) {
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
    modelIcon: _modelIcon,
    expanded: _expanded,
    defaultExpanded: _defaultExpanded,
    onExpandedChange: _onExpandedChange,
    compacting: _compacting,
    onRemoveItem: _onRemoveItem,
    onCompact: _onCompact,
    actionLabel: _actionLabel,
    onAction: _onAction,
    warnAt: _warnAt,
    cells: _cells,
    columns: _columns,
    palette: _palette,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useContextWindowModel<TSource>(props: ContextWindowProps<TSource>) {
  const data = useAdaptedData(props);
  const status: DataStatus = resolveDataStatus(props.status, !data || data.parts.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_CONTEXT_WINDOW_LABELS, ...props.labels }),
    [props.labels],
  );
  const format = props.formatValue ?? windowTokens;
  const rowState = useWindowRows({
    parts: data?.parts ?? [],
    expanded: props.expanded,
    defaultExpanded: props.defaultExpanded,
    onExpandedChange: props.onExpandedChange,
    compacting: props.compacting,
    onRemoveItem: props.onRemoveItem,
    onCompact: props.onCompact,
  });
  const usage = windowUsage(rowState.rows, data?.limit ?? 1, props.warnAt ?? 0.8, format);
  return { data, status, labels, format, view: { ...rowState, ...usage } as WindowState };
}

export function ContextWindow<TSource = ContextWindowData>(props: ContextWindowProps<TSource>) {
  const heading = useId();
  const { data, status, labels, format, view } = useContextWindowModel(props);

  return (
    <div
      {...nativeDivProps(props)}
      data-slot="context-window"
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(windowShell, props.className)}
    >
      <style>{windowMotion}</style>
      <fieldset className="m-0 min-w-0 border-0 p-0" aria-labelledby={heading}>
        <div className="px-4 pt-3.5">
          <WindowHeaderBar
            heading={heading}
            title={props.title ?? labels.title}
            model={props.model ?? data?.model}
            modelIcon={props.modelIcon}
          />
        </div>
        <DataState
          status={status}
          error={props.error}
          onRetry={props.onRetry}
          loadingState={props.loadingState}
          emptyState={props.emptyState}
          errorState={props.errorState}
          labels={labels}
          skeletonRows={4}
          className="px-4 py-5"
        >
          {data && (
            <WindowSuccessContent
              props={props}
              data={data}
              state={view}
              format={format}
              labels={labels}
            />
          )}
        </DataState>
      </fieldset>
    </div>
  );
}
