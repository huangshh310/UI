import type { ResponseBend, ResponseMeta } from "./response-stream.types.js";

export type StreamBlock =
  | { kind: "paragraph"; text: string; key: string }
  | { kind: "code"; lang: string; code: string; key: string }
  | { kind: "bend"; text: string; key: string };

export interface InlineToken {
  kind: "text" | "code";
  value: string;
}

function isAsciiWordChar(code: number) {
  const isDigit = code >= 48 && code <= 57;
  const isUpper = code >= 65 && code <= 90;
  const isLower = code >= 97 && code <= 122;
  return isDigit || isUpper || isLower || code === 95 || code === 45;
}

export function bufferStreamingText(text: string, streaming: boolean): string {
  if (!streaming || !text) return text;
  // 暂存末尾未完成的 ASCII 词，避免半个单词闪烁；CJK 与空白/标点直接输出
  let end = text.length;
  while (end > 0 && isAsciiWordChar(text.charCodeAt(end - 1))) {
    end--;
  }
  if (end === 0) return "";
  if (end === text.length) return text;
  return /\s/.test(text.charAt(end - 1)) ? text.slice(0, end) : text;
}

function parseMarkdownSegment(segment: string, prefix: string): StreamBlock[] {
  const blocks: StreamBlock[] = [];
  const lines = segment.split("\n");
  let paragraphLines: string[] = [];
  let inCode = false;
  let codeLang = "";
  let codeLines: string[] = [];
  let seq = 0;

  const flushParagraph = () => {
    const joined = paragraphLines.join("\n").trim();
    paragraphLines = [];
    if (joined) blocks.push({ kind: "paragraph", text: joined, key: `${prefix}-p-${seq++}` });
  };

  const flushCode = () => {
    blocks.push({
      kind: "code",
      lang: codeLang,
      code: codeLines.join("\n"),
      key: `${prefix}-c-${seq++}`,
    });
    codeLang = "";
    codeLines = [];
  };

  for (const line of lines) {
    const trimmed = line.trimStart();
    if (trimmed.startsWith("```")) {
      if (inCode) {
        flushCode();
        inCode = false;
      } else {
        flushParagraph();
        codeLang = trimmed.slice(3).trim().slice(0, 24);
        inCode = true;
      }
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      continue;
    }
    if (!line.trim()) {
      flushParagraph();
      continue;
    }
    paragraphLines.push(line);
  }

  if (inCode) flushCode();
  else flushParagraph();
  return blocks;
}

export function parseStreamBlocks(text: string, bends?: readonly ResponseBend[]): StreamBlock[] {
  if (!text) return [];
  const sorted = (bends ?? []).filter((bend) => bend.at > 0 && bend.at < text.length);
  // oxlint-disable-next-line unicorn/no-array-sort -- tsconfig 目标库早于 es2023，已通过 filter 生成新数组
  sorted.sort((a, b) => a.at - b.at);

  if (!sorted.length) return parseMarkdownSegment(text, "s0");

  const blocks: StreamBlock[] = [];
  let cursor = 0;
  sorted.forEach((bend, index) => {
    if (bend.at > cursor) {
      blocks.push(...parseMarkdownSegment(text.slice(cursor, bend.at), `s${index}`));
    }
    blocks.push({
      kind: "bend",
      text: bend.text?.trim() || "已调整回答方向",
      key: `bend-${bend.at}-${index}`,
    });
    cursor = bend.at;
  });
  if (cursor < text.length) {
    blocks.push(...parseMarkdownSegment(text.slice(cursor), `s${sorted.length}`));
  }
  return blocks;
}

export function parseInlineCode(text: string): InlineToken[] {
  const tokens: InlineToken[] = [];
  let cursor = 0;
  while (cursor < text.length) {
    const open = text.indexOf("`", cursor);
    if (open === -1) {
      tokens.push({ kind: "text", value: text.slice(cursor) });
      break;
    }
    const close = text.indexOf("`", open + 1);
    if (close === -1) {
      tokens.push({ kind: "text", value: text.slice(cursor) });
      break;
    }
    if (open > cursor) tokens.push({ kind: "text", value: text.slice(cursor, open) });
    tokens.push({ kind: "code", value: text.slice(open + 1, close) });
    cursor = close + 1;
  }
  return tokens;
}

function isSentenceBoundary(text: string, index: number) {
  const ch = text[index]!;
  if (ch === "。" || ch === "！" || ch === "？" || ch === "!" || ch === "?") return true;
  if (ch !== ".") return false;
  const next = text[index + 1];
  return next === undefined || next === " " || next === "\n";
}

export function latestCompletedSentence(text: string): string {
  const clean = text.replaceAll("```", " ").trim();
  if (!clean) return "";
  let lastEnd = -1;
  for (let i = 0; i < clean.length; i++) {
    if (isSentenceBoundary(clean, i)) lastEnd = i + 1;
  }
  if (lastEnd <= 0) return "";
  const slice = clean.slice(0, lastEnd).trim();
  let start = 0;
  for (let i = slice.length - 2; i >= 0; i--) {
    if (slice[i] === "\n" || isSentenceBoundary(slice, i)) {
      start = slice[i] === "." ? i + 2 : i + 1;
      break;
    }
  }
  return slice.slice(start).trim();
}

function normalizeTokens(value?: number): number | null {
  return typeof value === "number" && value >= 0 ? value : null;
}

export function formatStreamMeta(meta?: ResponseMeta, showRate = false): string {
  if (!meta) return "";
  const ms = meta.ms && meta.ms > 0 ? meta.ms : 0;
  const tokens = normalizeTokens(meta.tokens);
  const parts: string[] = [];
  if (ms > 0) parts.push(`${(ms / 1000).toFixed(1)}s`);
  if (tokens !== null) parts.push(`${tokens} tokens`);
  if (showRate && ms > 0 && tokens) parts.push(`${((tokens * 1000) / ms).toFixed(1)} tok/s`);
  return parts.join(" · ");
}
