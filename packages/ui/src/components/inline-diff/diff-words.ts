import type { DiffSegment } from "./inline-diff.types.js";

type Word = { segment: string; index: number };

function words(text: string, segmenter: Intl.Segmenter) {
  const result: Word[] = [];
  for (const part of segmenter.segment(text)) {
    if (part.segment.trim()) result.push(part);
  }
  return result;
}

// Hirschberg 分治只保存当前行，避免为整段文本分配二维矩阵。
function lengths(a: Word[], b: Word[], reverse: boolean) {
  const row = new Uint32Array(b.length + 1);
  for (let i = 0; i < a.length; i++) {
    const token = a[reverse ? a.length - 1 - i : i]!.segment;
    let diagonal = 0;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j]!;
      const other = b[reverse ? b.length - j : j - 1]!.segment;
      row[j] = token === other ? diagonal + 1 : Math.max(above, row[j - 1]!);
      diagonal = above;
    }
  }
  return row;
}

function splitWords(left: Word[], right: Word[], b: Word[]) {
  const prefix = lengths(left, b, false);
  const suffix = lengths(right, b, true);
  let best = 0;
  let split = -1;
  for (let i = 0; i <= b.length; i++) {
    const count = prefix[i]! + suffix[b.length - i]!;
    if (count <= best) continue;
    best = count;
    split = i;
  }
  return split;
}

type MatchWord = (a: Word, b: Word) => void;

function matchWords(a: Word[], b: Word[], match: MatchWord) {
  if (!a.length || !b.length) return;
  if (a.length === 1) {
    const found = b.find((word) => word.segment === a[0]!.segment);
    if (found) match(a[0]!, found);
    return;
  }
  const mid = Math.floor(a.length / 2);
  const left = a.slice(0, mid);
  const right = a.slice(mid);
  const split = splitWords(left, right, b);
  if (split < 0) return;
  matchWords(left, b.slice(0, split), match);
  matchWords(right, b.slice(split), match);
}

function alignWords(a: Word[], b: Word[], match: MatchWord) {
  const limit = Math.min(a.length, b.length);
  let head = 0;
  while (head < limit && a[head]!.segment === b[head]!.segment) {
    match(a[head]!, b[head]!);
    head++;
  }
  let tail = 0;
  while (tail < limit - head && a.at(-tail - 1)!.segment === b.at(-tail - 1)!.segment) tail++;
  matchWords(a.slice(head, a.length - tail), b.slice(head, b.length - tail), match);
  for (; tail > 0; tail--) match(a.at(-tail)!, b.at(-tail)!);
}

function equalText(result: DiffSegment[], text: string) {
  if (!text) return;
  const previous = result.at(-1);
  if (previous?.type === "equal") previous.text += text;
  else result.push({ type: "equal", text });
}

function appendGap(result: DiffSegment[], a: string, b: string) {
  if (a === b) return equalText(result, a);
  let start = 0;
  let end = 0;
  while (a[start] === b[start] && a[start]?.trim() === "") start++;
  const limit = Math.min(a.length, b.length) - start;
  while (end < limit && a.at(-end - 1) === b.at(-end - 1) && a.at(-end - 1)!.trim() === "") end++;
  equalText(result, a.slice(0, start));
  result.push({
    type: "change",
    remove: a.slice(start, a.length - end),
    insert: b.slice(start, b.length - end),
  });
  equalText(result, a.slice(a.length - end));
}

export function diffWords(original: string, suggested: string): DiffSegment[] {
  if (original === suggested) return original ? [{ type: "equal", text: original }] : [];
  const segmenter = new Intl.Segmenter("zh", { granularity: "word" });
  const result: DiffSegment[] = [];
  let from = 0;
  let to = 0;
  alignWords(words(original, segmenter), words(suggested, segmenter), (a, b) => {
    appendGap(result, original.slice(from, a.index), suggested.slice(to, b.index));
    equalText(result, a.segment);
    from = a.index + a.segment.length;
    to = b.index + b.segment.length;
  });
  appendGap(result, original.slice(from), suggested.slice(to));
  return result;
}
