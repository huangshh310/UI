import { diffLineTokens, highlightPlainLine, type CodeSpan } from "./hunk-diff.lexer.js";
import type {
  HunkDiffData,
  HunkDiffItem,
  HunkDiffLabels,
  HunkDiffLine,
  HunkDiffLineKind,
  HunkDiffVerdict,
} from "./hunk-diff.types.js";

export const TICK_COUNT = 22;

export const DEFAULT_HUNK_DIFF_LABELS: HunkDiffLabels = {
  region: "变更块审阅",
  loading: "正在加载代码差异",
  empty: "当前文件没有可审阅的变更",
  error: "代码差异加载失败",
  retry: "重试",
  viewSwitcher: "切换差异视图",
  unified: "单栏",
  split: "分栏",
  linesRange: (start, end) => `第 ${start}–${end} 行`,
  writing: "写入中",
  writingChanges: "正在写入变更...",
  accept: "接受",
  reject: "拒绝",
  undo: "撤销",
  accepted: "已接受",
  rejected: "已拒绝",
  leftToReview: (remaining, total) => `剩余 ${remaining} / ${total} 项待审`,
  verdictsSummary: (accepted, rejected) => `${accepted} 项已接受 · ${rejected} 项已拒绝`,
  rejectAll: "全部拒绝",
  acceptAll: "全部接受",
  applyChanges: (count) => `应用 ${count} 处变更`,
  discardAll: "放弃全部变更",
  appliedTo: (fileName) => `已应用到 ${fileName}`,
  openFile: (fileName) => `打开 ${fileName}`,
  noOtherChanges: (fileName) => `${fileName} 无其他变更`,
  scrollRegion: "代码差异审阅区",
};

export interface NumberedRow {
  key: string;
  kind: HunkDiffLineKind;
  oldNo: number | null;
  newNo: number | null;
  spans: CodeSpan[];
  settled: boolean;
}

export interface SplitRowPair {
  key: string;
  left: NumberedRow | null;
  right: NumberedRow | null;
}

export interface ComputedHunk {
  hunk: HunkDiffItem;
  verdict: HunkDiffVerdict;
  writing: boolean;
  visible: boolean;
  rangeStart: number;
  rangeEnd: number;
  unifiedRows: NumberedRow[];
  splitRows: SplitRowPair[];
  adds: number;
  dels: number;
}

export interface ComputedDiffModel {
  dirPath: string;
  fileName: string;
  fileExt: string;
  hunks: ComputedHunk[];
  totalAdds: number;
  totalDels: number;
  greenTicks: number;
  redTicks: number;
  streaming: boolean;
  pendingCount: number;
  acceptedCount: number;
  rejectedCount: number;
}

export function splitFilePath(file: string): {
  dirPath: string;
  fileName: string;
  fileExt: string;
} {
  const slash = file.lastIndexOf("/");
  const dirPath = slash >= 0 ? file.slice(0, slash + 1) : "";
  const fileName = slash >= 0 ? file.slice(slash + 1) : file;
  const dot = fileName.lastIndexOf(".");
  const fileExt = dot > 0 ? fileName.slice(dot + 1, dot + 5).toUpperCase() : "TXT";
  return { dirPath, fileName, fileExt };
}

function pairAdjacentDiffSpans(lines: readonly HunkDiffLine[]): CodeSpan[][] {
  const result: CodeSpan[][] = lines.map(([, text]) => highlightPlainLine(text));
  let i = 0;
  while (i < lines.length) {
    if (lines[i]![0] !== "del") {
      i += 1;
      continue;
    }
    const delStart = i;
    while (i < lines.length && lines[i]![0] === "del") i += 1;
    const addStart = i;
    while (i < lines.length && lines[i]![0] === "add") i += 1;
    const pairs = Math.min(addStart - delStart, i - addStart);
    for (let k = 0; k < pairs; k += 1) {
      const { delSpans, addSpans } = diffLineTokens(
        lines[delStart + k]![1],
        lines[addStart + k]![1],
      );
      result[delStart + k] = delSpans;
      result[addStart + k] = addSpans;
    }
  }
  return result;
}

function isSkippedByVerdict(verdict: HunkDiffVerdict, kind: HunkDiffLineKind): boolean {
  return (verdict === "accepted" && kind === "del") || (verdict === "rejected" && kind === "add");
}

function buildNumberedRows(
  hunk: HunkDiffItem,
  lines: readonly HunkDiffLine[],
  verdict: HunkDiffVerdict,
): NumberedRow[] {
  const spansList = verdict === "pending" ? pairAdjacentDiffSpans(lines) : null;
  let oldNo = hunk.oldStart;
  let newNo = hunk.newStart;
  const rows: NumberedRow[] = [];

  for (let idx = 0; idx < lines.length; idx += 1) {
    const [kind, text] = lines[idx]!;
    const o = kind === "add" ? null : oldNo++;
    const n = kind === "del" ? null : newNo++;
    if (isSkippedByVerdict(verdict, kind)) continue;
    const settled = verdict !== "pending";
    rows.push({
      key: `${hunk.id}-${idx}`,
      kind: settled ? "ctx" : kind,
      oldNo: o,
      newNo: n,
      spans: settled ? highlightPlainLine(text) : spansList![idx]!,
      settled,
    });
  }
  return rows;
}

function buildSplitPairs(rows: NumberedRow[], hunkId: string): SplitRowPair[] {
  const pairs: SplitRowPair[] = [];
  let i = 0;
  while (i < rows.length) {
    const row = rows[i]!;
    if (row.kind === "ctx") {
      pairs.push({ key: `${hunkId}-s-${i}`, left: row, right: row });
      i += 1;
      continue;
    }
    const dels: NumberedRow[] = [];
    const adds: NumberedRow[] = [];
    while (i < rows.length && rows[i]!.kind !== "ctx") {
      if (rows[i]!.kind === "del") dels.push(rows[i]!);
      else adds.push(rows[i]!);
      i += 1;
    }
    const count = Math.max(dels.length, adds.length);
    for (let k = 0; k < count; k += 1) {
      pairs.push({
        key: `${hunkId}-s-${i}-${k}`,
        left: dels[k] ?? null,
        right: adds[k] ?? null,
      });
    }
  }
  return pairs;
}

function computeHunkEntry(
  hunk: HunkDiffItem,
  verdict: HunkDiffVerdict,
  visibleCount: number,
): ComputedHunk {
  const slice = hunk.lines.slice(0, visibleCount);
  const writing = visibleCount > 0 && visibleCount < hunk.lines.length;
  const unifiedRows = buildNumberedRows(hunk, slice, verdict);
  const splitRows = buildSplitPairs(unifiedRows, hunk.id);
  const adds = slice.filter(([k]) => k === "add").length;
  const dels = slice.filter(([k]) => k === "del").length;
  const rangeEnd = hunk.newStart + Math.max(0, slice.filter(([k]) => k !== "del").length - 1);

  return {
    hunk,
    verdict,
    writing,
    visible: visibleCount > 0,
    rangeStart: hunk.newStart,
    rangeEnd: Math.max(hunk.newStart, rangeEnd),
    unifiedRows,
    splitRows,
    adds,
    dels,
  };
}

function computeTickCounts(adds: number, dels: number): { greenTicks: number; redTicks: number } {
  const total = adds + dels;
  if (total === 0) return { greenTicks: 0, redTicks: 0 };
  const occupied = Math.min(TICK_COUNT, Math.max(2, Math.round(total * 1.1)));
  const greenTicks = adds > 0 ? Math.max(1, Math.round((adds / total) * occupied)) : 0;
  const redTicks =
    dels > 0 ? Math.max(1, Math.min(TICK_COUNT - greenTicks, occupied - greenTicks)) : 0;
  return { greenTicks, redTicks };
}

export function buildHunkDiffModel(
  data: HunkDiffData,
  verdicts: Record<string, HunkDiffVerdict>,
  shown?: number,
): ComputedDiffModel {
  const totalLines = data.hunks.reduce((acc, h) => acc + h.lines.length, 0);
  const remainingBudget = typeof shown === "number" ? Math.max(0, Math.floor(shown)) : totalLines;
  let budget = remainingBudget;

  const hunks = data.hunks.map((hunk) => {
    const take = Math.min(hunk.lines.length, budget);
    budget = Math.max(0, budget - take);
    return computeHunkEntry(hunk, verdicts[hunk.id] ?? "pending", take);
  });

  let totalAdds = 0;
  let totalDels = 0;
  let pendingCount = 0;
  let acceptedCount = 0;
  let rejectedCount = 0;

  for (const item of hunks) {
    if (item.verdict !== "rejected") {
      totalAdds += item.adds;
      totalDels += item.dels;
    }
    if (item.verdict === "accepted") acceptedCount += 1;
    else if (item.verdict === "rejected") rejectedCount += 1;
    else pendingCount += 1;
  }

  const { greenTicks, redTicks } = computeTickCounts(totalAdds, totalDels);
  return {
    ...splitFilePath(data.file),
    hunks,
    totalAdds,
    totalDels,
    greenTicks,
    redTicks,
    streaming: remainingBudget < totalLines,
    pendingCount,
    acceptedCount,
    rejectedCount,
  };
}
