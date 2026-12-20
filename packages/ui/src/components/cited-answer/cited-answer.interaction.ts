import { useCallback, useId, useMemo, useRef, useState } from "react";
import { indexCitations } from "./cited-answer.model.js";
import { useQuoteCopy } from "./cited-answer.state.js";
import type { CitedAnswerLabels, CitedSegment, CitedSource } from "./cited-answer.types.js";

interface CitationTarget {
  id: string;
  sentence?: number;
}

export interface UseCitationsInput {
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

export function useCitations(input: UseCitationsInput) {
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

export type CitationState = ReturnType<typeof useCitations>;

export function citationHighlighted(state: CitationState, index: number, citations: number[]) {
  const { activeIndex, opened, previewIndex, target } = state;
  if (activeIndex === undefined)
    return !!opened && previewIndex !== undefined && citations.includes(previewIndex);
  if (target?.sentence !== undefined) return target.sentence === index;
  return citations.includes(activeIndex);
}

export function citationTrigger(state: CitationState, item: CitedSource, sentence?: number) {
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
