import { useCallback, useId, useMemo, useRef, useState } from "react";
import { indexCitations } from "./cited-answer.model.js";
import { useQuoteCopy } from "./cited-answer.state.js";
import type { CitedAnswerProps, CitedSource } from "./cited-answer.types.js";
interface CitationTarget {
  id: string;
  sentence?: number;
}

export function useCitations(props: CitedAnswerProps) {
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
export type CitationState = ReturnType<typeof useCitations>;

export function citationHighlighted(state: CitationState, index: number, citations: number[]) {
  const { activeIndex, opened, previewIndex, target } = state;
  if (activeIndex === undefined)
    return !!opened && previewIndex !== undefined && citations.includes(previewIndex);
  if (target?.sentence !== undefined) return target.sentence === index;
  return citations.includes(activeIndex);
}
export function citationTrigger(state: CitationState, item: CitedSource, sentence?: number) {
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
