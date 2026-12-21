/**
 * AskFilter 的几何连线测量与浮层定位 Hook。
 */
import { type RefObject, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { isAfClauseUnsure } from "./ask-filter.model.js";
import type { AskFilterClause } from "./ask-filter.types.js";

export interface AfThreadPath {
  id: string;
  d: string;
  endX: number;
  endY: number;
  tone: "unsure" | "active" | "resolved";
}

export interface AfPopoverCoords {
  top: number;
  left: number;
  minWidth: number;
}

const buildAfThreadPath = ({
  clause,
  phraseEl,
  chipEl,
  stageRect,
  openClauseId,
  hoveredClauseId,
}: {
  clause: AskFilterClause;
  phraseEl: HTMLSpanElement;
  chipEl: HTMLElement;
  stageRect: DOMRect;
  openClauseId: string | null;
  hoveredClauseId: string | null;
}): AfThreadPath | null => {
  const phraseRect = phraseEl.getBoundingClientRect();
  const chipRect = chipEl.getBoundingClientRect();
  if (phraseRect.width === 0 || chipRect.width === 0) return null;

  const x1 = phraseRect.left + phraseRect.width / 2 - stageRect.left;
  const y1 = phraseRect.bottom + 3 - stageRect.top;
  const x2 = chipRect.left + chipRect.width / 2 - stageRect.left;
  const y2 = chipRect.top - 3 - stageRect.top;
  const dy = Math.max(18, y2 - y1);

  const d = `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${(y1 + dy * 0.56).toFixed(1)}, ${x2.toFixed(1)} ${(y2 - dy * 0.44).toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
  const tone = isAfClauseUnsure(clause)
    ? "unsure"
    : openClauseId === clause.id || hoveredClauseId === clause.id
      ? "active"
      : "resolved";

  return { id: clause.id, d, endX: x2, endY: y2, tone };
};

const measureAfStageThreads = ({
  stage,
  phraseMap,
  chipMap,
  clauses,
  openClauseId,
  hoveredClauseId,
}: {
  stage: HTMLDivElement;
  phraseMap: Map<string, HTMLSpanElement>;
  chipMap: Map<string, HTMLElement>;
  clauses: AskFilterClause[];
  openClauseId: string | null;
  hoveredClauseId: string | null;
}): AfThreadPath[] | null => {
  const stageRect = stage.getBoundingClientRect();
  if (stageRect.width === 0 || stageRect.height === 0) return null;

  const next: AfThreadPath[] = [];
  for (const clause of clauses) {
    const phraseEl = phraseMap.get(clause.id);
    const chipEl = chipMap.get(clause.id);
    if (!phraseEl || !chipEl) continue;
    const item = buildAfThreadPath({
      clause,
      phraseEl,
      chipEl,
      stageRect,
      openClauseId,
      hoveredClauseId,
    });
    if (item) next.push(item);
  }
  return next;
};

const useAfStageObserver = (stageRef: RefObject<HTMLDivElement | null>, measure: () => void) => {
  useLayoutEffect(() => {
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [measure]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(measure);
    observer.observe(stage);
    window.addEventListener("resize", measure);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [measure, stageRef]);
};

export const useAskFilterThreads = ({
  stageRef,
  phraseRefs,
  chipRefs,
  clauses,
  showThreads,
  openClauseId,
  hoveredClauseId,
  scrollLeft,
}: {
  stageRef: RefObject<HTMLDivElement | null>;
  phraseRefs: RefObject<Map<string, HTMLSpanElement>>;
  chipRefs: RefObject<Map<string, HTMLElement>>;
  clauses: AskFilterClause[];
  showThreads: boolean;
  openClauseId: string | null;
  hoveredClauseId: string | null;
  scrollLeft: number;
}): AfThreadPath[] => {
  const [paths, setPaths] = useState<AfThreadPath[]>([]);

  const measure = useCallback(() => {
    const stage = stageRef.current;
    if (!stage || !showThreads || clauses.length === 0 || scrollLeft < 0) return;
    const next = measureAfStageThreads({
      stage,
      phraseMap: phraseRefs.current,
      chipMap: chipRefs.current,
      clauses,
      openClauseId,
      hoveredClauseId,
    });
    if (next) setPaths(next);
  }, [
    chipRefs,
    clauses,
    hoveredClauseId,
    openClauseId,
    phraseRefs,
    scrollLeft,
    showThreads,
    stageRef,
  ]);

  useAfStageObserver(stageRef, measure);
  return showThreads ? paths : [];
};

const computePopoverCoords = (anchorEl: HTMLElement): AfPopoverCoords => {
  const rect = anchorEl.getBoundingClientRect();
  const estimatedHeight = 200;
  const gap = 8;
  const minWidth = Math.max(236, Math.round(rect.width));
  const openAbove =
    rect.bottom + gap + estimatedHeight > window.innerHeight - 12 &&
    rect.top - gap - estimatedHeight > 12;

  const top = openAbove
    ? Math.max(12, rect.top - gap - estimatedHeight)
    : Math.min(window.innerHeight - 60, rect.bottom + gap);
  const maxLeft = Math.max(12, window.innerWidth - minWidth - 12);
  const left = Math.min(Math.max(12, rect.left), maxLeft);
  return { top, left, minWidth };
};

export const useAfPopoverPosition = (
  anchorEl: HTMLElement | null,
  isOpen: boolean,
): AfPopoverCoords | null => {
  const [coords, setCoords] = useState<AfPopoverCoords | null>(null);

  useLayoutEffect(() => {
    if (!isOpen || !anchorEl) return;
    const update = () => setCoords(computePopoverCoords(anchorEl));
    const frame = requestAnimationFrame(update);
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [anchorEl, isOpen]);

  return isOpen && anchorEl ? coords : null;
};
