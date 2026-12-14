/**
 * DiffTimeline 的数据准备：把编辑序列规范化为带累计值的模型，并按首次触碰顺序聚合文件。
 */
import type { DiffEdit, DiffTimelineLine } from "./diff-timeline.types.js";
import {
  resolveFileKind,
  resolveNiceScale,
  resolveTimeTicks,
  splitFilePath,
  type DiffFileKind,
} from "./diff-timeline.utils.js";

export interface PreparedEdit {
  index: number;
  at: number;
  file: string;
  folder: string;
  base: string;
  kind: DiffFileKind;
  added: number;
  removed: number;
  diff: DiffTimelineLine[];
  cumulativeAdded: number;
  cumulativeRemoved: number;
  binary: boolean;
}

export interface FileAggregate {
  file: string;
  folder: string;
  base: string;
  kind: DiffFileKind;
  added: number;
  removed: number;
  binary: boolean;
  edits: PreparedEdit[];
}

export interface PreparedTimeline {
  all: PreparedEdit[];
  visible: PreparedEdit[];
  files: FileAggregate[];
  totals: { added: number; removed: number; net: number; files: number };
  elapsed: number;
  duration: number;
  chartElapsed: number;
  maxValue: number;
  yScale: { max: number; step: number; ticks: number[] };
  xTicks: number[];
  currentFile?: string;
}

const safeCount = (value: number): number =>
  Number.isFinite(value) ? Math.max(0, Math.round(value)) : 0;

const safeTime = (value: number): number => (Number.isFinite(value) ? Math.max(0, value) : 0);

const normalizeEdits = (edits: readonly DiffEdit[]): PreparedEdit[] => {
  const normalized = edits.map((edit, index) => {
    const at = safeTime(edit.at);
    const added = safeCount(edit.added);
    const removed = safeCount(edit.removed);
    const path = splitFilePath(edit.file);
    const diff = Array.isArray(edit.diff)
      ? edit.diff.filter((line) => line && typeof line.content === "string")
      : [];
    return {
      index,
      at,
      file: edit.file || path.folder + path.base,
      folder: path.folder,
      base: path.base,
      kind: resolveFileKind(edit.file),
      added,
      removed,
      diff,
      cumulativeAdded: 0,
      cumulativeRemoved: 0,
      binary: added === 0 && removed === 0,
    };
  });
  normalized.sort((a, b) => a.at - b.at || a.index - b.index);
  let added = 0;
  let removed = 0;
  for (const edit of normalized) {
    added += edit.added;
    removed += edit.removed;
    edit.cumulativeAdded = added;
    edit.cumulativeRemoved = removed;
  }
  return normalized;
};

const aggregateFiles = (visible: readonly PreparedEdit[]): FileAggregate[] => {
  const byFile = new Map<string, FileAggregate>();
  for (const edit of visible) {
    const existing = byFile.get(edit.file);
    if (!existing) {
      byFile.set(edit.file, {
        file: edit.file,
        folder: edit.folder,
        base: edit.base,
        kind: edit.kind,
        added: edit.added,
        removed: edit.removed,
        binary: edit.binary,
        edits: [edit],
      });
      continue;
    }
    existing.added += edit.added;
    existing.removed += edit.removed;
    existing.binary = existing.added === 0 && existing.removed === 0;
    existing.edits.push(edit);
  }
  return [...byFile.values()];
};

export function prepareDiffTimeline(
  edits: readonly DiffEdit[],
  elapsedInput?: number,
  durationInput?: number,
): PreparedTimeline {
  const all = normalizeEdits(edits);
  const lastAt = all.at(-1)?.at ?? 0;
  const elapsed = Number.isFinite(elapsedInput) ? safeTime(elapsedInput as number) : lastAt;
  const runDuration = Math.max(60, Math.ceil(lastAt / 60) * 60);
  const explicit =
    Number.isFinite(durationInput) && (durationInput as number) > 0
      ? (durationInput as number)
      : runDuration;
  const duration = Math.max(explicit, lastAt, 1);
  const visible = all.filter((edit) => edit.at <= elapsed);
  const files = aggregateFiles(visible);
  const added = visible.reduce((sum, edit) => sum + edit.added, 0);
  const removed = visible.reduce((sum, edit) => sum + edit.removed, 0);
  const maxValue = all.reduce(
    (max, edit) => Math.max(max, edit.cumulativeAdded, edit.cumulativeRemoved),
    0,
  );
  return {
    all,
    visible,
    files,
    totals: { added, removed, net: added - removed, files: files.length },
    elapsed,
    duration,
    chartElapsed: Math.min(elapsed, duration),
    maxValue,
    yScale: resolveNiceScale(maxValue),
    xTicks: resolveTimeTicks(duration),
    currentFile: visible.at(-1)?.file,
  };
}
