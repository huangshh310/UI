// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  BookOpen,
  Building2,
  Check,
  ChevronRight,
  Copy,
  FileText,
  Globe,
  Home,
  MessageSquare,
  RotateCw,
  ThumbsDown,
  ThumbsUp,
  TrainFront,
  type LucideIcon,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const AI_ANSWER_CSS = `@media (prefers-reduced-motion: no-preference) {
@keyframes matt-ans-shimmer {
  from { background-position: 140% 0; }
  to { background-position: -40% 0; }
}
@keyframes matt-ans-spark {
  0%, 100% { transform: scale(0.92) rotate(0deg); opacity: 0.72; }
  50% { transform: scale(1.08) rotate(12deg); opacity: 1; }
}
@keyframes matt-ans-word-in {
  from { opacity: 0; filter: blur(3px); }
  to { opacity: 1; filter: blur(0); }
}
@keyframes matt-ans-cursor {
  0%, 100% { opacity: 0.3; transform: scale(0.86); }
  50% { opacity: 1; transform: scale(1); }
}
[data-slot="ans-shimmer"] {
  background-image: linear-gradient(
    105deg,
    var(--ui-muted-foreground) 28%,
    var(--ui-foreground) 50%,
    var(--ui-muted-foreground) 72%
  );
  background-size: 240% 100%;
  background-clip: text;
  -webkit-background-clip: text;
  color: transparent;
  -webkit-text-fill-color: transparent;
  animation: matt-ans-shimmer 2s linear infinite;
}
[data-slot="ans-spark-active"] {
  animation: matt-ans-spark 1.8s ease-in-out infinite;
}
[data-slot="ans-word-anim"] {
  animation: matt-ans-word-in 220ms ease-out both;
}
[data-slot="ans-cursor"] {
  animation: matt-ans-cursor 1.1s ease-in-out infinite;
}
}`;

export const ansRootClass = (className?: string) =>
  cn(
    "relative box-border w-full max-w-[640px] @container/ans font-sans text-foreground antialiased [&_*]:box-border",
    className,
  );

export const ansCardClass = (surface: AiAnswerSurface, framed: boolean) => {
  if (!framed) return "w-full";
  return cn(
    "w-full rounded-[10px] bg-card px-5 pt-5 pb-1 text-card-foreground",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "border-0 shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_-12px_rgba(0,0,0,0.12)]",
  );
};

export const ansStateWrapClass = (surface: AiAnswerSurface, framed: boolean) => {
  if (!framed) return "w-full";
  return cn(
    "w-full rounded-[10px] bg-card",
    surface === "classic"
      ? "border border-border shadow-xs"
      : "shadow-[0_0_0_0.5px_var(--ui-border)]",
  );
};

export const ansSourcesGridClass = (count: number) => {
  if (count > 3) {
    return "m-0 mb-4 grid list-none grid-cols-[repeat(3,minmax(0,1fr))_52px] gap-2 p-0 @max-[480px]/ans:grid-cols-[repeat(2,minmax(0,1fr))_52px]";
  }
  if (count === 3) {
    return "m-0 mb-4 grid list-none grid-cols-3 gap-2 p-0 @max-[480px]/ans:grid-cols-[repeat(2,minmax(0,1fr))_52px]";
  }
  if (count === 2) {
    return "m-0 mb-4 grid list-none grid-cols-2 gap-2 p-0";
  }
  return "m-0 mb-4 grid list-none grid-cols-1 gap-2 p-0";
};

export const ANS_CLS = {
  question: "m-0 mb-3.5 text-[15px] leading-[24px] font-medium tracking-[-0.01em] text-foreground",
  sourceCard:
    "flex h-[77px] w-full flex-col justify-between rounded-[8px] border border-border bg-card p-2.5 text-left text-card-foreground no-underline outline-none transition-all duration-(--ui-duration-fast) hover:border-border-strong hover:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring data-[lit=true]:border-signal data-[lit=true]:bg-info-soft/45 data-[lit=true]:shadow-[0_0_0_1px_var(--ui-signal)] motion-reduce:transition-none",
  sourceIconBox:
    "inline-flex size-[14px] shrink-0 items-center justify-center rounded-[3px] bg-secondary text-muted-foreground",
  sourceSite: "min-w-0 flex-1 truncate text-[11px] leading-[14px] text-muted-foreground",
  sourceIndex: "shrink-0 text-[10px] leading-[14px] text-muted-foreground tabular-nums",
  sourceTitle: "line-clamp-2 text-[12px] leading-[16px] font-semibold text-foreground",
  overflowBtn:
    "flex h-[77px] w-[52px] cursor-pointer appearance-none flex-col items-center justify-center gap-1 rounded-[8px] border border-border bg-card p-1 text-center text-foreground outline-none transition-all duration-(--ui-duration-fast) hover:border-border-strong hover:bg-secondary/60 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring data-[lit=true]:border-signal data-[lit=true]:bg-info-soft/45 data-[lit=true]:shadow-[0_0_0_1px_var(--ui-signal)] motion-reduce:transition-none",
  phaseRow:
    "mb-2.5 flex items-center gap-1.5 text-[12px] leading-[18px] font-medium text-muted-foreground",
  bodyWrap: "space-y-3 text-[14px] leading-[22px] text-foreground",
  paragraph: "m-0",
  list: "m-0 list-disc space-y-1.5 pl-4 marker:text-muted-foreground",
  cursor: "ml-1 inline-block size-[6px] rounded-[1.5px] bg-signal align-middle",
  citeWrap: "relative mx-0.5 inline-block align-baseline",
  citeChip:
    "inline-flex h-[18px] max-w-full cursor-pointer appearance-none items-center gap-1 rounded-[4px] border border-transparent bg-secondary px-1.5 align-baseline text-[11px] leading-[16px] font-medium text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring data-[lit=true]:border-signal/40 data-[lit=true]:bg-info-soft data-[lit=true]:text-info motion-reduce:transition-none",
  citePopover:
    "absolute top-[calc(100%+6px)] left-0 z-(--ui-z-popover) block w-[300px] max-w-[min(300px,82vw)] rounded-[10px] border border-border bg-popover p-2.5 text-left text-popover-foreground shadow-md",
  citePopItem: "block space-y-1 border-t border-border/70 pt-2 first:border-t-0 first:pt-0",
  citePopTitleLink:
    "block text-[12px] leading-[16px] font-semibold text-foreground no-underline hover:underline focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring",
  citePopTitleText: "block text-[12px] leading-[16px] font-semibold text-foreground",
  citePopSnippet: "line-clamp-3 block text-[11px] leading-[16px] text-muted-foreground",
  followUpsSection: "mt-5",
  followUpsHeading:
    "m-0 mb-1.5 text-[11px] leading-4 font-medium tracking-[0.06em] text-muted-foreground uppercase",
  followUpBtn:
    "group flex w-full cursor-pointer appearance-none items-center justify-between gap-3 border-0 border-t border-border bg-transparent py-2.5 text-left text-[13px] leading-[20px] text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  followUpArrow:
    "shrink-0 text-muted-foreground transition-transform duration-(--ui-duration-fast) group-hover:translate-x-[2px] group-hover:text-foreground motion-reduce:transform-none motion-reduce:transition-none",
  footerWrap: "mt-3 border-t border-border",
  footerBar: "flex h-11 items-center justify-between gap-2",
  stopBtn:
    "inline-flex h-[28px] cursor-pointer appearance-none items-center gap-1.5 rounded-[7px] border border-border bg-card px-2.5 text-[12px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
  actionBtn:
    "inline-flex size-[28px] cursor-pointer appearance-none items-center justify-center rounded-[6px] border-0 bg-transparent p-0 text-muted-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring aria-[pressed=true]:bg-secondary aria-[pressed=true]:text-foreground motion-reduce:transition-none",
  statusOutput: "text-[12px] leading-4 text-muted-foreground tabular-nums",
  reasonTray: "flex flex-wrap items-center gap-1.5 pb-3 pt-0.5",
  reasonPill:
    "inline-flex h-[26px] cursor-pointer appearance-none items-center rounded-full border border-border bg-card px-2.5 text-[11px] leading-none font-medium text-foreground outline-none transition-colors duration-(--ui-duration-fast) hover:border-border-strong hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none",
} as const;
export type AiAnswerSurface = "clean" | "classic";

export type AiAnswerPhase = "reading" | "writing" | "done" | "stopped";

export type AiAnswerFeedback = "up" | "down";

export type AiAnswerSourceKind = "doc" | "chat" | "wiki" | "transit" | "stay" | "venue" | "web";

export interface AiAnswerSource {
  id: string;
  title: string;
  site: string;
  url?: string;
  snippet?: string;
  kind?: AiAnswerSourceKind;
  icon?: ReactNode;
}

export interface AiAnswerData {
  question: string;
  answer: string;
  sources?: readonly AiAnswerSource[];
  followUps?: readonly string[];
  durationText?: string;
  phase?: AiAnswerPhase;
}

export interface AiAnswerLabels extends DataStateLabels {
  sourcesHeading: string;
  moreLabel: string;
  phaseReading: (count: number) => string;
  phaseWriting: string;
  phaseDone: string;
  phaseStopped: string;
  followUpsHeading: string;
  stop: string;
  copy: string;
  copied: string;
  regenerate: string;
  helpful: string;
  notHelpful: string;
  thanksFeedback: string;
  stoppedStatus: string;
  defaultDuration: string;
  citationMoreAria: (count: number) => string;
  citationChipAria: (site: string, indices: readonly number[]) => string;
  sourceCardAria: (index: number, site: string, title: string) => string;
  sourcePopoverLabel: string;
  feedbackPrompt: string;
}

export interface AiAnswerBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy">, DataStatusProps {
  surface?: AiAnswerSurface;
  framed?: boolean;
  streaming?: boolean;
  animate?: boolean;
  speed?: number;
  onFollowUp?: (question: string) => void;
  onRegenerate?: () => void;
  onStop?: () => void;
  onFeedback?: (rating: AiAnswerFeedback, reason?: string) => void;
  onCopy?: (text: string) => void;
  feedbackReasons?: readonly string[];
  labels?: Partial<AiAnswerLabels>;
}

export type AiAnswerProps<TSource = AiAnswerData> = AiAnswerBaseProps &
  DataSourceProps<AiAnswerData, TSource>;

export interface AiAnswerTextToken {
  text: string;
  wordIndex: number;
}

export type AiAnswerInlineNode =
  | {
      type: "text";
      bold: boolean;
      tokens: readonly AiAnswerTextToken[];
      startWord: number;
      endWord: number;
    }
  | {
      type: "cite";
      indices: readonly number[];
      wordIndex: number;
    };

export interface AiAnswerListItem {
  nodes: readonly AiAnswerInlineNode[];
  startWord: number;
  endWord: number;
}

export type AiAnswerBlock =
  | {
      type: "paragraph";
      nodes: readonly AiAnswerInlineNode[];
      startWord: number;
      endWord: number;
    }
  | {
      type: "list";
      items: readonly AiAnswerListItem[];
      startWord: number;
      endWord: number;
    };

export interface ParsedAiAnswer {
  blocks: readonly AiAnswerBlock[];
  totalWords: number;
  plainText: string;
}

export interface SourcesRowProps {
  sources: readonly AiAnswerSource[];
  litIndices: ReadonlySet<number>;
  labels: AiAnswerLabels;
  onHighlightChange: (indices: readonly number[]) => void;
}

export interface AnswerBodyProps {
  parsed: ParsedAiAnswer;
  sources: readonly AiAnswerSource[];
  visibleWords: number;
  isStreaming: boolean;
  animateWords: boolean;
  litIndices: ReadonlySet<number>;
  labels: AiAnswerLabels;
  onHighlightChange: (indices: readonly number[]) => void;
}

export interface AnswerFooterProps {
  phase: AiAnswerPhase;
  durationText?: string;
  plainText: string;
  feedbackReasons: readonly string[];
  labels: AiAnswerLabels;
  reducedMotion: boolean;
  onStop: () => void;
  onRegenerate?: () => void;
  onFeedback?: (rating: AiAnswerFeedback, reason?: string) => void;
  onCopy?: (text: string) => void;
}

export interface AnswerFollowUpsProps {
  followUps: readonly string[];
  labels: AiAnswerLabels;
  onFollowUp?: (question: string) => void;
}

export interface ResolvedCitation {
  index: number;
  source: AiAnswerSource;
}

export interface CitationChipProps {
  indices: readonly number[];
  sources: readonly AiAnswerSource[];
  litIndices: ReadonlySet<number>;
  labels: AiAnswerLabels;
  onHighlightChange: (indices: readonly number[]) => void;
}

export interface CitationChipButtonProps {
  chipRef: RefObject<HTMLButtonElement | null>;
  indices: readonly number[];
  chipText: string;
  ariaLabel: string;
  open: boolean;
  isLit: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export interface StreamSnapshot {
  key: string;
  phase: AiAnswerPhase;
  shown: number;
}

export interface StreamOptions {
  data: AiAnswerData;
  totalWords: number;
  streaming: boolean;
  animate: boolean;
  speed: number;
  reducedMotion: boolean;
}

export interface AnswerCardContentProps {
  data: AiAnswerData;
  surface: AiAnswerSurface;
  framed: boolean;
  streaming: boolean;
  animate: boolean;
  speed: number;
  reducedMotion: boolean;
  labels: AiAnswerLabels;
  feedbackReasons: readonly string[];
  onFollowUp?: (question: string) => void;
  onRegenerate?: () => void;
  onStop?: () => void;
  onFeedback?: AiAnswerBaseProps["onFeedback"];
  onCopy?: AiAnswerBaseProps["onCopy"];
}
const MAX_INPUT_LEN = 24_000;

const DEFAULT_FEEDBACK_REASONS: readonly string[] = [
  "信息不准确",
  "引用来源有误",
  "篇幅过长",
  "内容已过时",
];

const DEFAULT_AI_ANSWER_LABELS: AiAnswerLabels = {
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

function resolveCitations(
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

function omitAiAnswerProps(
  props: AiAnswerProps<unknown>,
): Omit<ComponentProps<"div">, "children" | "onCopy"> {
  const out: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OMIT_KEYS.has(key)) out[key] = val;
  }
  return out as Omit<ComponentProps<"div">, "children" | "onCopy">;
}
const SOURCE_KIND_ICONS: Record<AiAnswerSourceKind, LucideIcon> = {
  doc: FileText,
  chat: MessageSquare,
  wiki: BookOpen,
  transit: TrainFront,
  stay: Home,
  venue: Building2,
  web: Globe,
};

function SourceGlyph({ source }: { source: AiAnswerSource }) {
  if (source.icon) {
    return (
      <span className={ANS_CLS.sourceIconBox} aria-hidden="true">
        {source.icon}
      </span>
    );
  }
  const Icon = source.kind ? SOURCE_KIND_ICONS[source.kind] : Globe;
  return (
    <span className={ANS_CLS.sourceIconBox} aria-hidden="true">
      <Icon size={10} strokeWidth={2} />
    </span>
  );
}

interface SourceCardItemProps {
  source: AiAnswerSource;
  index: number;
  lit: boolean;
  hideOnCompact: boolean;
  labels: AiAnswerLabels;
  onHighlightChange: (indices: readonly number[]) => void;
}

function SourceCardBody({ source, index }: { source: AiAnswerSource; index: number }) {
  return (
    <>
      <span className="flex w-full items-center gap-1.5">
        <SourceGlyph source={source} />
        <span className={ANS_CLS.sourceSite}>{source.site}</span>
        <span className={ANS_CLS.sourceIndex}>{index}</span>
      </span>
      <span className={ANS_CLS.sourceTitle}>{source.title}</span>
    </>
  );
}

function SourceCardItem({
  source,
  index,
  lit,
  hideOnCompact,
  labels,
  onHighlightChange,
}: SourceCardItemProps) {
  const safeUrl = safeAnswerUrl(source.url);
  const activate = () => onHighlightChange([index]);
  const clear = () => onHighlightChange([]);
  const ariaLabel = labels.sourceCardAria(index, source.site, source.title);
  return (
    <li className={hideOnCompact ? "min-w-0 @max-[480px]/ans:hidden" : "min-w-0"}>
      {safeUrl ? (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-slot="ans-source-card"
          data-source-index={index}
          data-lit={lit ? "true" : undefined}
          aria-label={ariaLabel}
          onMouseEnter={activate}
          onMouseLeave={clear}
          onFocus={activate}
          onBlur={clear}
          className={ANS_CLS.sourceCard}
        >
          <SourceCardBody source={source} index={index} />
        </a>
      ) : (
        <button
          type="button"
          data-slot="ans-source-card"
          data-source-index={index}
          data-lit={lit ? "true" : undefined}
          aria-label={ariaLabel}
          onMouseEnter={activate}
          onMouseLeave={clear}
          onFocus={activate}
          onBlur={clear}
          className={`${ANS_CLS.sourceCard} cursor-pointer appearance-none`}
        >
          <SourceCardBody source={source} index={index} />
        </button>
      )}
    </li>
  );
}

function buildOverflowIndices(total: number): number[] {
  const start = total > 3 ? 4 : 3;
  const indices: number[] = [];
  for (let i = start; i <= total; i += 1) indices.push(i);
  return indices;
}

interface SourcesOverflowProps {
  desktopMore: number;
  compactMore: number;
  lit: boolean;
  labels: AiAnswerLabels;
  onActivate: () => void;
  onClear: () => void;
}

function SourcesOverflowItem({
  desktopMore,
  compactMore,
  lit,
  labels,
  onActivate,
  onClear,
}: SourcesOverflowProps) {
  if (compactMore <= 0) return null;
  const ariaCount = desktopMore > 0 ? desktopMore : compactMore;
  return (
    <li className={desktopMore > 0 ? "flex" : "hidden @max-[480px]/ans:flex"}>
      <button
        type="button"
        data-slot="ans-sources-more"
        data-lit={lit ? "true" : undefined}
        aria-label={labels.citationMoreAria(ariaCount)}
        onMouseEnter={onActivate}
        onMouseLeave={onClear}
        onFocus={onActivate}
        onBlur={onClear}
        className={ANS_CLS.overflowBtn}
      >
        {desktopMore > 0 ? (
          <span className="text-[13px] leading-4 font-semibold text-foreground tabular-nums @max-[480px]/ans:hidden">
            +{desktopMore}
          </span>
        ) : null}
        <span className="hidden text-[13px] leading-4 font-semibold text-foreground tabular-nums @max-[480px]/ans:inline">
          +{compactMore}
        </span>
        <span className="text-[11px] leading-3.5 text-muted-foreground">{labels.moreLabel}</span>
      </button>
    </li>
  );
}

function AnswerSourcesRow({ sources, litIndices, labels, onHighlightChange }: SourcesRowProps) {
  if (sources.length === 0) return null;
  const visibleSources = sources.slice(0, 3);
  const overflowIndices = buildOverflowIndices(sources.length);
  const overflowLit = overflowIndices.some((idx) => litIndices.has(idx));

  return (
    <ul
      data-slot="ans-sources"
      aria-label={labels.sourcesHeading}
      className={ansSourcesGridClass(sources.length)}
    >
      {visibleSources.map((source, idx) => (
        <SourceCardItem
          key={source.id}
          source={source}
          index={idx + 1}
          lit={litIndices.has(idx + 1)}
          hideOnCompact={idx === 2}
          labels={labels}
          onHighlightChange={onHighlightChange}
        />
      ))}
      <SourcesOverflowItem
        desktopMore={Math.max(0, sources.length - 3)}
        compactMore={Math.max(0, sources.length - 2)}
        lit={overflowLit}
        labels={labels}
        onActivate={() => onHighlightChange(overflowIndices)}
        onClear={() => onHighlightChange([])}
      />
    </ul>
  );
}

interface PhaseIndicatorProps {
  phase: AiAnswerPhase;
  sourceCount: number;
  labels: AiAnswerLabels;
}

function AnswerPhaseRow({ phase, sourceCount, labels }: PhaseIndicatorProps) {
  const isActive = phase === "reading" || phase === "writing";
  const label =
    phase === "reading"
      ? labels.phaseReading(sourceCount)
      : phase === "writing"
        ? labels.phaseWriting
        : phase === "stopped"
          ? labels.phaseStopped
          : labels.phaseDone;

  return (
    <div data-slot="ans-phase" data-phase={phase} className={ANS_CLS.phaseRow}>
      <svg
        width="16"
        height="16"
        viewBox="0 0 16 16"
        fill="none"
        aria-hidden="true"
        data-slot={isActive ? "ans-spark-active" : "ans-spark"}
        className="shrink-0 text-signal"
      >
        <path
          d="M6.5 1.75L7.85 5.4L11.5 6.75L7.85 8.1L6.5 11.75L5.15 8.1L1.5 6.75L5.15 5.4L6.5 1.75Z"
          fill="currentColor"
        />
        <path
          d="M12.2 9.3L12.95 11.25L14.9 12L12.95 12.75L12.2 14.7L11.45 12.75L9.5 12L11.45 11.25L12.2 9.3Z"
          fill="currentColor"
          opacity="0.72"
        />
      </svg>
      <span data-slot={isActive ? "ans-shimmer" : "ans-phase-label"}>{label}</span>
    </div>
  );
}
function PopoverSourceRow({ item }: { item: ResolvedCitation }) {
  const safeUrl = safeAnswerUrl(item.source.url);
  const host = extractSafeHost(item.source.url) ?? item.source.site;
  return (
    <span data-slot="ans-popover-item" className={ANS_CLS.citePopItem}>
      <span className="flex items-center gap-1.5">
        <SourceGlyph source={item.source} />
        <span className={ANS_CLS.sourceSite}>{host}</span>
        <span className={ANS_CLS.sourceIndex}>{item.index}</span>
      </span>
      {safeUrl ? (
        <a
          href={safeUrl}
          target="_blank"
          rel="noopener noreferrer"
          className={ANS_CLS.citePopTitleLink}
        >
          {item.source.title}
        </a>
      ) : (
        <span className={ANS_CLS.citePopTitleText}>{item.source.title}</span>
      )}
      {item.source.snippet ? (
        <span className={ANS_CLS.citePopSnippet}>{item.source.snippet}</span>
      ) : null}
    </span>
  );
}

function useCitationOpen(
  indices: readonly number[],
  onHighlightChange: (indices: readonly number[]) => void,
) {
  const [open, setOpen] = useState(false);
  const openPopover = useCallback(() => {
    setOpen(true);
    onHighlightChange(indices);
  }, [indices, onHighlightChange]);
  const closePopover = useCallback(() => {
    setOpen(false);
    onHighlightChange([]);
  }, [onHighlightChange]);

  useEffect(() => {
    if (!open) return;
    const onDocKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") closePopover();
    };
    document.addEventListener("keydown", onDocKey);
    return () => document.removeEventListener("keydown", onDocKey);
  }, [open, closePopover]);

  return { open, openPopover, closePopover };
}

function CitationChipButton({
  chipRef,
  indices,
  chipText,
  ariaLabel,
  open,
  isLit,
  onOpen,
  onClose,
}: CitationChipButtonProps) {
  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    if (e.key !== "Escape" || !open) return;
    e.preventDefault();
    e.stopPropagation();
    onClose();
  };
  return (
    <button
      ref={chipRef}
      type="button"
      data-slot="ans-cite-chip"
      data-cite-indices={indices.join(",")}
      data-lit={isLit ? "true" : undefined}
      aria-expanded={open}
      aria-label={ariaLabel}
      onFocus={onOpen}
      onClick={() => (open ? onClose() : onOpen())}
      onKeyDown={onKeyDown}
      className={ANS_CLS.citeChip}
    >
      <span>{chipText}</span>
    </button>
  );
}

function CitationPopover({ items, label }: { items: readonly ResolvedCitation[]; label: string }) {
  return (
    <span data-slot="ans-cite-popover" aria-label={label} className={ANS_CLS.citePopover}>
      {items.map((item) => (
        <PopoverSourceRow key={item.source.id} item={item} />
      ))}
    </span>
  );
}

function CitationChip(p: CitationChipProps) {
  const wrapRef = useRef<HTMLSpanElement | null>(null);
  const chipRef = useRef<HTMLButtonElement | null>(null);
  const items = resolveCitations(p.indices, p.sources);
  const { open, openPopover, closePopover } = useCitationOpen(p.indices, p.onHighlightChange);

  if (items.length === 0) {
    return (
      <span className="mx-0.5 text-[11px] text-muted-foreground tabular-nums">
        [{p.indices.join(",")}]
      </span>
    );
  }
  const first = items[0]!;
  const chipText =
    items.length > 1 ? `${first.source.site} +${items.length - 1}` : first.source.site;
  const isLit = open || p.indices.some((idx) => p.litIndices.has(idx));
  const onBlur = (e: FocusEvent<HTMLSpanElement>) => {
    if (!e.relatedTarget || !wrapRef.current?.contains(e.relatedTarget as Node)) closePopover();
  };

  return (
    <span
      ref={wrapRef}
      data-slot="ans-cite-wrap"
      className={ANS_CLS.citeWrap}
      onMouseEnter={openPopover}
      onMouseLeave={closePopover}
      onBlur={onBlur}
    >
      <CitationChipButton
        chipRef={chipRef}
        indices={p.indices}
        chipText={chipText}
        ariaLabel={p.labels.citationChipAria(first.source.site, p.indices)}
        open={open}
        isLit={isLit}
        onOpen={openPopover}
        onClose={closePopover}
      />
      {open ? <CitationPopover items={items} label={p.labels.sourcePopoverLabel} /> : null}
    </span>
  );
}

type InlineRunProps = Omit<AnswerBodyProps, "parsed" | "isStreaming"> & {
  nodes: readonly AiAnswerInlineNode[];
  showCursor: boolean;
};

function InlineRun(p: InlineRunProps) {
  return (
    <>
      {p.nodes.map((node, idx) => {
        if (node.type === "cite") {
          return node.wordIndex < p.visibleWords ? (
            <CitationChip
              key={`c-${idx}-${node.indices.join("-")}`}
              indices={node.indices}
              sources={p.sources}
              litIndices={p.litIndices}
              labels={p.labels}
              onHighlightChange={p.onHighlightChange}
            />
          ) : null;
        }
        if (node.startWord >= p.visibleWords) return null;
        const content = node.tokens
          .filter((tok) => tok.wordIndex < p.visibleWords)
          .map((tok) => (
            <span key={tok.wordIndex} data-slot={p.animateWords ? "ans-word-anim" : undefined}>
              {tok.text}
            </span>
          ));
        return node.bold ? (
          <strong key={`b-${idx}`} className="font-semibold text-foreground">
            {content}
          </strong>
        ) : (
          <span key={`t-${idx}`}>{content}</span>
        );
      })}
      {p.showCursor ? (
        <span data-slot="ans-cursor" aria-hidden="true" className={ANS_CLS.cursor} />
      ) : null}
    </>
  );
}

function AnswerBlockView({
  block,
  isLastBlock,
  ...rest
}: Omit<AnswerBodyProps, "parsed"> & { block: AiAnswerBlock; isLastBlock: boolean }) {
  if (block.startWord >= rest.visibleWords) return null;
  if (block.type === "paragraph") {
    return (
      <p className={ANS_CLS.paragraph}>
        <InlineRun nodes={block.nodes} {...rest} showCursor={rest.isStreaming && isLastBlock} />
      </p>
    );
  }
  const visibleItems = block.items.filter((item) => item.startWord < rest.visibleWords);
  return (
    <ul className={ANS_CLS.list}>
      {visibleItems.map((item, iIdx) => (
        <li key={`li-${iIdx}`}>
          <InlineRun
            nodes={item.nodes}
            {...rest}
            showCursor={rest.isStreaming && isLastBlock && iIdx === visibleItems.length - 1}
          />
        </li>
      ))}
    </ul>
  );
}

function AnswerBody({ parsed, ...rest }: AnswerBodyProps) {
  let lastBlockIdx = -1;
  for (let i = 0; i < parsed.blocks.length; i += 1) {
    if (parsed.blocks[i]!.startWord < rest.visibleWords) lastBlockIdx = i;
  }
  if (lastBlockIdx < 0) {
    return rest.isStreaming ? (
      <div data-slot="ans-body" className={ANS_CLS.bodyWrap}>
        <p className={ANS_CLS.paragraph}>
          <span data-slot="ans-cursor" aria-hidden="true" className={ANS_CLS.cursor} />
        </p>
      </div>
    ) : null;
  }
  return (
    <div data-slot="ans-body" className={ANS_CLS.bodyWrap}>
      {parsed.blocks.map((block, bIdx) => (
        <AnswerBlockView
          key={`${block.type}-${bIdx}`}
          block={block}
          isLastBlock={bIdx === lastBlockIdx}
          {...rest}
        />
      ))}
    </div>
  );
}
function AnswerFollowUps({ followUps, labels, onFollowUp }: AnswerFollowUpsProps) {
  if (followUps.length === 0) return null;
  return (
    <section
      data-slot="ans-followups"
      aria-label={labels.followUpsHeading}
      className={ANS_CLS.followUpsSection}
    >
      <h4 className={ANS_CLS.followUpsHeading}>{labels.followUpsHeading}</h4>
      <div>
        {followUps.map((question) => (
          <button
            key={question}
            type="button"
            data-slot="ans-followup-btn"
            onClick={() => onFollowUp?.(question)}
            className={ANS_CLS.followUpBtn}
          >
            <span className="min-w-0 flex-1">{question}</span>
            <ChevronRight
              size={14}
              strokeWidth={1.8}
              aria-hidden="true"
              className={ANS_CLS.followUpArrow}
            />
          </button>
        ))}
      </div>
    </section>
  );
}

interface FeedbackDrawerProps {
  open: boolean;
  reasons: readonly string[];
  reducedMotion: boolean;
  promptLabel: string;
  onSelectReason: (reason: string) => void;
}

function FeedbackReasonDrawer({
  open,
  reasons,
  reducedMotion,
  promptLabel,
  onSelectReason,
}: FeedbackDrawerProps) {
  return (
    <AnimatePresence initial={false}>
      {open ? (
        <motion.div
          key="reason-tray"
          data-slot="ans-feedback-drawer"
          initial={reducedMotion ? false : { opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={reducedMotion ? undefined : { opacity: 0, height: 0 }}
          transition={reducedMotion ? { duration: 0 } : { duration: 0.18, ease: "easeOut" }}
          className="overflow-hidden"
        >
          <div aria-label={promptLabel} className={ANS_CLS.reasonTray}>
            {reasons.map((reason) => (
              <button
                key={reason}
                type="button"
                data-slot="ans-feedback-reason"
                onClick={() => onSelectReason(reason)}
                className={ANS_CLS.reasonPill}
              >
                {reason}
              </button>
            ))}
          </div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}

interface FooterActionButtonsProps {
  copied: boolean;
  feedback: AiAnswerFeedback | null;
  labels: AiAnswerLabels;
  onCopy: () => void;
  onRegenerate?: () => void;
  onThumbUp: () => void;
  onThumbDown: () => void;
}

function FooterActionButtons(p: FooterActionButtonsProps) {
  return (
    <div className="flex items-center gap-0.5">
      <button
        type="button"
        data-slot="ans-copy-btn"
        aria-label={p.labels.copy}
        onClick={p.onCopy}
        className={ANS_CLS.actionBtn}
      >
        {p.copied ? (
          <Check size={14} strokeWidth={2.2} aria-hidden="true" className="text-success" />
        ) : (
          <Copy size={14} strokeWidth={1.8} aria-hidden="true" />
        )}
      </button>
      <button
        type="button"
        data-slot="ans-regen-btn"
        aria-label={p.labels.regenerate}
        onClick={p.onRegenerate}
        className={ANS_CLS.actionBtn}
      >
        <RotateCw size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        data-slot="ans-up-btn"
        aria-label={p.labels.helpful}
        aria-pressed={p.feedback === "up"}
        onClick={p.onThumbUp}
        className={ANS_CLS.actionBtn}
      >
        <ThumbsUp size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
      <button
        type="button"
        data-slot="ans-down-btn"
        aria-label={p.labels.notHelpful}
        aria-pressed={p.feedback === "down"}
        onClick={p.onThumbDown}
        className={ANS_CLS.actionBtn}
      >
        <ThumbsDown size={14} strokeWidth={1.8} aria-hidden="true" />
      </button>
    </div>
  );
}

function useCopyStatus(plainText: string, onCopy?: (text: string) => void) {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);
  const handleCopy = () => {
    navigator.clipboard?.writeText(plainText).catch(() => {});
    onCopy?.(plainText);
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopied(false), 1800);
  };
  return { copied, handleCopy };
}

function useFeedbackState(onFeedback?: (rating: AiAnswerFeedback, reason?: string) => void) {
  const [rating, setRating] = useState<AiAnswerFeedback | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const onThumbUp = () => {
    const next = rating === "up" ? null : "up";
    setRating(next);
    setDrawerOpen(false);
    setSubmitted(next === "up");
    if (next === "up") onFeedback?.("up");
  };

  const onThumbDown = () => {
    const closing = rating === "down" && drawerOpen;
    setRating(closing ? null : "down");
    setDrawerOpen(!closing);
    if (closing) setSubmitted(false);
  };

  const onSelectReason = (reason: string) => {
    setRating("down");
    setDrawerOpen(false);
    setSubmitted(true);
    onFeedback?.("down", reason);
  };

  return { rating, drawerOpen, submitted, onThumbUp, onThumbDown, onSelectReason };
}

function StopStreamButton({ label, onStop }: { label: string; onStop: () => void }) {
  return (
    <button type="button" data-slot="ans-stop-btn" onClick={onStop} className={ANS_CLS.stopBtn}>
      <span className="inline-block size-[8px] rounded-[1.5px] bg-current" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function resolveStatusText(
  copied: boolean,
  submitted: boolean,
  phase: AnswerFooterProps["phase"],
  durationText: string | undefined,
  labels: AiAnswerLabels,
): string {
  if (copied) return labels.copied;
  if (submitted) return labels.thanksFeedback;
  if (phase === "stopped") return labels.stoppedStatus;
  return durationText ?? labels.defaultDuration;
}

function AnswerFooter(p: AnswerFooterProps) {
  const { copied, handleCopy } = useCopyStatus(p.plainText, p.onCopy);
  const fb = useFeedbackState(p.onFeedback);
  const isStreaming = p.phase === "reading" || p.phase === "writing";
  const statusText = resolveStatusText(copied, fb.submitted, p.phase, p.durationText, p.labels);

  return (
    <footer data-slot="ans-footer" className={ANS_CLS.footerWrap}>
      <div className={ANS_CLS.footerBar}>
        {isStreaming ? (
          <StopStreamButton label={p.labels.stop} onStop={p.onStop} />
        ) : (
          <FooterActionButtons
            copied={copied}
            feedback={fb.rating}
            labels={p.labels}
            onCopy={handleCopy}
            onRegenerate={p.onRegenerate}
            onThumbUp={fb.onThumbUp}
            onThumbDown={fb.onThumbDown}
          />
        )}
        <output data-slot="ans-status" aria-live="polite" className={ANS_CLS.statusOutput}>
          {isStreaming ? "" : statusText}
        </output>
      </div>
      {!isStreaming ? (
        <FeedbackReasonDrawer
          open={fb.drawerOpen}
          reasons={p.feedbackReasons}
          reducedMotion={p.reducedMotion}
          promptLabel={p.labels.feedbackPrompt}
          onSelectReason={fb.onSelectReason}
        />
      ) : null}
    </footer>
  );
}
const DEFAULT_SPEED = 38;
const READING_DELAY_MS = 450;

function resolveStartPhase(opts: StreamOptions): AiAnswerPhase {
  const hasSources = (opts.data.sources?.length ?? 0) > 0;
  if (opts.data.phase === "writing" || !opts.animate || !hasSources) return "writing";
  return "reading";
}

function buildInitialStream(key: string, opts: StreamOptions): StreamSnapshot {
  const { data, totalWords, streaming, animate, reducedMotion } = opts;
  if (data.phase === "reading") return { key, phase: "reading", shown: 0 };
  if (data.phase === "stopped") return { key, phase: "stopped", shown: totalWords };
  if (data.phase === "done" || (!streaming && !animate)) {
    return { key, phase: "done", shown: totalWords };
  }
  if (reducedMotion) return { key, phase: streaming ? "writing" : "done", shown: totalWords };
  return { key, phase: resolveStartPhase(opts), shown: 0 };
}

function stepStreamSnapshot(
  prev: StreamSnapshot,
  runKey: string,
  totalWords: number,
  keepStreaming: boolean,
): StreamSnapshot {
  const base = prev.key === runKey ? prev : { key: runKey, phase: "writing" as const, shown: 0 };
  if (base.phase !== "writing") return base;
  const nextShown = Math.min(totalWords, base.shown + 1);
  const nextPhase = nextShown >= totalWords && !keepStreaming ? "done" : "writing";
  return { key: runKey, phase: nextPhase, shown: nextShown };
}

function resolveStreamState(
  state: StreamSnapshot,
  contentPrefix: string,
  runKey: string,
  dataPhase: AiAnswerPhase | undefined,
  initial: StreamSnapshot,
): StreamSnapshot {
  if (state.key === runKey) return state;
  const keepStopped =
    state.phase === "stopped" &&
    state.key.startsWith(contentPrefix) &&
    dataPhase !== "reading" &&
    dataPhase !== "writing";
  return keepStopped ? state : initial;
}

function useAnswerStream(opts: StreamOptions) {
  const { data, totalWords, streaming, animate, speed, reducedMotion } = opts;
  const contentPrefix = `${data.question}\u0000${data.answer}\u0000`;
  const runKey = `${contentPrefix}${data.phase ?? "auto"}\u0000${streaming ? 1 : 0}${animate ? 1 : 0}`;
  const initial = buildInitialStream(runKey, opts);
  const [state, setState] = useState<StreamSnapshot>(initial);
  const current = resolveStreamState(state, contentPrefix, runKey, data.phase, initial);
  const keepStreaming = streaming || data.phase === "writing";

  useEffect(() => {
    if (current.phase !== "reading" || data.phase === "reading") return;
    const timer = window.setTimeout(
      () => setState({ key: runKey, phase: "writing", shown: 0 }),
      READING_DELAY_MS,
    );
    return () => window.clearTimeout(timer);
  }, [data.phase, current.phase, runKey]);

  useEffect(() => {
    if (current.phase !== "writing" || reducedMotion || current.shown >= totalWords) return;
    const ms = Math.max(16, Math.round(1000 / Math.max(1, speed)));
    const timer = window.setInterval(() => {
      setState((prev) => stepStreamSnapshot(prev, runKey, totalWords, keepStreaming));
    }, ms);
    return () => window.clearInterval(timer);
  }, [current.phase, current.shown, totalWords, speed, keepStreaming, reducedMotion, runKey]);

  const stop = useCallback(() => {
    setState({ key: runKey, phase: "stopped", shown: current.shown });
  }, [runKey, current.shown]);

  return { phase: current.phase, visibleWords: current.shown, stop };
}

function buildCardContentProps<TSource>(
  props: AiAnswerProps<TSource>,
  data: AiAnswerData,
  surface: AiAnswerSurface,
  framed: boolean,
  reducedMotion: boolean,
  labels: AiAnswerLabels,
): AnswerCardContentProps {
  return {
    data,
    surface,
    framed,
    streaming: Boolean(props.streaming),
    animate: Boolean(props.animate),
    speed: props.speed ?? DEFAULT_SPEED,
    reducedMotion,
    labels,
    feedbackReasons: props.feedbackReasons ?? DEFAULT_FEEDBACK_REASONS,
    onFollowUp: props.onFollowUp,
    onRegenerate: props.onRegenerate,
    onStop: props.onStop,
    onFeedback: props.onFeedback,
    onCopy: props.onCopy,
  };
}

interface AnswerCardSectionsProps extends AnswerCardContentProps {
  parsed: ReturnType<typeof parseAiAnswer>;
  stream: ReturnType<typeof useAnswerStream>;
  litIndices: ReadonlySet<number>;
  onLitChange: (indices: readonly number[]) => void;
  onStop: () => void;
}

function AnswerCardSections(p: AnswerCardSectionsProps) {
  const sources = p.data.sources ?? [];
  const followUps = p.data.followUps ?? [];
  const isStreaming = p.stream.phase === "reading" || p.stream.phase === "writing";
  return (
    <>
      <AnswerSourcesRow
        sources={sources}
        litIndices={p.litIndices}
        labels={p.labels}
        onHighlightChange={p.onLitChange}
      />
      <AnswerPhaseRow phase={p.stream.phase} sourceCount={sources.length} labels={p.labels} />
      {p.stream.phase !== "reading" ? (
        <AnswerBody
          parsed={p.parsed}
          sources={sources}
          visibleWords={p.stream.visibleWords}
          isStreaming={isStreaming}
          animateWords={!p.reducedMotion && (p.animate || p.streaming)}
          litIndices={p.litIndices}
          labels={p.labels}
          onHighlightChange={p.onLitChange}
        />
      ) : null}
      {!isStreaming && followUps.length > 0 ? (
        <AnswerFollowUps followUps={followUps} labels={p.labels} onFollowUp={p.onFollowUp} />
      ) : null}
      <AnswerFooter
        key={`${p.data.question}::${p.data.answer}`}
        phase={p.stream.phase}
        durationText={p.data.durationText}
        plainText={p.parsed.plainText}
        feedbackReasons={p.feedbackReasons}
        labels={p.labels}
        reducedMotion={p.reducedMotion}
        onStop={p.onStop}
        onRegenerate={p.onRegenerate}
        onFeedback={p.onFeedback}
        onCopy={p.onCopy}
      />
    </>
  );
}

function AnswerCardContent(p: AnswerCardContentProps) {
  const parsed = useMemo(() => parseAiAnswer(p.data.answer), [p.data.answer]);
  const stream = useAnswerStream({
    data: p.data,
    totalWords: parsed.totalWords,
    streaming: p.streaming,
    animate: p.animate,
    speed: p.speed,
    reducedMotion: p.reducedMotion,
  });
  const [litList, setLitList] = useState<readonly number[]>([]);
  const litIndices = useMemo(() => new Set<number>(litList), [litList]);
  const handleStop = useCallback(() => {
    stream.stop();
    p.onStop?.();
  }, [stream, p]);

  return (
    <article
      data-slot="ans-card"
      data-phase={stream.phase}
      aria-label={p.data.question}
      className={ansCardClass(p.surface, p.framed)}
    >
      <h3 data-slot="ans-question" className={ANS_CLS.question}>
        {p.data.question}
      </h3>
      <AnswerCardSections
        {...p}
        parsed={parsed}
        stream={stream}
        litIndices={litIndices}
        onLitChange={setLitList}
        onStop={handleStop}
      />
    </article>
  );
}

export function AiAnswer<TSource = AiAnswerData>(props: AiAnswerProps<TSource>) {
  const surface = props.surface ?? "clean";
  const framed = props.framed ?? true;
  const reducedMotion = Boolean(useReducedMotion());
  const resolved = useAdaptedData<AiAnswerData, TSource>(props);
  const status = resolveDataStatus(props.status, resolved === undefined);
  const labels = useMemo<AiAnswerLabels>(
    () => ({ ...DEFAULT_AI_ANSWER_LABELS, ...props.labels }),
    [props.labels],
  );
  const cardProps = resolved
    ? buildCardContentProps(props, resolved, surface, framed, reducedMotion, labels)
    : null;

  return (
    <div
      data-slot="ai-answer"
      data-surface={surface}
      data-framed={framed ? "true" : "false"}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={ansRootClass(props.className)}
      {...omitAiAnswerProps(props as AiAnswerProps<unknown>)}
    >
      <style>{AI_ANSWER_CSS}</style>
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
        className={ansStateWrapClass(surface, framed)}
      >
        {cardProps ? <AnswerCardContent {...cardProps} /> : null}
      </DataState>
    </div>
  );
}
