import type { CitedSegment, CitedSource } from "./cited-answer.types.js";

export interface Sentence {
  index: number;
  before: string;
  text: string;
  after: string;
  citations: number[];
}

export function indexCitations(segments: readonly CitedSegment[], sources: readonly CitedSource[]) {
  const sourceIndex = new Map(sources.map(({ id }, index) => [id, index]));
  const counts = sources.map(() => 0);
  const paragraphs: Sentence[][] = [];
  let cited = 0;
  segments.forEach(({ text, cite, paragraph }, index) => {
    const citations: number[] = [];
    for (const id of cite ?? []) {
      const source = sourceIndex.get(id);
      if (source === undefined || citations.includes(source)) continue;
      citations.push(source);
      counts[source] = (counts[source] ?? 0) + 1;
    }
    if (citations.length) cited++;
    let line = paragraphs.at(-1);
    if (!line || paragraph) {
      line = [];
      paragraphs.push(line);
    }
    const trimmed = text.trim();
    const start = text.length - text.trimStart().length;
    line.push({
      index,
      before: text.slice(0, start),
      text: trimmed,
      after: text.slice(start + trimmed.length),
      citations,
    });
  });
  return { sourceIndex, counts, paragraphs, cited };
}

export function sourceLink(value: string | undefined) {
  if (!value) return;
  try {
    const url = new URL(value);
    if (url.protocol === "https:" || url.protocol === "http:") return url;
  } catch {
    // 无效地址仍可显示引文，省略导航入口。
  }
}
