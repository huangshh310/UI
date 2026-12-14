// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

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
  "m-0 inline-flex min-w-0 cursor-pointer appearance-none items-center justify-center border-0 bg-transparent p-0 font-sans font-medium no-underline outline-none transition-colors duration-(--ui-duration-fast) focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-card motion-reduce:transition-none";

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
  date?: string;
  quote?: string;
  highlight?: readonly string[];
  icon?: ReactNode;
}

export interface CitedSegment {
  text: string;
  cite?: readonly string[];
  paragraph?: boolean;
}

export interface CitedAnswerProps extends Omit<ComponentProps<"div">, "children"> {
  segments: readonly CitedSegment[];
  sources: readonly CitedSource[];
  pagesRead?: number;
  defaultOpen?: string;
  onOpenSource?: (source: CitedSource) => void;
  onPreviewChange?: (id: string | null) => void;
  action?: { label: string; onClick: () => void };
}
interface CitationTarget {
  id: string;
  sentence?: number;
}

function useCitations(props: CitedAnswerProps) {
  const { segments, sources, defaultOpen, onPreviewChange } = props;
  const panelId = useId();
  const chips = useRef<HTMLDivElement>(null);
  const { paragraphs, sourceIndex, counts, cited } = useMemo(
    () => indexCitations(segments, sources),
    [segments, sources],
  );
  const [target, setTarget] = useState<CitationTarget | null>(null);
  const [preview, setPreview] = useState({ id: defaultOpen, open: defaultOpen !== undefined });
  const previewIndex = preview.id === undefined ? undefined : sourceIndex.get(preview.id);
  const source = previewIndex === undefined ? undefined : sources[previewIndex];
  const opened = preview.open ? source : undefined;
  const activeIndex = target ? sourceIndex.get(target.id) : undefined;
  const active = activeIndex === undefined ? undefined : sources[activeIndex];
  const { notice, copy, reset } = useQuoteCopy();

  const close = useCallback(() => {
    reset();
    setPreview((prev) => ({ ...prev, open: false }));
    if (previewIndex !== undefined)
      chips.current?.querySelectorAll("button")[previewIndex]?.focus();
    onPreviewChange?.(null);
  }, [previewIndex, onPreviewChange, reset]);

  const focusChip = (index: number) => chips.current?.querySelectorAll("button")[index]?.focus();

  return {
    segments,
    sources,
    panelId,
    chips,
    paragraphs,
    counts,
    cited,
    previewIndex,
    source,
    opened,
    activeIndex,
    active,
    target,
    notice,
    copy,
    close,
    focusChip,
    reset,
    setPreview,
    setTarget,
    onPreviewChange,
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
  const { opened, setTarget, panelId, active, target, reset, setPreview, onPreviewChange } = state;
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
      setPreview({ id: item.id, open: !expanded });
      onPreviewChange?.(expanded ? null : item.id);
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
  onClose: () => void;
  onOpen: CitedAnswerProps["onOpenSource"];
  onCopy: (text: string) => void;
  copied: boolean;
}

function PreviewActions({
  source,
  onOpen,
  onCopy,
  copied,
  link,
}: PreviewProps & { link: URL | undefined }) {
  const { quote } = source;
  if (!quote && !link && !onOpen) return null;
  const CopyIcon = copied ? Check : Copy;
  const copyLabel = copied ? "已复制" : "复制引文";
  const openLabel = (
    <>
      <ArrowUpRight aria-hidden="true" size={14} className="text-muted-foreground" />
      打开来源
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
  const { source, index, onClose } = props;
  const link = sourceLink(source.url);
  const { quote, date } = source;
  return (
    <div className="mx-px mt-3 mb-px space-y-2 rounded-lg bg-card p-3 text-xs leading-5 text-muted-foreground shadow-xs ring-1 ring-border [overflow-wrap:anywhere]">
      <div className="flex items-center gap-2">
        <SourceIcon source={source} index={index} />
        <span className="min-w-0 flex-1 truncate">
          {link?.hostname ?? source.site}
          {date && ` · ${date}`}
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
          aria-label="关闭来源"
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
function useQuoteCopy() {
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
      let message = "已复制引文";
      try {
        await navigator.clipboard.writeText(text);
      } catch {
        message = "复制失败，请手动复制引文";
      }
      // 来源切换、重试或卸载后忽略先前的异步结果。
      if (current !== attempt.current) return;
      setNotice(message);
      timer.current = setTimeout(reset, 1800);
    },
    [cancel, reset],
  );
  return { notice, copy, reset };
}
function CitationBody({ state }: { state: CitationState }) {
  const { paragraphs, active, target, sources } = state;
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
                        aria-label={`来源 ${n + 1}：${item.site} · ${item.title}`}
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
    <div ref={chips} className="mt-4 flex flex-wrap gap-1.5">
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
function CitationPanel({
  state,
  onOpenSource,
}: {
  state: CitationState;
  onOpenSource: CitedAnswerProps["onOpenSource"];
}) {
  const { panelId, opened, source, previewIndex, close, copy, notice } = state;
  return (
    <section
      id={panelId}
      data-slot="cited-answer-preview"
      aria-label={opened && `来源预览：${opened.title}`}
      aria-hidden={!opened}
      inert={!opened}
      className={citedPanel}
    >
      <div className="min-h-0 overflow-hidden">
        {source && previewIndex !== undefined && (
          <CitationPreview
            source={source}
            index={previewIndex}
            onClose={close}
            onOpen={onOpenSource}
            onCopy={copy}
            copied={notice === "已复制引文"}
          />
        )}
      </div>
    </section>
  );
}
function CitationFooter({
  state,
  action,
}: {
  state: CitationState;
  action: CitedAnswerProps["action"];
}) {
  const { notice, active, activeIndex, target, counts, opened, segments, cited } = state;
  return (
    <div className="flex min-h-11 items-center justify-between gap-3 border-0 border-t border-solid border-border py-2 pr-2.5 pl-5 @max-[360px]:pl-3">
      <output
        aria-live="polite"
        aria-atomic="true"
        className="min-w-0 truncate text-xs leading-4 text-muted-foreground"
      >
        {notice ||
          (active && activeIndex !== undefined ? (
            <>
              <span className="font-medium text-card-foreground">{active.site}</span> ·{" "}
              {target?.sentence !== undefined ? active.title : `被 ${counts[activeIndex]} 句引用`}
            </>
          ) : opened ? (
            <>
              引文来自 <span className="font-medium text-card-foreground">{opened.site}</span>
            </>
          ) : (
            <>
              {segments.length} 句中有{" "}
              <span className="font-medium text-card-foreground">{cited}</span> 句标注了来源
            </>
          ))}
      </output>
      {action && (
        <button
          type="button"
          data-slot="cited-answer-action"
          className={cn(citedControl, citedAction, citedRaised, "shrink-0")}
          onClick={() => action.onClick()}
        >
          <span className="truncate">{action.label}</span>
          <ArrowRight aria-hidden="true" size={14} className="shrink-0 text-muted-foreground" />
        </button>
      )}
    </div>
  );
}
export function CitedAnswer(input: CitedAnswerProps) {
  const {
    segments,
    sources,
    pagesRead,
    defaultOpen,
    onOpenSource,
    onPreviewChange,
    action,
    className,
    onKeyDownCapture,
    ...props
  } = input;
  const state = useCitations({ segments, sources, defaultOpen, onPreviewChange });

  function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDownCapture?.(event);
    if (event.key === "Escape" && state.opened && !event.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
      state.close();
    }
  }
  return (
    <div
      {...props}
      onKeyDownCapture={handleKeys}
      data-slot="cited-answer"
      className={cn(citedAnswerVariants, className)}
    >
      <div className="px-5 py-4 @max-[360px]:p-3">
        <div className="flex items-center gap-2 text-xs leading-4 text-muted-foreground">
          {sources.length > 0 && (
            <span className="flex -space-x-1">
              {sources.slice(0, 3).map((item, i) => (
                <SourceIcon key={item.id} source={item} index={i} />
              ))}
            </span>
          )}
          <span>
            {sources.length} 个来源{pagesRead !== undefined && ` · 已阅读 ${pagesRead} 页`}
          </span>
        </div>

        <CitationBody state={state} />
        <CitationChips state={state} />
        <CitationPanel state={state} onOpenSource={onOpenSource} />
      </div>
      <CitationFooter state={state} action={action} />
    </div>
  );
}
