/**
 * DiffTimeline 的内部交互底座：受控/非受控的打开编辑、键盘步进、悬停行与当前文件。
 */
import { useCallback, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import type { PreparedEdit, PreparedTimeline } from "./diff-timeline.model.js";

interface TimelineStateOptions {
  timeline: PreparedTimeline;
  live: boolean;
  openEdit?: number | null;
  defaultOpenEdit?: number | null;
  onOpenEditChange?: (index: number | null) => void;
}

export interface TimelineInteraction {
  openEdit: PreparedEdit | null;
  hoveredFile: string | null;
  activeFile: string | undefined;
  setHoveredFile: (file: string | null) => void;
  requestOpen: (index: number | null) => void;
  handleKeyDown: (event: KeyboardEvent<HTMLElement>) => void;
  handlePointer: (event: PointerEvent<HTMLElement>) => void;
}

/** 将受控值（优先）或内部值解析为可见编辑中的位置 */
function resolveOpenPosition(
  timeline: PreparedTimeline,
  rawIndex: number | null | undefined,
): number {
  if (rawIndex === null || rawIndex === undefined) return -1;
  return timeline.visible.findIndex((edit) => edit.index === rawIndex);
}

/** 键盘动作映射：undefined 表示忽略，null 表示关闭，数字为可见编辑位置 */
function keyboardTarget(key: string, position: number, last: number): number | null | undefined {
  switch (key) {
    case "ArrowRight":
      return position < 0 ? 0 : Math.min(last, position + 1);
    case "ArrowLeft":
      return position < 0 ? last : Math.max(0, position - 1);
    case "Home":
      return 0;
    case "End":
      return last;
    case "Escape":
      return position >= 0 ? null : undefined;
    default:
      return undefined;
  }
}

/** 指针横坐标映射到最近一条可见编辑的原始索引 */
function nearestEditIndex(
  visible: readonly PreparedEdit[],
  targetTime: number,
): number | undefined {
  let nearest = visible[0];
  let best = nearest ? Math.abs(nearest.at - targetTime) : Number.POSITIVE_INFINITY;
  for (const edit of visible) {
    const distance = Math.abs(edit.at - targetTime);
    if (distance < best) {
      best = distance;
      nearest = edit;
    }
  }
  return nearest?.index;
}

function pointerRatio(event: PointerEvent<HTMLElement>): number {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width <= 0) return 0.5;
  return Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
}

export function useDiffTimelineInteraction({
  timeline,
  live,
  openEdit,
  defaultOpenEdit,
  onOpenEditChange,
}: TimelineStateOptions): TimelineInteraction {
  const [internalOpen, setInternalOpen] = useState<number | null>(defaultOpenEdit ?? null);
  const [hoveredFile, setHoveredFile] = useState<string | null>(null);
  const controlled = openEdit !== undefined;
  const openPosition = resolveOpenPosition(timeline, controlled ? openEdit : internalOpen);
  const openEntry = openPosition >= 0 ? (timeline.visible[openPosition] ?? null) : null;

  const requestOpen = useCallback(
    (next: number | null) => {
      const current = controlled ? (openEdit ?? null) : internalOpen;
      if (next === current) return;
      if (!controlled) setInternalOpen(next);
      onOpenEditChange?.(next);
    },
    [controlled, internalOpen, onOpenEditChange, openEdit],
  );

  const handleKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    if (event.nativeEvent.isComposing || timeline.visible.length === 0) return;
    const target = keyboardTarget(event.key, openPosition, timeline.visible.length - 1);
    if (target === undefined) return;
    event.preventDefault();
    if (target === null) requestOpen(null);
    else {
      const edit = timeline.visible[target];
      if (edit) requestOpen(edit.index);
    }
  };

  const handlePointer = (event: PointerEvent<HTMLElement>) => {
    if (timeline.visible.length === 0) return;
    const index = nearestEditIndex(timeline.visible, pointerRatio(event) * timeline.duration);
    if (index !== undefined) requestOpen(index);
  };

  const activeFile = hoveredFile ?? openEntry?.file ?? (live ? timeline.currentFile : undefined);

  return {
    openEdit: openEntry,
    hoveredFile,
    activeFile,
    setHoveredFile,
    requestOpen,
    handleKeyDown,
    handlePointer,
  };
}
