"use client";

import {
  type FocusEvent,
  type KeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { extractSafeHost, resolveCitations, safeAnswerUrl } from "./ai-answer.a-parser.js";
import { SourceGlyph } from "./ai-answer.b-sources.js";
import type {
  AiAnswerBlock,
  AiAnswerInlineNode,
  AnswerBodyProps,
  CitationChipButtonProps,
  CitationChipProps,
  ResolvedCitation,
} from "./ai-answer.types.js";
import { ANS_CLS } from "./ai-answer.variants.js";

function PopoverSourceRow({ item }: { item: ResolvedCitation }) {
  const safeUrl = safeAnswerUrl(item.source.url);
  const host = extractSafeHost(item.source.url) ?? item.source.site;
  return (
    <span data-slot="ans-popover-item" className={ANS_CLS.citePopItem}>
      <span className="flex items-center gap-1.5">
        <SourceGlyph source={item.source} />
        <span className={ANS_CLS.sourceSite}>{host}</span>
        <span className={ANS_CLS.sourceIndex}>{item.index}</span>
      </span>
      {safeUrl ? (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={ANS_CLS.citePopTitleLink}
        >
          {item.source.title}
        </a>
      ) : (
        <span className={ANS_CLS.citePopTitleText}>{item.source.title}</span>
      )}
      {item.source.snippet ? (
        <span className={ANS_CLS.citePopSnippet}>{item.source.snippet}</span>
      ) : null}
    </span>
  );
}

function useCitationOpen(
  indices: readonly number[],
  onHighlightChange: (indices: readonly number[]) => void,
) {
  const [open, setOpen] = useState(false);
  const openPopover = useCallback(() => {
    setOpen(true);
    onHighlightChange(indices);
  }, [indices, onHighlightChange]);
  const closePopover = useCallback(() => {
    setOpen(false);
    onHighlightChange([]);
  }, [onHighlightChange]);

  useEffect(() => {
    if (!open) return;
    const onDocKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") closePopover();
    };
    document.addEventListener("keydown", onDocKey);
    return () => document.removeEventListener("keydown", onDocKey);
  }, [open, closePopover]);

  return { open, openPopover, closePopover };
}

function CitationChipButton({
  chipRef,
  indices,
  chipText,
  ariaLabel,
  open,
  isLit,
  onOpen,
  onClose,
}: CitationChipButtonProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "Escape" || !open) return;
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };
  return (
    <button
      ref={chipRef}
      type="button"
      data-slot="ans-cite-chip"
      data-cite-indices={indices.join(",")}
      data-lit={isLit ? "true" : undefined}
      aria-expanded={open}
      aria-label={ariaLabel}
      onFocus={onOpen}
      onClick={() => (open ? onClose() : onOpen())}
      onKeyDown={onKeyDown}
      className={ANS_CLS.citeChip}
    >
      <span>{chipText}</span>
    </button>
  );
}

function CitationPopover({ items, label }: { items: readonly ResolvedCitation[]; label: string }) {
  return (
    <span data-slot="ans-cite-popover" aria-label={label} className={ANS_CLS.citePopover}>
      {items.map((item) => (
        <PopoverSourceRow key={item.source.id} item={item} />
      ))}
    </span>
  );
}

function CitationChip(p: CitationChipProps) {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const chipRef = useRef<HTMLButtonElement | null>(null);
  const items = resolveCitations(p.indices, p.sources);
  const { open, openPopover, closePopover } = useCitationOpen(p.indices, p.onHighlightChange);

  if (items.length === 0) {
    return (
      <span className="mx-0.5 text-[11px] text-muted-foreground tabular-nums">
        [{p.indices.join(",")}]
      </span>
    );
  }
  const first = items[0]!;
  const chipText =
    items.length > 1 ? `${first.source.site} +${items.length - 1}` : first.source.site;
  const isLit = open || p.indices.some((idx) => p.litIndices.has(idx));
  const onBlur = (e: FocusEvent<HTMLSpanElement>) => {
    if (!e.relatedTarget || !wrapRef.current?.contains(e.relatedTarget as Node)) closePopover();
  };

  return (
    <span
      ref={wrapRef}
      data-slot="ans-cite-wrap"
      className={ANS_CLS.citeWrap}
      onMouseEnter={openPopover}
      onMouseLeave={closePopover}
      onBlur={onBlur}
    >
      <CitationChipButton
        chipRef={chipRef}
        indices={p.indices}
        chipText={chipText}
        ariaLabel={p.labels.citationChipAria(first.source.site, p.indices)}
        open={open}
        isLit={isLit}
        onOpen={openPopover}
        onClose={closePopover}
      />
      {open ? <CitationPopover items={items} label={p.labels.sourcePopoverLabel} /> : null}
    </span>
  );
}

type InlineRunProps = Omit<AnswerBodyProps, "parsed" | "isStreaming"> & {
  nodes: readonly AiAnswerInlineNode[];
  showCursor: boolean;
};

function InlineRun(p: InlineRunProps) {
  return (
    <>
      {p.nodes.map((node, idx) => {
        if (node.type === "cite") {
          return node.wordIndex < p.visibleWords ? (
            <CitationChip
              key={`c-${idx}-${node.indices.join("-")}`}
              indices={node.indices}
              sources={p.sources}
              litIndices={p.litIndices}
              labels={p.labels}
              onHighlightChange={p.onHighlightChange}
            />
          ) : null;
        }
        if (node.startWord >= p.visibleWords) return null;
        const content = node.tokens
          .filter((tok) => tok.wordIndex < p.visibleWords)
          .map((tok) => (
            <span key={tok.wordIndex} data-slot={p.animateWords ? "ans-word-anim" : undefined}>
              {tok.text}
            </span>
          ));
        return node.bold ? (
          <strong key={`b-${idx}`} className="font-semibold text-foreground">
            {content}
          </strong>
        ) : (
          <span key={`t-${idx}`}>{content}</span>
        );
      })}
      {p.showCursor ? (
        <span data-slot="ans-cursor" aria-hidden="true" className={ANS_CLS.cursor} />
      ) : null}
    </>
  );
}

function AnswerBlockView({
  block,
  isLastBlock,
  ...rest
}: Omit<AnswerBodyProps, "parsed"> & { block: AiAnswerBlock; isLastBlock: boolean }) {
  if (block.startWord >= rest.visibleWords) return null;
  if (block.type === "paragraph") {
    return (
      <p className={ANS_CLS.paragraph}>
        <InlineRun nodes={block.nodes} {...rest} showCursor={rest.isStreaming && isLastBlock} />
      </p>
    );
  }
  const visibleItems = block.items.filter((item) => item.startWord < rest.visibleWords);
  return (
    <ul className={ANS_CLS.list}>
      {visibleItems.map((item, iIdx) => (
        <li key={`li-${iIdx}`}>
          <InlineRun
            nodes={item.nodes}
            {...rest}
            showCursor={rest.isStreaming && isLastBlock && iIdx === visibleItems.length - 1}
          />
        </li>
      ))}
    </ul>
  );
}

export function AnswerBody({ parsed, ...rest }: AnswerBodyProps) {
  let lastBlockIdx = -1;
  for (let i = 0; i < parsed.blocks.length; i += 1) {
    if (parsed.blocks[i]!.startWord < rest.visibleWords) lastBlockIdx = i;
  }
  if (lastBlockIdx < 0) {
    return rest.isStreaming ? (
      <div data-slot="ans-body" className={ANS_CLS.bodyWrap}>
        <p className={ANS_CLS.paragraph}>
          <span data-slot="ans-cursor" aria-hidden="true" className={ANS_CLS.cursor} />
        </p>
      </div>
    ) : null;
  }
  return (
    <div data-slot="ans-body" className={ANS_CLS.bodyWrap}>
      {parsed.blocks.map((block, bIdx) => (
        <AnswerBlockView
          key={`${block.type}-${bIdx}`}
          block={block}
          isLastBlock={bIdx === lastBlockIdx}
          {...rest}
        />
      ))}
    </div>
  );
}
