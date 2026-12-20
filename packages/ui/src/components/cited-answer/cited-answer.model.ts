import { DEFAULT_DATA_STATE_LABELS } from "../data-state/index.js";
import type { CitedAnswerLabels, CitedSegment, CitedSource } from "./cited-answer.types.js";

export interface Sentence {
  index: number;
  before: string;
  text: string;
  after: string;
  citations: number[];
}

export const DEFAULT_CITED_ANSWER_LABELS: CitedAnswerLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  sourcesCount: (count) => `${count} 个来源`,
  pagesRead: (count) => `已阅读 ${count} 页`,
  markerAriaLabel: (index, source) => `来源 ${index}：${source.site} · ${source.title}`,
  previewRegion: (source) => `来源预览：${source.title}`,
  closePreview: "关闭来源",
  openSource: "打开来源",
  copyQuote: "复制引文",
  copied: "已复制",
  copySuccess: "已复制引文",
  copyFailure: "复制失败，请手动复制引文",
  citedByCount: (count) => `被 ${count} 句引用`,
  quoteFrom: (site) => `引文来自 ${site}`,
  citationSummary: (total, cited) => `${total} 句中有 ${cited} 句标注了来源`,
  action: "继续追问",
};

export function defaultFormatDate(value: Date | string | number): string {
  if (typeof value === "string") return value;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return String(value);
  return new Intl.DateTimeFormat().format(date);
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
