import type { ComponentProps } from "react";
import type {
  AiAnswerBlock,
  AiAnswerInlineNode,
  AiAnswerLabels,
  AiAnswerListItem,
  AiAnswerProps,
  AiAnswerSource,
  AiAnswerTextToken,
  ParsedAiAnswer,
  ResolvedCitation,
} from "./ai-answer.types.js";

const MAX_INPUT_LEN = 24_000;

export const DEFAULT_FEEDBACK_REASONS: readonly string[] = [
  "信息不准确",
  "引用来源有误",
  "篇幅过长",
  "内容已过时",
];

export const DEFAULT_AI_ANSWER_LABELS: AiAnswerLabels = {
  loading: "正在检索来源并生成回答",
  empty: "暂无回答内容",
  error: "回答生成失败",
  retry: "重试",
  sourcesHeading: "参考来源",
  moreLabel: "更多",
  phaseReading: (count) => (count > 0 ? `正在阅读 ${count} 份来源` : "正在检索参考来源"),
  phaseWriting: "正在撰写回答",
  phaseDone: "回答",
  phaseStopped: "回答",
  followUpsHeading: "相关追问",
  stop: "停止",
  copy: "复制回答",
  copied: "已复制",
  regenerate: "重新生成",
  helpful: "回答有帮助",
  notHelpful: "回答需改进",
  thanksFeedback: "感谢反馈",
  stoppedStatus: "已停止",
  defaultDuration: "3.4 秒内生成",
  citationMoreAria: (count) => `其余 ${count} 份参考来源`,
  citationChipAria: (site, indices) => `引用来源：${site}，编号 ${indices.join("、")}`,
  sourceCardAria: (index, site, title) => `来源 ${index}：${site}，${title}`,
  sourcePopoverLabel: "引用来源详情",
  feedbackPrompt: "请选择需要改进的原因",
};

/** 校验外链协议白名单，仅允许 http:/https: 并拒绝凭据注入 */
export function safeAnswerUrl(raw?: string): string | null {
  if (!raw) return null;
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 2048) return null;
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
    if (parsed.username || parsed.password) return null;
    return parsed.href;
  } catch {
    return null;
  }
}

export function extractSafeHost(raw?: string): string | null {
  const safe = safeAnswerUrl(raw);
  if (!safe) return null;
  try {
    const host = new URL(safe).hostname;
    return host.startsWith("www.") ? host.slice(4) : host;
  } catch {
    return null;
  }
}

const isCjk = (ch: string | undefined) => Boolean(ch && ch >= "\u4e00" && ch <= "\u9fff");

function scanWhile(text: string, start: number, pattern: RegExp): number {
  let j = start + 1;
  while (j < text.length && pattern.test(text[j]!)) j += 1;
  return j;
}

function splitWordChunks(text: string): string[] {
  const out: string[] = [];
  let i = 0;
  while (i < text.length) {
    const ch = text[i]!;
    if (isCjk(ch)) {
      const step = isCjk(text[i + 1]) ? 2 : 1;
      out.push(text.slice(i, i + step));
      i += step;
    } else if (/\s/.test(ch)) {
      const end = scanWhile(text, i, /\s/);
      if (out.length > 0) out[out.length - 1] += text.slice(i, end);
      else out.push(text.slice(i, end));
      i = end;
    } else if (/[A-Za-z0-9._%¥$-]/.test(ch)) {
      const end = scanWhile(text, i, /[A-Za-z0-9._%¥$-]/);
      out.push(text.slice(i, end));
      i = end;
    } else {
      out.push(ch);
      i += 1;
    }
  }
  return out;
}

function parseCitationIndices(inner: string): number[] | null {
  const parts = inner.split(",");
  if (parts.length === 0 || parts.length > 12) return null;
  const result: number[] = [];
  for (const part of parts) {
    const trimmed = part.trim();
    if (!/^\d{1,3}$/.test(trimmed)) return null;
    const num = Number(trimmed);
    if (!Number.isInteger(num) || num < 1) return null;
    if (!result.includes(num)) result.push(num);
  }
  return result;
}

function pushTextNode(
  nodes: AiAnswerInlineNode[],
  text: string,
  bold: boolean,
  cursor: { count: number },
): void {
  if (!text) return;
  const chunks = splitWordChunks(text);
  const startWord = cursor.count;
  const tokens: AiAnswerTextToken[] = chunks.map((chunk) => {
    const wordIndex = cursor.count;
    cursor.count += 1;
    return { text: chunk, wordIndex };
  });
  nodes.push({ type: "text", bold, tokens, startWord, endWord: cursor.count });
}

function tryReadBold(line: string, pos: number): { text: string; nextPos: number } | null {
  if (!line.startsWith("**", pos)) return null;
  const end = line.indexOf("**", pos + 2);
  if (end <= pos + 2) return null;
  return { text: line.slice(pos + 2, end), nextPos: end + 2 };
}

function tryReadCite(line: string, pos: number): { indices: number[]; nextPos: number } | null {
  if (line[pos] !== "[") return null;
  const end = line.indexOf("]", pos + 1);
  if (end <= pos + 1 || end - pos > 32) return null;
  const indices = parseCitationIndices(line.slice(pos + 1, end));
  if (!indices) return null;
  return { indices, nextPos: end + 1 };
}

function parseInlineLine(
  line: string,
  cursor: { count: number },
  plainParts: string[],
): { nodes: readonly AiAnswerInlineNode[]; startWord: number; endWord: number } {
  const nodes: AiAnswerInlineNode[] = [];
  const startWord = cursor.count;
  let buf = "";
  let pos = 0;
  const flush = () => {
    if (!buf) return;
    pushTextNode(nodes, buf, false, cursor);
    plainParts.push(buf);
    buf = "";
  };
  while (pos < line.length) {
    const bold = tryReadBold(line, pos);
    if (bold) {
      flush();
      pushTextNode(nodes, bold.text, true, cursor);
      plainParts.push(bold.text);
      pos = bold.nextPos;
      continue;
    }
    const cite = tryReadCite(line, pos);
    if (cite) {
      flush();
      nodes.push({ type: "cite", indices: cite.indices, wordIndex: cursor.count });
      cursor.count += 1;
      pos = cite.nextPos;
      continue;
    }
    buf += line[pos]!;
    pos += 1;
  }
  flush();
  return { nodes, startWord, endWord: cursor.count };
}

function parseSectionLines(
  lines: readonly string[],
  cursor: { count: number },
  blocks: AiAnswerBlock[],
  plainBlocks: string[],
): void {
  let listItems: AiAnswerListItem[] = [];
  let listPlain: string[] = [];
  const flushList = () => {
    if (listItems.length === 0) return;
    blocks.push({
      type: "list",
      items: listItems,
      startWord: listItems[0]!.startWord,
      endWord: listItems[listItems.length - 1]!.endWord,
    });
    plainBlocks.push(listPlain.join("\n"));
    listItems = [];
    listPlain = [];
  };
  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (line.startsWith("- ")) {
      const parts: string[] = [];
      listItems.push(parseInlineLine(line.slice(2).trim(), cursor, parts));
      listPlain.push(`- ${parts.join("").trim()}`);
    } else {
      flushList();
      const parts: string[] = [];
      const parsed = parseInlineLine(line, cursor, parts);
      blocks.push({ type: "paragraph", ...parsed });
      plainBlocks.push(parts.join("").trim());
    }
  }
  flushList();
}

export function parseAiAnswer(rawAnswer: string): ParsedAiAnswer {
  const safeInput =
    rawAnswer.length > MAX_INPUT_LEN ? rawAnswer.slice(0, MAX_INPUT_LEN) : rawAnswer;
  const sections = safeInput.replace(/\r\n/g, "\n").split(/\n\s*\n/);
  const blocks: AiAnswerBlock[] = [];
  const plainBlocks: string[] = [];
  const cursor = { count: 0 };
  for (const section of sections) {
    const lines = section.split("\n").filter((l) => l.trim().length > 0);
    if (lines.length > 0) parseSectionLines(lines, cursor, blocks, plainBlocks);
  }
  return {
    blocks,
    totalWords: cursor.count,
    plainText: plainBlocks.filter(Boolean).join("\n\n"),
  };
}

const OMIT_KEYS = new Set(
  "data,adapter,status,error,onRetry,loadingState,emptyState,errorState,surface,framed,streaming,animate,speed,onFollowUp,onRegenerate,onStop,onFeedback,onCopy,feedbackReasons,labels,className".split(
    ",",
  ),
);

export function resolveCitations(
  indices: readonly number[],
  sources: readonly AiAnswerSource[],
): ResolvedCitation[] {
  const out: ResolvedCitation[] = [];
  for (const idx of indices) {
    const source = sources[idx - 1];
    if (source) out.push({ index: idx, source });
  }
  return out;
}

export function omitAiAnswerProps(
  props: AiAnswerProps<unknown>,
): Omit<ComponentProps<"div">, "children" | "onCopy"> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OMIT_KEYS.has(key)) out[key] = val;
  }
  return out as Omit<ComponentProps<"div">, "children" | "onCopy">;
}
