import { cn } from "@matt-ui/utils";
import { ArrowUpRight, Check, Copy, X } from "lucide-react";
import { memo, type ReactNode } from "react";
import { defaultFormatDate, sourceLink } from "./cited-answer.model.js";
import type { CitedAnswerBaseProps, CitedAnswerLabels, CitedSource } from "./cited-answer.types.js";
import { citedAction, citedControl, citedRaised } from "./cited-answer.variants.js";

export function SourceIcon({ source, index }: { source: CitedSource; index: number }) {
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

export const CitationPreview = memo(function CitationPreview(props: PreviewProps) {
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
