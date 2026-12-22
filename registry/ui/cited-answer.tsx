// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
import { ArrowRight, ArrowUpRight, Check, Copy, X } from "lucide-react";
import {
  Fragment,
  memo,
  type ComponentProps,
  type KeyboardEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const citedAnswerVariants =
  "@container box-border w-full min-w-0 max-w-[460px] rounded-xl bg-card text-left font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border [&_*]:box-border";

export const citedControl =
  "m-0 inline-flex min-w-0 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 font-sans font-medium no-underline outline-none transition-colors duration-(--ui-duration-fast) focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card motion-reduce:transition-none";

export const citedMarker =
  "relative ml-[3px] h-4 min-w-4 rounded-sm bg-foreground/[.06] px-1 align-[1px] text-[10px] leading-4 text-muted-foreground tabular-nums data-highlighted:bg-foreground/[.12] data-highlighted:text-card-foreground data-highlighted:inset-ring-1 data-highlighted:inset-ring-border pointer-coarse:mx-1 pointer-coarse:after:absolute pointer-coarse:after:-inset-1";

export const citedChip =
  "h-7 max-w-full gap-1 rounded-md pr-2 pl-1.5 text-xs leading-4 text-muted-foreground hover:bg-foreground/[.03] data-highlighted:bg-foreground/[.055] data-highlighted:text-card-foreground pointer-coarse:h-9";

export const citedSentence =
  "-mx-0.5 box-decoration-clone rounded-sm p-0.5 transition-colors duration-(--ui-duration-fast) data-highlighted:bg-info/[.09] data-highlighted:text-card-foreground motion-reduce:transition-none";

export const citedAction =
  "h-7 max-w-full gap-1.5 rounded-md px-2.5 text-[13px] leading-5 whitespace-nowrap text-card-foreground hover:bg-accent active:bg-muted pointer-coarse:h-9";

export const citedRaised = "bg-card shadow-xs ring-1 ring-border";

export const citedPanel =
  "grid grid-rows-[1fr] opacity-100 transition-[grid-template-rows,opacity] duration-(--ui-duration-normal) ease-out aria-hidden:grid-rows-[0fr] aria-hidden:opacity-0 motion-reduce:transition-none";
export interface CitedSource {
  id: string;
  site: string;
  title: string;
  url?: string;
  date?: Date | string | number;
  quote?: string;
  highlight?: readonly string[];
  icon?: ReactNode;
}

export interface CitedSegment {
  text: string;
  cite?: readonly string[];
  paragraph?: boolean;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface CitedAnswerData {
  segments: readonly CitedSegment[];
  sources: readonly CitedSource[];
  pagesRead?: number;
}

/** CitedAnswer 内部生成的全部文案；含变量的文案为函数 */
export interface CitedAnswerLabels extends DataStateLabels {
  /** 顶部来源数量摘要 */
  sourcesCount: (count: number) => string;
  /** 顶部已阅读页数补充 */
  pagesRead: (count: number) => string;
  /** 正文引用编号的无障碍名称 */
  markerAriaLabel: (index: number, source: CitedSource) => string;
  /** 预览区域的无障碍名称 */
  previewRegion: (source: CitedSource) => string;
  /** 关闭来源预览按钮的无障碍名称 */
  closePreview: string;
  /** 打开来源按钮/链接文字 */
  openSource: string;
  /** 复制引文按钮文字 */
  copyQuote: string;
  /** 复制完成后的按钮文字 */
  copied: string;
  /** 复制成功时的状态栏提示 */
  copySuccess: string;
  /** 复制失败时的状态栏提示 */
  copyFailure: string;
  /** 悬停/聚焦来源标签时底栏引用统计 */
  citedByCount: (count: number) => string;
  /** 展开来源预览时底栏提示 */
  quoteFrom: (site: string) => string;
  /** 默认底栏统计文案 */
  citationSummary: (total: number, cited: number) => string;
  /** 底栏操作按钮默认文字 */
  action: string;
}

export interface CitedAnswerBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 可选卡片标题，非成功态时保持可见 */
  title?: ReactNode;
  /** 受控当前展开预览的来源 id；null 表示收起 */
  open?: string | null;
  /** 非受控初始展开的来源 id */
  defaultOpen?: string;
  /** 预览展开来源变化回调 */
  onPreviewChange?: (id: string | null) => void;
  /** 接管「打开来源」操作回调 */
  onOpenSource?: (source: CitedSource) => void;
  /** 底栏行动按钮回调；未提供时不渲染该按钮 */
  onAction?: () => void;
  /** 底栏行动按钮文案；省略时使用 labels.action */
  actionLabel?: ReactNode;
  /** 覆盖来源日期的展示格式 */
  formatDate?: (date: Date | string | number) => string;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<CitedAnswerLabels>;
}

export type CitedAnswerProps<TSource = CitedAnswerData> = CitedAnswerBaseProps &
  DataSourceProps<CitedAnswerData, TSource>;
interface CitationTarget {
  id: string;
  sentence?: number;
}

interface UseCitationsInput {
  segments: readonly CitedSegment[];
  sources: readonly CitedSource[];
  open?: string | null;
  defaultOpen?: string;
  onPreviewChange?: (id: string | null) => void;
  labels: CitedAnswerLabels;
}

function useOpenCitation(
  open: string | null | undefined,
  defaultOpen: string | undefined,
  onPreviewChange: ((id: string | null) => void) | undefined,
) {
  const [innerOpen, setInnerOpen] = useState<string | null>(defaultOpen ?? null);
  const [lastId, setLastId] = useState<string | undefined>(defaultOpen);
  const controlled = open !== undefined;
  const currentOpenId = controlled ? open : innerOpen;
  const displayId = currentOpenId ?? lastId;

  const setOpenId = useCallback(
    (next: string | null) => {
      if (next !== null) setLastId(next);
      if (!controlled) setInnerOpen(next);
      onPreviewChange?.(next);
    },
    [controlled, onPreviewChange],
  );

  return { currentOpenId, displayId, setOpenId };
}

function useCitations(input: UseCitationsInput) {
  const { segments, sources, open, defaultOpen, onPreviewChange, labels } = input;
  const panelId = useId();
  const chips = useRef<HTMLDivElement>(null);
  const indexed = useMemo(() => indexCitations(segments, sources), [segments, sources]);
  const [target, setTarget] = useState<CitationTarget | null>(null);
  const { currentOpenId, displayId, setOpenId } = useOpenCitation(
    open,
    defaultOpen,
    onPreviewChange,
  );
  const previewIndex = displayId === undefined ? undefined : indexed.sourceIndex.get(displayId);
  const source = previewIndex === undefined ? undefined : sources[previewIndex];
  const opened = currentOpenId !== null ? source : undefined;
  const activeIndex = target ? indexed.sourceIndex.get(target.id) : undefined;
  const active = activeIndex === undefined ? undefined : sources[activeIndex];
  const copyState = useQuoteCopy(labels.copySuccess, labels.copyFailure);

  const close = useCallback(() => {
    copyState.reset();
    setOpenId(null);
    if (previewIndex !== undefined)
      chips.current?.querySelectorAll("button")[previewIndex]?.focus();
  }, [previewIndex, copyState, setOpenId]);

  const focusChip = (index: number) => chips.current?.querySelectorAll("button")[index]?.focus();

  return {
    ...indexed,
    ...copyState,
    segments,
    sources,
    labels,
    panelId,
    chips,
    previewIndex,
    source,
    opened,
    activeIndex,
    active,
    target,
    close,
    focusChip,
    setOpenId,
    setTarget,
  };
}

type CitationState = ReturnType<typeof useCitations>;

function citationHighlighted(state: CitationState, index: number, citations: number[]) {
  const { activeIndex, opened, previewIndex, target } = state;
  if (activeIndex === undefined)
    return !!opened && previewIndex !== undefined && citations.includes(previewIndex);
  if (target?.sentence !== undefined) return target.sentence === index;
  return citations.includes(activeIndex);
}

function citationTrigger(state: CitationState, item: CitedSource, sentence?: number) {
  const { opened, setTarget, panelId, active, target, reset, setOpenId } = state;
  const expanded = opened?.id === item.id;
  const point = () => setTarget({ id: item.id, sentence });
  const clear = () => setTarget(null);
  return {
    "aria-controls": panelId,
    "aria-expanded": expanded,
    "data-source": item.id,
    "data-highlighted":
      (active?.id === item.id &&
        (sentence === undefined ||
          target?.sentence === undefined ||
          target.sentence === sentence)) ||
      (!active && expanded) ||
      undefined,
    onPointerEnter: point,
    onPointerLeave: clear,
    onFocus: point,
    onBlur: clear,
    onClick: () => {
      reset();
      setOpenId(expanded ? null : item.id);
    },
  };
}
interface Sentence {
  index: number;
  before: string;
  text: string;
  after: string;
  citations: number[];
}

const DEFAULT_CITED_ANSWER_LABELS: CitedAnswerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  sourcesCount: (count) => `${count} 个来源`,
  pagesRead: (count) => `已阅读 ${count} 页`,
  markerAriaLabel: (index, source) => `来源 ${index}：${source.site} · ${source.title}`,
  previewRegion: (source) => `来源预览：${source.title}`,
  closePreview: "关闭来源",
  openSource: "打开来源",
  copyQuote: "复制引文",
  copied: "已复制",
  copySuccess: "已复制引文",
  copyFailure: "复制失败，请手动复制引文",
  citedByCount: (count) => `被 ${count} 句引用`,
  quoteFrom: (site) => `引文来自 ${site}`,
  citationSummary: (total, cited) => `${total} 句中有 ${cited} 句标注了来源`,
  action: "继续追问",
};

function defaultFormatDate(value: Date | string | number): string {
  if (typeof value === "string") return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat().format(date);
}

function indexCitations(segments: readonly CitedSegment[], sources: readonly CitedSource[]) {
  const sourceIndex = new Map(sources.map(({ id }, index) => [id, index]));
  const counts = sources.map(() => 0);
  const paragraphs: Sentence[][] = [];
  let cited = 0;
  segments.forEach(({ text, cite, paragraph }, index) => {
    const citations: number[] = [];
    for (const id of cite ?? []) {
      const source = sourceIndex.get(id);
      if (source === undefined || citations.includes(source)) continue;
      citations.push(source);
      counts[source] = (counts[source] ?? 0) + 1;
    }
    if (citations.length) cited++;
    let line = paragraphs.at(-1);
    if (!line || paragraph) {
      line = [];
      paragraphs.push(line);
    }
    const trimmed = text.trim();
    const start = text.length - text.trimStart().length;
    line.push({
      index,
      before: text.slice(0, start),
      text: trimmed,
      after: text.slice(start + trimmed.length),
      citations,
    });
  });
  return { sourceIndex, counts, paragraphs, cited };
}

function sourceLink(value: string | undefined) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    // 无效地址仍可显示引文，省略导航入口。
  }
}
function SourceIcon({ source, index }: { source: CitedSource; index: number }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "inline-flex size-4 shrink-0 items-center justify-center overflow-hidden rounded-sm text-[10px] leading-4 font-medium ring-1 ring-card [&_svg]:size-3 [&_img]:size-full",
        index % 3 === 0 ? "bg-muted text-muted-foreground" : "bg-success/10 text-success",
      )}
    >
      {source.icon ?? source.site.charAt(0).toUpperCase()}
    </span>
  );
}

// 只匹配原文字面值。同一起点有多个命中时，优先保留较长的短语。
function markedQuote(text: string, highlights: readonly string[] | undefined) {
  if (!highlights) return text;
  const parts: ReactNode[] = [];
  const phrases = highlights.filter(Boolean);
  let cursor = 0;
  while (cursor < text.length) {
    let start = text.length;
    let length = 0;
    for (const phrase of phrases) {
      const pos = text.indexOf(phrase, cursor);
      if (pos === -1 || pos > start) continue;
      if (pos === start && phrase.length <= length) continue;
      start = pos;
      length = phrase.length;
    }
    if (start > cursor) parts.push(text.slice(cursor, start));
    if (!length) return parts;
    cursor = start + length;
    parts.push(
      <mark key={start} className="box-decoration-clone rounded-sm bg-info/15 text-card-foreground">
        {text.slice(start, cursor)}
      </mark>,
    );
  }
  return parts;
}

interface PreviewProps {
  source: CitedSource;
  index: number;
  labels: CitedAnswerLabels;
  formatDate?: (date: Date | string | number) => string;
  onClose: () => void;
  onOpen: CitedAnswerBaseProps["onOpenSource"];
  onCopy: (text: string) => void;
  copied: boolean;
}

function PreviewActions({
  source,
  labels,
  onOpen,
  onCopy,
  copied,
  link,
}: PreviewProps & { link: URL | undefined }) {
  const { quote } = source;
  if (!quote && !link && !onOpen) return null;
  const CopyIcon = copied ? Check : Copy;
  const copyLabel = copied ? labels.copied : labels.copyQuote;
  const openLabel = (
    <>
      <ArrowUpRight aria-hidden="true" size={14} className="text-muted-foreground" />
      {labels.openSource}
    </>
  );
  const openClass = cn(citedControl, citedAction, citedRaised);
  return (
    <div className="flex flex-wrap items-center gap-1 pt-1">
      {onOpen ? (
        <button type="button" className={openClass} onClick={() => onOpen(source)}>
          {openLabel}
        </button>
      ) : (
        link && (
          <a className={openClass} href={link.href} target="_blank" rel="noopener noreferrer">
            {openLabel}
          </a>
        )
      )}
      {quote && (
        <button
          type="button"
          className={cn(citedControl, citedAction, "text-muted-foreground @max-[280px]:px-2")}
          onClick={() => onCopy(quote)}
          aria-label={copyLabel}
        >
          <CopyIcon aria-hidden="true" size={13} />
          <span className="@max-[280px]:hidden">{copyLabel}</span>
        </button>
      )}
    </div>
  );
}

const CitationPreview = memo(function CitationPreview(props: PreviewProps) {
  const { source, index, labels, formatDate, onClose } = props;
  const link = sourceLink(source.url);
  const { quote, date } = source;
  const formattedDate =
    date !== undefined ? (formatDate ? formatDate(date) : defaultFormatDate(date)) : undefined;
  return (
    <div className="mx-px mt-3 mb-px space-y-2 rounded-lg bg-card p-3 text-xs leading-5 text-muted-foreground shadow-xs ring-1 ring-border [overflow-wrap:anywhere]">
      <div className="flex items-center gap-2">
        <SourceIcon source={source} index={index} />
        <span className="min-w-0 flex-1 truncate">
          {link?.hostname ?? source.site}
          {formattedDate && ` · ${formattedDate}`}
        </span>
        <span
          aria-hidden="true"
          className="min-w-4 rounded-sm bg-foreground/[.06] px-1 text-center text-[10px] leading-4 @max-[360px]:hidden"
        >
          {index + 1}
        </span>
        <button
          type="button"
          className={cn(
            citedControl,
            "-mr-1 size-5 shrink-0 rounded-sm text-muted-foreground hover:bg-accent hover:text-card-foreground pointer-coarse:size-8",
          )}
          onClick={onClose}
          aria-label={labels.closePreview}
        >
          <X aria-hidden="true" size={13} />
        </button>
      </div>
      <div className="text-[13px] font-medium text-card-foreground">{source.title}</div>
      {quote && (
        <blockquote
          data-slot="cited-answer-quote"
          className="m-0 border-0 border-l-2 border-solid border-border pl-2.5 whitespace-pre-wrap"
        >
          {markedQuote(quote, source.highlight)}
        </blockquote>
      )}
      <PreviewActions {...props} link={link} />
    </div>
  );
});
function CitationPanel({
  state,
  onOpenSource,
  formatDate,
}: {
  state: CitationState;
  onOpenSource: CitedAnswerBaseProps["onOpenSource"];
  formatDate: CitedAnswerBaseProps["formatDate"];
}) {
  const { panelId, opened, source, previewIndex, close, copy, notice, labels } = state;
  return (
    <section
      id={panelId}
      data-slot="cited-answer-preview"
      aria-label={opened && labels.previewRegion(opened)}
      aria-hidden={!opened}
      inert={!opened}
      className={citedPanel}
    >
      <div className="min-h-0 overflow-hidden">
        {source && previewIndex !== undefined && (
          <CitationPreview
            source={source}
            index={previewIndex}
            labels={labels}
            formatDate={formatDate}
            onClose={close}
            onOpen={onOpenSource}
            onCopy={copy}
            copied={notice === labels.copySuccess}
          />
        )}
      </div>
    </section>
  );
}

function CitationStatusOutput({ state }: { state: CitationState }) {
  const { notice, active, activeIndex, target, counts, opened, segments, cited, labels } = state;
  if (notice) return <>{notice}</>;
  if (active && activeIndex !== undefined) {
    return (
      <>
        <span className="font-medium text-card-foreground">{active.site}</span> ·{" "}
        {target?.sentence !== undefined
          ? active.title
          : labels.citedByCount(counts[activeIndex] ?? 0)}
      </>
    );
  }
  if (opened) return <>{labels.quoteFrom(opened.site)}</>;
  return <>{labels.citationSummary(segments.length, cited)}</>;
}

function CitationFooter({
  state,
  onAction,
  actionLabel,
}: {
  state: CitationState;
  onAction: CitedAnswerBaseProps["onAction"];
  actionLabel: CitedAnswerBaseProps["actionLabel"];
}) {
  return (
    <div
      data-slot="cited-answer-footer"
      className="flex min-h-11 items-center justify-between gap-3 border-0 border-t border-solid border-border py-2 pr-2.5 pl-5 @max-[360px]:pl-3"
    >
      <output
        aria-live="polite"
        aria-atomic="true"
        className="min-w-0 truncate text-xs leading-4 text-muted-foreground"
      >
        <CitationStatusOutput state={state} />
      </output>
      {onAction && (
        <button
          type="button"
          data-slot="cited-answer-action"
          className={cn(citedControl, citedAction, citedRaised, "shrink-0")}
          onClick={onAction}
        >
          <span className="truncate">{actionLabel ?? state.labels.action}</span>
          <ArrowRight aria-hidden="true" size={14} className="shrink-0 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}

function CitationHeader({
  title,
  status,
  sources,
  pagesRead,
  labels,
}: {
  title?: ReactNode;
  status: DataStatus;
  sources: readonly CitedSource[];
  pagesRead?: number;
  labels: CitedAnswerLabels;
}) {
  const showMeta = status === "success";
  if (!title && !showMeta) return null;
  return (
    <div
      data-slot="cited-answer-header"
      className="flex flex-wrap items-center justify-between gap-2 text-xs leading-4 text-muted-foreground"
    >
      {title && <span className="font-medium text-card-foreground">{title}</span>}
      {showMeta && (
        <div className="flex items-center gap-2">
          {sources.length > 0 && (
            <span className="flex -space-x-1">
              {sources.slice(0, 3).map((item, i) => (
                <SourceIcon key={item.id} source={item} index={i} />
              ))}
            </span>
          )}
          <span>
            {labels.sourcesCount(sources.length)}
            {pagesRead !== undefined && ` · ${labels.pagesRead(pagesRead)}`}
          </span>
        </div>
      )}
    </div>
  );
}
function useQuoteCopy(copySuccess: string, copyFailure: string) {
  const [notice, setNotice] = useState("");
  const attempt = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancel = useCallback(() => {
    attempt.current++;
    clearTimeout(timer.current);
  }, []);
  useEffect(() => cancel, [cancel]);
  const reset = useCallback(() => {
    cancel();
    setNotice("");
  }, [cancel]);
  const copy = useCallback(
    async (text: string) => {
      cancel();
      const current = attempt.current;
      let message = copySuccess;
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        message = copyFailure;
      }
      // 来源切换、重试或卸载后忽略先前的异步结果。
      if (current !== attempt.current) return;
      setNotice(message);
      timer.current = setTimeout(reset, 1800);
    },
    [cancel, reset, copySuccess, copyFailure],
  );
  return { notice, copy, reset };
}
const EMPTY_SEGMENTS: CitedAnswerData["segments"] = [];
const EMPTY_SOURCES: CitedAnswerData["sources"] = [];

function nativeDivProps<TSource>(props: CitedAnswerProps<TSource>) {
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
    open: _open,
    defaultOpen: _defaultOpen,
    onPreviewChange: _onPreviewChange,
    onOpenSource: _onOpenSource,
    onAction: _onAction,
    actionLabel: _actionLabel,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    onKeyDownCapture: _onKeyDownCapture,
    ...rest
  } = props;
  return rest;
}

function CitationBody({ state }: { state: CitationState }) {
  const { paragraphs, active, target, sources, labels } = state;
  const focusSource = active && target?.sentence === undefined;
  return (
    <div
      data-slot="cited-answer-body"
      className="mt-3 space-y-2.5 text-[13px] leading-[22px] [overflow-wrap:anywhere]"
    >
      {paragraphs.map((paragraph) => (
        <p key={paragraph[0]?.index} className="m-0 [&+p]:mt-2.5">
          {paragraph.map(({ index, before, text, after, citations }) => {
            const highlighted = citationHighlighted(state, index, citations);
            return (
              <Fragment key={index}>
                {before}
                <span
                  data-slot="cited-answer-segment"
                  data-highlighted={highlighted || undefined}
                  className={cn(
                    citedSentence,
                    focusSource && !highlighted && "text-muted-foreground",
                  )}
                >
                  {text}
                  {citations.map((n) => {
                    const item = sources[n]!;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        data-slot="cited-answer-marker"
                        className={cn(citedControl, citedMarker)}
                        aria-label={labels.markerAriaLabel(n + 1, item)}
                        {...citationTrigger(state, item, index)}
                      >
                        {n + 1}
                      </button>
                    );
                  })}
                </span>
                {after}
              </Fragment>
            );
          })}
        </p>
      ))}
    </div>
  );
}

function CitationChips({ state }: { state: CitationState }) {
  const { chips, sources } = state;
  function moveChip(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    let next: number;
    switch (event.key) {
      case "ArrowLeft":
        next = index - 1;
        break;
      case "ArrowRight":
        next = index + 1;
        break;
      case "Home":
        next = 0;
        break;
      case "End":
        next = sources.length - 1;
        break;
      default:
        return;
    }
    event.preventDefault();
    state.focusChip(next);
  }

  if (!sources.length) return null;
  return (
    <div ref={chips} data-slot="cited-answer-chips" className="mt-4 flex flex-wrap gap-1.5">
      {sources.map((item, i) => (
        <button
          key={item.id}
          type="button"
          data-slot="cited-answer-chip"
          className={cn(citedControl, citedChip)}
          {...citationTrigger(state, item)}
          onKeyDown={(e) => moveChip(e, i)}
        >
          <SourceIcon source={item} index={i} />
          <span className="max-w-[16ch] truncate">{item.site}</span>{" "}
          <span className="shrink-0 text-[11px] text-muted-foreground tabular-nums">{i + 1}</span>
          <span className="sr-only">，{item.title}</span>
        </button>
      ))}
    </div>
  );
}

function useCitedAnswerView<TSource>(input: CitedAnswerProps<TSource>) {
  const adapted = useAdaptedData(input);
  const status = resolveDataStatus(input.status, !adapted || adapted.segments.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_CITED_ANSWER_LABELS, ...input.labels }),
    [input.labels],
  );
  const sources = adapted?.sources ?? EMPTY_SOURCES;
  const state = useCitations({
    segments: adapted?.segments ?? EMPTY_SEGMENTS,
    sources,
    open: input.open,
    defaultOpen: input.defaultOpen,
    onPreviewChange: input.onPreviewChange,
    labels,
  });
  return { adapted, status, labels, sources, state };
}

function CitedDataRegion<TSource>({
  input,
  view,
}: {
  input: CitedAnswerProps<TSource>;
  view: ReturnType<typeof useCitedAnswerView<TSource>>;
}) {
  return (
    <DataState
      status={view.status}
      error={input.error}
      onRetry={input.onRetry}
      loadingState={input.loadingState}
      emptyState={input.emptyState}
      errorState={input.errorState}
      labels={view.labels}
      skeletonRows={3}
    >
      <CitationBody state={view.state} />
      <CitationChips state={view.state} />
      <CitationPanel
        state={view.state}
        onOpenSource={input.onOpenSource}
        formatDate={input.formatDate}
      />
    </DataState>
  );
}

export function CitedAnswer<TSource = CitedAnswerData>(input: CitedAnswerProps<TSource>) {
  const view = useCitedAnswerView(input);

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    input.onKeyDownCapture?.(event);
    if (event.key === "Escape" && view.state.opened && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
      view.state.close();
    }
  }

  return (
    <div
      {...nativeDivProps(input)}
      onKeyDownCapture={handleKeys}
      aria-busy={view.status === "loading" || undefined}
      data-slot="cited-answer"
      data-status={view.status}
      className={cn(citedAnswerVariants, input.className)}
    >
      <div className="px-5 py-4 @max-[360px]:p-3">
        <CitationHeader
          title={input.title}
          status={view.status}
          sources={view.sources}
          pagesRead={view.adapted?.pagesRead}
          labels={view.labels}
        />
        <CitedDataRegion input={input} view={view} />
      </div>
      {view.status === "success" && (
        <CitationFooter
          state={view.state}
          onAction={input.onAction}
          actionLabel={input.actionLabel}
        />
      )}
    </div>
  );
}
