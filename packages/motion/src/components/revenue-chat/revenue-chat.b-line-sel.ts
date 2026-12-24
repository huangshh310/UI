import {
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useState,
} from "react";
import { formatRcMoneyK } from "./revenue-chat.a-model.js";
import type {
  RevenueChatFocus,
  RevenueForecastChart,
  RevenueTrendChart,
} from "./revenue-chat.types.js";

const indexFromClientX = (el: HTMLElement, clientX: number, count: number): number => {
  const rect = el.getBoundingClientRect();
  const ratio = rect.width > 0 ? Math.min(1, Math.max(0, (clientX - rect.left) / rect.width)) : 0;
  return Math.round(ratio * Math.max(0, count - 1));
};

function buildLineFocus(
  chart: RevenueTrendChart | RevenueForecastChart,
  rawFrom: number,
  rawTo: number,
  turnId?: string,
): RevenueChatFocus {
  const from = Math.min(rawFrom, rawTo);
  const to = Math.max(rawFrom, rawTo);
  const startLabel = chart.labels[from] ?? "";
  const endLabel = chart.labels[to] ?? startLabel;
  const label = from === to ? startLabel : `${startLabel} – ${endLabel}`;
  const values =
    chart.kind === "trend"
      ? chart.current.slice(from, to + 1)
      : chart.labels
          .slice(from, to + 1)
          .map((_, offset) => chart.actual[from + offset] ?? chart.forecast[from + offset] ?? 0);
  const sum = values.reduce((acc, v) => acc + v, 0);
  return { chart: chart.kind, from, to, label, detail: formatRcMoneyK(sum), turnId };
}

export function useLineChartSelection(
  chart: RevenueTrendChart | RevenueForecastChart,
  turnId: string | undefined,
) {
  const count = chart.labels.length;
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const [dragEnd, setDragEnd] = useState<number | null>(null);
  const [picked, setPicked] = useState<RevenueChatFocus | null>(null);
  const [kbPicking, setKbPicking] = useState(false);

  const commitPick = (from: number, to: number) => {
    setPicked(buildLineFocus(chart, from, to, turnId));
    setKbPicking(false);
    setDragStart(null);
    setDragEnd(null);
  };

  const clearPick = () => {
    setPicked(null);
    setKbPicking(false);
    setDragStart(null);
    setDragEnd(null);
  };

  return {
    count,
    hoverIdx,
    setHoverIdx,
    dragStart,
    setDragStart,
    dragEnd,
    setDragEnd,
    picked,
    kbPicking,
    setKbPicking,
    commitPick,
    clearPick,
  };
}

export type LineSel = ReturnType<typeof useLineChartSelection>;

function stepKeyCursor(key: string, cur: number, count: number): number | null {
  if (key === "ArrowRight") return Math.min(count - 1, cur + 1);
  if (key === "ArrowLeft") return Math.max(0, cur - 1);
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return null;
}

export function handleLineChartKey(event: ReactKeyboardEvent<HTMLDivElement>, sel: LineSel) {
  if (sel.count === 0) return;
  const cur = sel.hoverIdx ?? 0;
  const stepped = stepKeyCursor(event.key, cur, sel.count);
  if (stepped !== null) {
    event.preventDefault();
    sel.setHoverIdx(stepped);
    if (sel.kbPicking) sel.setDragEnd(stepped);
    return;
  }
  if (event.key === "Enter") {
    event.preventDefault();
    if (sel.kbPicking) {
      sel.commitPick(sel.dragStart ?? cur, sel.dragEnd ?? cur);
      return;
    }
    sel.setKbPicking(true);
    sel.setDragStart(cur);
    sel.setDragEnd(cur);
    sel.setHoverIdx(cur);
  } else if (event.key === "Escape") {
    event.preventDefault();
    sel.clearPick();
  }
}

export function computeBandMetrics(sel: LineSel) {
  const maxIdx = Math.max(1, sel.count - 1);
  const range = sel.picked
    ? { from: sel.picked.from, to: sel.picked.to }
    : sel.dragStart !== null && sel.dragEnd !== null
      ? { from: Math.min(sel.dragStart, sel.dragEnd), to: Math.max(sel.dragStart, sel.dragEnd) }
      : null;
  if (!range) return { maxIdx, hasBand: false, leftPct: 0, widthPct: 0 };
  return {
    maxIdx,
    hasBand: true,
    leftPct: (range.from / maxIdx) * 100,
    widthPct: Math.max(4, ((range.to - range.from) / maxIdx) * 100),
  };
}

export function buildPointerHandlers(sel: LineSel) {
  return {
    onPointerDown: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (sel.count === 0) return;
      const idx = indexFromClientX(e.currentTarget, e.clientX, sel.count);
      sel.clearPick();
      sel.setDragStart(idx);
      sel.setDragEnd(idx);
      sel.setHoverIdx(idx);
    },
    onPointerMove: (e: ReactPointerEvent<HTMLDivElement>) => {
      if (sel.count === 0) return;
      const idx = indexFromClientX(e.currentTarget, e.clientX, sel.count);
      sel.setHoverIdx(idx);
      if (sel.dragStart !== null) sel.setDragEnd(idx);
    },
    onPointerUp: () => {
      if (sel.dragStart === null) return;
      const end = sel.dragEnd ?? sel.dragStart;
      if (Math.abs(end - sel.dragStart) >= 1) sel.commitPick(sel.dragStart, end);
      else {
        sel.setDragStart(null);
        sel.setDragEnd(null);
      }
    },
    onPointerLeave: () => {
      if (sel.dragStart === null) sel.setHoverIdx(null);
    },
  };
}
