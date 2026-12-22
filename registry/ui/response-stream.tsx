// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  Check,
  Clock,
  Copy,
  CornerDownRight,
  Play,
  RotateCcw,
  Square,
  ThumbsDown,
  ThumbsUp,
  X,
} from "lucide-react";
import { motion } from "motion/react";
import {
  type ComponentProps,
  type FormEvent,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";

export const streamRoot =
  "@container/stream group/stream mx-auto box-border w-full max-w-[32.5rem] min-w-0 font-sans text-sm leading-6 text-card-foreground [&_*]:box-border";

export const streamIndent = "ps-0 @min-[22.5rem]/stream:ps-6";

export const streamChip =
  "flex min-h-9 w-full min-w-0 items-center gap-2 rounded-lg bg-card px-2.5 py-1.5 text-xs leading-4 shadow-xs ring-1 ring-border group-data-[surface=classic]/stream:rounded-full group-data-[surface=classic]/stream:px-3 dark:bg-muted/60";

export const streamTagBase =
  "inline-flex shrink-0 items-center rounded-sm px-1.5 py-0.5 text-xs leading-4 font-medium group-data-[surface=classic]/stream:rounded-full group-data-[surface=classic]/stream:px-2";

export const streamTagSteerWrap =
  "inline-flex shrink-0 rounded-sm bg-card group-data-[surface=classic]/stream:rounded-full";

export const streamTagSteer = "bg-trail/10 text-trail-strong dark:bg-trail/15";

export const streamTagQueued = "bg-muted text-foreground dark:bg-foreground/10";

export const streamActionBtn =
  "m-0 inline-flex h-7 shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-md border-0 bg-card px-2.5 font-sans text-xs leading-4 font-medium text-card-foreground shadow-xs ring-1 ring-border transition-colors duration-(--ui-duration-fast) hover:bg-muted focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-accent disabled:cursor-default disabled:opacity-50 group-data-[surface=classic]/stream:rounded-full group-data-[surface=classic]/stream:px-3 motion-reduce:transition-none";

export const streamIconBtn =
  "m-0 inline-flex size-7 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring active:bg-accent group-data-[surface=classic]/stream:rounded-full motion-reduce:transition-none";

export const streamKeycap =
  "inline-flex items-center rounded-sm bg-muted px-1 py-px font-mono text-xs leading-4 text-muted-foreground group-data-[surface=classic]/stream:rounded-full group-data-[surface=classic]/stream:px-1.5";

export const streamChipRemove =
  "m-0 inline-flex size-5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-sm border-0 bg-transparent p-0 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-muted hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/stream:rounded-full motion-reduce:transition-none";

export const streamCodeFrame =
  "my-2.5 overflow-hidden rounded-lg bg-muted/65 ring-1 ring-border group-data-[surface=classic]/stream:rounded-xl dark:bg-background/70";

export const streamCodePre =
  "m-0 overflow-x-auto px-3 py-2.5 font-mono text-xs leading-5 text-card-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-[-2px] focus-visible:outline-ring [scrollbar-width:thin]";

export const streamDividerLine = "h-px min-w-0 flex-1 bg-border";

export const streamDashedLine =
  "h-0 min-w-0 flex-1 border-0 border-t border-dashed border-input/40";
export type ResponseStreamStatus = "streaming" | "stopped" | "failed" | "done";

export type ResponseStreamSurface = "clean" | "classic";

export type ResponseSteerKind = "steer" | "queued";

export type ResponseFeedback = "up" | "down" | null;

export type ResponseStreamFormatUnit = "seconds" | "tokens" | "rate";

export interface ResponseSteer {
  id: string;
  text: string;
  kind: ResponseSteerKind;
}

export interface ResponseBend {
  at: number;
  text?: string;
}

export interface ResponseAgent {
  id: string;
  name: string;
  color?: string;
}

export interface ResponseMeta {
  tokens?: number;
  ms?: number;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ResponseStreamData {
  text: string;
  streamStatus?: ResponseStreamStatus;
  error?: string;
  steer?: readonly ResponseSteer[];
  bends?: readonly ResponseBend[];
  agent?: ResponseAgent;
  meta?: ResponseMeta;
}

export interface ResponseStreamLabels extends DataStateLabels {
  generating: string;
  articleAriaLabel: (agentName: string) => string;
  announcedStopped: string;
  announcedFailed: (error?: string) => string;
  announcedDone: string;
  steerListAriaLabel: string;
  steerBadge: string;
  nextQueuedBadge: string;
  queuedBadge: string;
  removeSteer: (text: string) => string;
  collapseSteers: string;
  moreSteers: (count: number) => string;
  bendDefault: string;
  bendPrefix: (text: string) => string;
  bendAriaLabel: (text: string) => string;
  copyCode: string;
  codeCopied: string;
  steerInputPlaceholder: string;
  steerInputAriaLabel: string;
  sendSteer: string;
  addToQueue: string;
  closeSteerInput: string;
  stop: string;
  addInstruction: string;
  stopped: string;
  continue: string;
  dismiss: string;
  helpful: string;
  unhelpful: string;
  copyResponse: string;
  responseCopied: string;
  regenerate: string;
  tokensUnit: string;
  rateUnit: string;
}

export interface ResponseStreamBaseProps
  extends Omit<ComponentProps<"article">, "children" | "onCopy">, DataStatusProps {
  /** 覆盖回答生成生命周期状态（优先于 data.streamStatus） */
  streamStatus?: ResponseStreamStatus;
  /** 覆盖回答者信息（优先于 data.agent；在加载/空/错误态也保持标题可见） */
  agent?: ResponseAgent;
  /** 是否在完成态/流式态显示 tok/s 速率 */
  showRate?: boolean;
  surface?: ResponseStreamSurface;
  /** 焦点不在输入框内时是否允许按 Esc 停止生成 */
  escToStop?: boolean;
  /** 受控反馈值 */
  feedback?: ResponseFeedback;
  /** 非受控初始反馈值 */
  defaultFeedback?: ResponseFeedback;
  /** 反馈变化回调 */
  onFeedbackChange?: (value: ResponseFeedback) => void;
  /** 反馈回调（与 onFeedbackChange 等价，提供任一时渲染反馈按钮） */
  onFeedback?: (value: ResponseFeedback) => void;
  /** 覆盖耗时、token 数与速率的数值格式 */
  formatValue?: (value: number, unit: ResponseStreamFormatUnit) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<ResponseStreamLabels>;
  onStop?: () => void;
  onContinue?: () => void;
  onDismiss?: () => void;
  onRemoveSteer?: (id: string) => void;
  onSteer?: (text: string, kind: ResponseSteerKind) => void;
  onCopy?: (text: string) => void;
  onRegenerate?: () => void;
}

export type ResponseStreamProps<TSource = ResponseStreamData> = ResponseStreamBaseProps &
  DataSourceProps<ResponseStreamData, TSource>;
interface StreamFooterProps {
  streamStatus: ResponseStreamStatus;
  text: string;
  meta?: ResponseMeta;
  showRate: boolean;
  escToStop: boolean;
  feedback: ResponseFeedback;
  labels: ResponseStreamLabels;
  formatValue: (value: number, unit: ResponseStreamFormatUnit) => string;
  onStop?: () => void;
  onContinue?: () => void;
  onRetry?: () => void;
  onDismissStart?: () => void;
  onSteer?: (text: string, kind: ResponseSteerKind) => void;
  onCopy?: (text: string) => void;
  onRegenerate?: () => void;
  onFeedbackSelect?: (value: ResponseFeedback) => void;
}

function StreamingFooter({
  meta,
  showRate,
  escToStop,
  labels,
  formatValue,
  onStop,
  onSteer,
}: Pick<
  StreamFooterProps,
  "meta" | "showRate" | "escToStop" | "labels" | "formatValue" | "onStop" | "onSteer"
>) {
  const [composerOpen, setComposerOpen] = useState(false);
  const liveMeta = showRate ? formatStreamMeta(meta, true, labels, formatValue) : "";
  return (
    <footer data-slot="response-stream-footer" className="mt-2.5">
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        {onStop && (
          <button type="button" onClick={onStop} className={streamActionBtn}>
            <Square size={10} aria-hidden="true" />
            <span>{labels.stop}</span>
            {escToStop && <kbd className={streamKeycap}>Esc</kbd>}
          </button>
        )}
        {onSteer && (
          <button
            type="button"
            onClick={() => setComposerOpen((prev) => !prev)}
            className={streamActionBtn}
          >
            <CornerDownRight size={12} aria-hidden="true" />
            <span>{labels.addInstruction}</span>
          </button>
        )}
        {liveMeta && (
          <span className="ms-1 text-xs leading-4 text-muted-foreground tabular-nums">
            {liveMeta}
          </span>
        )}
      </div>
      {onSteer && composerOpen && (
        <QuickSteerBar labels={labels} onSubmit={onSteer} onClose={() => setComposerOpen(false)} />
      )}
    </footer>
  );
}

function StoppedFooter({
  labels,
  onContinue,
  onDismissStart,
}: Pick<StreamFooterProps, "labels" | "onContinue" | "onDismissStart">) {
  return (
    <footer data-slot="response-stream-footer" className="mt-2.5 flex flex-col gap-2">
      <div className="flex items-center gap-2 text-xs leading-4 text-muted-foreground">
        <span>{labels.stopped}</span>
        <span aria-hidden="true" className={streamDividerLine} />
      </div>
      <div className="flex min-h-7 flex-wrap items-center gap-1.5">
        {onContinue && (
          <button type="button" onClick={onContinue} className={streamActionBtn}>
            <Play size={11} aria-hidden="true" />
            <span>{labels.continue}</span>
          </button>
        )}
        {onDismissStart && (
          <button type="button" onClick={onDismissStart} className={streamActionBtn}>
            <X size={12} aria-hidden="true" />
            <span>{labels.dismiss}</span>
          </button>
        )}
      </div>
    </footer>
  );
}

function FailedFooter({
  labels,
  onRetry,
  onDismissStart,
}: Pick<StreamFooterProps, "labels" | "onRetry" | "onDismissStart">) {
  return (
    <footer
      data-slot="response-stream-footer"
      className="mt-2.5 flex min-h-7 flex-wrap items-center gap-1.5"
    >
      {onRetry && (
        <button type="button" onClick={onRetry} className={streamActionBtn}>
          <RotateCcw size={12} aria-hidden="true" />
          <span>{labels.retry}</span>
        </button>
      )}
      {onDismissStart && (
        <button type="button" onClick={onDismissStart} className={streamActionBtn}>
          <X size={12} aria-hidden="true" />
          <span>{labels.dismiss}</span>
        </button>
      )}
    </footer>
  );
}

function FeedbackButtons({
  feedback,
  labels,
  onFeedbackSelect,
}: {
  feedback: ResponseFeedback;
  labels: ResponseStreamLabels;
  onFeedbackSelect: (value: ResponseFeedback) => void;
}) {
  return (
    <>
      <button
        type="button"
        aria-label={labels.helpful}
        aria-pressed={feedback === "up"}
        onClick={() => onFeedbackSelect(feedback === "up" ? null : "up")}
        className={cn(
          streamIconBtn,
          feedback === "up" && "bg-trail/10 text-trail-strong hover:bg-trail/15",
        )}
      >
        <ThumbsUp size={13} aria-hidden="true" />
      </button>
      <button
        type="button"
        aria-label={labels.unhelpful}
        aria-pressed={feedback === "down"}
        onClick={() => onFeedbackSelect(feedback === "down" ? null : "down")}
        className={cn(
          streamIconBtn,
          feedback === "down" && "bg-destructive/10 text-destructive hover:bg-destructive/15",
        )}
      >
        <ThumbsDown size={13} aria-hidden="true" />
      </button>
    </>
  );
}

function CopyButton({
  text,
  labels,
  onCopy,
}: {
  text: string;
  labels: ResponseStreamLabels;
  onCopy: (text: string) => void;
}) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    void navigator.clipboard?.writeText(text).catch(() => {});
    onCopy(text);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <button
      type="button"
      aria-label={copied ? labels.responseCopied : labels.copyResponse}
      onClick={handleCopy}
      className={cn(streamIconBtn, copied && "text-trail-strong")}
    >
      {copied ? <Check size={14} aria-hidden="true" /> : <Copy size={14} aria-hidden="true" />}
    </button>
  );
}

function DoneFooter(p: StreamFooterProps) {
  const metaLine = formatStreamMeta(p.meta, p.showRate, p.labels, p.formatValue);
  return (
    <footer
      data-slot="response-stream-footer"
      className="mt-2.5 flex min-h-7 flex-wrap items-center gap-1.5"
    >
      {p.onCopy && <CopyButton text={p.text} labels={p.labels} onCopy={p.onCopy} />}
      {p.onRegenerate && (
        <button
          type="button"
          aria-label={p.labels.regenerate}
          onClick={p.onRegenerate}
          className={streamIconBtn}
        >
          <RotateCcw size={14} aria-hidden="true" />
        </button>
      )}
      {p.onFeedbackSelect && (
        <FeedbackButtons
          feedback={p.feedback}
          labels={p.labels}
          onFeedbackSelect={p.onFeedbackSelect}
        />
      )}
      {metaLine && (
        <span className="ms-1 text-xs leading-4 text-muted-foreground tabular-nums">
          {metaLine}
        </span>
      )}
    </footer>
  );
}

function StreamFooter(props: StreamFooterProps) {
  if (props.streamStatus === "streaming") return <StreamingFooter {...props} />;
  if (props.streamStatus === "stopped") return <StoppedFooter {...props} />;
  if (props.streamStatus === "failed") return <FailedFooter {...props} />;
  return <DoneFooter {...props} />;
}
const DEFAULT_RESPONSE_STREAM_LABELS: ResponseStreamLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无回答内容",
  generating: "生成中",
  articleAriaLabel: (agentName) => `${agentName} 回答`,
  announcedStopped: "回答已停止。",
  announcedFailed: (error) => (error ? `回答失败：${error}` : "回答生成失败。"),
  announcedDone: "回答生成完成。",
  steerListAriaLabel: "生成期间发送的指令",
  steerBadge: "纠偏",
  nextQueuedBadge: "下一条",
  queuedBadge: "排队",
  removeSteer: (text) => `移除：${text}`,
  collapseSteers: "收起多余指令",
  moreSteers: (count) => `+ ${count} 条`,
  bendDefault: "已调整回答方向",
  bendPrefix: (text) => `已转向 · ${text}`,
  bendAriaLabel: (text) => `已转向：${text}`,
  copyCode: "复制代码",
  codeCopied: "代码已复制",
  steerInputPlaceholder: "输入纠偏或排队指令…",
  steerInputAriaLabel: "输入纠偏或排队指令",
  sendSteer: "发送纠偏",
  addToQueue: "加入排队",
  closeSteerInput: "收起补充指令",
  stop: "停止",
  addInstruction: "补充指令",
  stopped: "已停止",
  continue: "继续",
  dismiss: "移除",
  helpful: "有帮助",
  unhelpful: "无帮助",
  copyResponse: "复制回答",
  responseCopied: "已复制回答",
  regenerate: "重新生成",
  tokensUnit: "tokens",
  rateUnit: "tok/s",
};

type StreamBlock =
  | { kind: "paragraph"; text: string; key: string }
  | { kind: "code"; lang: string; code: string; key: string }
  | { kind: "bend"; text: string; key: string };

interface InlineToken {
  kind: "text" | "code";
  value: string;
}

function isAsciiWordChar(code: number) {
  const isDigit = code >= 48 && code <= 57;
  const isUpper = code >= 65 && code <= 90;
  const isLower = code >= 97 && code <= 122;
  return isDigit || isUpper || isLower || code === 95 || code === 45;
}

function bufferStreamingText(text: string, streaming: boolean): string {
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

function parseStreamBlocks(
  text: string,
  bends?: readonly ResponseBend[],
  bendFallback = DEFAULT_RESPONSE_STREAM_LABELS.bendDefault,
): StreamBlock[] {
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
      text: bend.text?.trim() || bendFallback,
      key: `bend-${bend.at}-${index}`,
    });
    cursor = bend.at;
  });
  if (cursor < text.length) {
    blocks.push(...parseMarkdownSegment(text.slice(cursor), `s${sorted.length}`));
  }
  return blocks;
}

function parseInlineCode(text: string): InlineToken[] {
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

function latestCompletedSentence(text: string): string {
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

function defaultFormatStreamValue(value: number, unit: ResponseStreamFormatUnit): string {
  if (unit === "tokens") return String(Math.round(value));
  return value.toFixed(1);
}

function formatStreamMeta(
  meta: ResponseMeta | undefined,
  showRate: boolean,
  labels: ResponseStreamLabels,
  formatValue: (value: number, unit: ResponseStreamFormatUnit) => string,
): string {
  if (!meta) return "";
  const ms = meta.ms && meta.ms > 0 ? meta.ms : 0;
  const tokens = normalizeTokens(meta.tokens);
  const parts: string[] = [];
  if (ms > 0) parts.push(`${formatValue(ms / 1000, "seconds")}s`);
  if (tokens !== null) parts.push(`${formatValue(tokens, "tokens")} ${labels.tokensUnit}`);
  if (showRate && ms > 0 && tokens) {
    parts.push(`${formatValue((tokens * 1000) / ms, "rate")} ${labels.rateUnit}`);
  }
  return parts.join(" · ");
}
function markSeed(id: string) {
  let seed = 0;
  for (let i = 0; i < id.length; i++) seed = Math.imul(31, seed) + id.charCodeAt(i);
  return seed;
}

function AgentMark({
  agent,
  streaming,
  reduced,
}: {
  agent: ResponseAgent;
  streaming: boolean;
  reduced: boolean;
}) {
  const seed = markSeed(agent.id);
  const animate = streaming && !reduced;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center text-trail"
      style={agent.color ? { color: agent.color } : undefined}
    >
      <svg width="13" height="13" viewBox="0 0 13 13" fill="currentColor">
        {Array.from({ length: 9 }, (_, i) => {
          const row = Math.floor(i / 3);
          const col = i % 3;
          const base = 0.35 + ((seed >>> (i * 3)) & 7) * 0.09;
          return (
            <motion.rect
              key={i}
              x={col * 5}
              y={row * 5}
              width="3"
              height="3"
              rx="0.6"
              initial={false}
              animate={animate ? { opacity: [base, 1, 0.25, base] } : { opacity: base }}
              transition={
                animate
                  ? {
                      duration: 1.2,
                      repeat: Infinity,
                      ease: "easeInOut",
                      delay: (row + col) * 0.14,
                    }
                  : { duration: 0.18 }
              }
            />
          );
        })}
      </svg>
    </span>
  );
}

function BendDivider({ text, labels }: { text: string; labels: ResponseStreamLabels }) {
  return (
    <div
      data-slot="response-stream-bend"
      className="my-2.5 flex items-center gap-2 text-xs leading-4 text-muted-foreground"
    >
      <span className="inline-flex min-w-0 items-center gap-1.5">
        <CornerDownRight size={12} aria-hidden="true" className="shrink-0" />
        <bdi className="truncate">{labels.bendPrefix(text)}</bdi>
      </span>
      <hr aria-label={labels.bendAriaLabel(text)} className={streamDashedLine} />
    </div>
  );
}

function CodeBlock({
  lang,
  code,
  labels,
}: {
  lang: string;
  code: string;
  labels: ResponseStreamLabels;
}) {
  const [copied, setCopied] = useState(false);
  const copy = () => {
    void navigator.clipboard?.writeText(code).catch(() => {});
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1600);
  };
  return (
    <div data-slot="response-stream-code" className={streamCodeFrame}>
      <div className="flex h-8 items-center justify-between gap-2 border-0 border-b border-solid border-border px-3 text-xs leading-4 text-muted-foreground">
        <span className="truncate font-mono">{lang || "text"}</span>
        <button
          type="button"
          aria-label={copied ? labels.codeCopied : labels.copyCode}
          onClick={copy}
          className={cn(streamIconBtn, "size-6", copied && "text-trail-strong")}
        >
          {copied ? <Check size={13} aria-hidden="true" /> : <Copy size={13} aria-hidden="true" />}
        </button>
      </div>
      {/* oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 代码块滚动区域需要键盘聚焦滚动 */}
      <pre tabIndex={0} className={streamCodePre}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

function InlineContent({
  text,
  streaming,
  reduced,
}: {
  text: string;
  streaming: boolean;
  reduced: boolean;
}) {
  const tokens = parseInlineCode(text);
  const lastIndex = tokens.length - 1;
  return (
    <>
      {tokens.map((token, index) => {
        if (token.kind === "code") {
          return (
            <code
              key={index}
              className="rounded-sm bg-muted px-1 py-px font-mono text-[0.8125rem] leading-5 text-card-foreground"
            >
              {token.value}
            </code>
          );
        }
        if (streaming && !reduced && index === lastIndex) {
          const cut = Math.max(token.value.lastIndexOf(" "), token.value.length - 4, 0);
          const head = token.value.slice(0, cut);
          const tail = token.value.slice(cut);
          return (
            <span key={index}>
              {head}
              <motion.span
                key={`${head.length}-${tail}`}
                initial={{ filter: "blur(3px)" }}
                animate={{ filter: "blur(0px)" }}
                transition={{ duration: 0.18, ease: "easeOut" }}
              >
                {tail}
              </motion.span>
            </span>
          );
        }
        return <span key={index}>{token.value}</span>;
      })}
    </>
  );
}

function StreamCaret({ reduced }: { reduced: boolean }) {
  return (
    <motion.span
      aria-hidden="true"
      className="ms-0.5 inline-block h-[1em] w-[2px] rounded-full bg-trail align-[-0.14em]"
      animate={reduced ? { opacity: 1 } : { opacity: [1, 0.35, 1] }}
      transition={reduced ? undefined : { duration: 1.0, repeat: Infinity, ease: "easeInOut" }}
    />
  );
}

function StreamBody({
  blocks,
  streaming,
  reduced,
  labels,
}: {
  blocks: readonly StreamBlock[];
  streaming: boolean;
  reduced: boolean;
  labels: ResponseStreamLabels;
}) {
  let lastParagraphIndex = -1;
  for (let i = blocks.length - 1; i >= 0; i--) {
    if (blocks[i]?.kind === "paragraph") {
      lastParagraphIndex = i;
      break;
    }
  }
  if (!blocks.length && streaming) {
    return (
      <p data-slot="response-stream-body" className="m-0 text-sm leading-6 text-card-foreground">
        <StreamCaret reduced={reduced} />
      </p>
    );
  }
  return (
    <div
      data-slot="response-stream-body"
      className="flex flex-col gap-2 text-sm leading-6 text-card-foreground [overflow-wrap:anywhere]"
    >
      {blocks.map((block, index) => {
        if (block.kind === "bend") {
          return <BendDivider key={block.key} text={block.text} labels={labels} />;
        }
        if (block.kind === "code") {
          return <CodeBlock key={block.key} lang={block.lang} code={block.code} labels={labels} />;
        }
        const isTail = streaming && index === lastParagraphIndex;
        return (
          <p key={block.key} className="m-0 whitespace-pre-wrap">
            <InlineContent text={block.text} streaming={isTail} reduced={reduced} />
            {isTail && <StreamCaret reduced={reduced} />}
          </p>
        );
      })}
    </div>
  );
}
function SteerChip({
  item,
  badge,
  labels,
  onRemove,
}: {
  item: ResponseSteer;
  badge: string;
  labels: ResponseStreamLabels;
  onRemove?: (id: string) => void;
}) {
  const isSteer = item.kind === "steer";
  const Icon = isSteer ? CornerDownRight : Clock;
  return (
    <li className={streamChip}>
      <Icon size={13} aria-hidden="true" className="shrink-0 text-muted-foreground" />
      {isSteer ? (
        <span className={streamTagSteerWrap}>
          <span className={cn(streamTagBase, streamTagSteer)}>{badge}</span>
        </span>
      ) : (
        <span className={cn(streamTagBase, streamTagQueued)}>{badge}</span>
      )}
      <bdi className="min-w-0 flex-1 truncate text-card-foreground" title={item.text}>
        {item.text}
      </bdi>
      {onRemove && (
        <button
          type="button"
          aria-label={labels.removeSteer(item.text)}
          onClick={() => onRemove(item.id)}
          className={streamChipRemove}
        >
          <X size={12} aria-hidden="true" />
        </button>
      )}
    </li>
  );
}

function SteerStrip({
  items,
  labels,
  onRemove,
}: {
  items: readonly ResponseSteer[];
  labels: ResponseStreamLabels;
  onRemove?: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  if (!items.length) return null;
  const firstQueuedId = items.find((item) => item.kind === "queued")?.id;
  const overflow = Math.max(0, items.length - 3);
  const visible = expanded || overflow === 0 ? items : items.slice(0, 3);

  return (
    <ul
      data-slot="response-stream-steers"
      aria-label={labels.steerListAriaLabel}
      className={cn("m-0 mb-2.5 flex list-none flex-col gap-1.5 p-0", streamIndent)}
    >
      {visible.map((item) => (
        <SteerChip
          key={item.id}
          item={item}
          badge={
            item.kind === "steer"
              ? labels.steerBadge
              : item.id === firstQueuedId
                ? labels.nextQueuedBadge
                : labels.queuedBadge
          }
          labels={labels}
          onRemove={onRemove}
        />
      ))}
      {overflow > 0 && (
        <li>
          <button
            type="button"
            onClick={() => setExpanded((prev) => !prev)}
            className="m-0 inline-flex cursor-pointer appearance-none items-center rounded-sm border-0 bg-transparent px-1 py-0.5 font-sans text-xs leading-4 text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none"
          >
            {expanded ? labels.collapseSteers : labels.moreSteers(overflow)}
          </button>
        </li>
      )}
    </ul>
  );
}

interface QuickSteerBarProps {
  labels: ResponseStreamLabels;
  onSubmit: (text: string, kind: ResponseSteerKind) => void;
  onClose: () => void;
}

function QuickSteerBar({ labels, onSubmit, onClose }: QuickSteerBarProps) {
  const [draft, setDraft] = useState("");
  const send = (kind: ResponseSteerKind) => {
    const trimmed = draft.trim();
    if (!trimmed) return;
    onSubmit(trimmed, kind);
    setDraft("");
    onClose();
  };
  const disabled = !draft.trim();
  return (
    <form
      onSubmit={(event: FormEvent) => {
        event.preventDefault();
        send("steer");
      }}
      className="mt-2 flex flex-wrap items-center gap-1.5"
    >
      <input
        type="text"
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder={labels.steerInputPlaceholder}
        aria-label={labels.steerInputAriaLabel}
        className="h-7 min-w-40 flex-1 rounded-md border-0 bg-card px-2.5 font-sans text-xs leading-4 text-card-foreground shadow-xs ring-1 ring-border outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring group-data-[surface=classic]/stream:rounded-full dark:bg-muted/60"
      />
      <button type="submit" disabled={disabled} className={streamActionBtn}>
        {labels.sendSteer}
      </button>
      <button
        type="button"
        disabled={disabled}
        onClick={() => send("queued")}
        className={streamActionBtn}
      >
        {labels.addToQueue}
      </button>
      <button
        type="button"
        aria-label={labels.closeSteerInput}
        onClick={onClose}
        className={streamIconBtn}
      >
        <X size={13} aria-hidden="true" />
      </button>
    </form>
  );
}
const DEFAULT_AGENT: ResponseAgent = { id: "assistant", name: "Assistant" };

const motionQuery =
  typeof window === "undefined" ? null : window.matchMedia("(prefers-reduced-motion: reduce)");

function subscribeMotion(listener: () => void) {
  motionQuery?.addEventListener("change", listener);
  return () => motionQuery?.removeEventListener("change", listener);
}

function useReducedMotionPref() {
  return useSyncExternalStore(
    subscribeMotion,
    () => motionQuery?.matches ?? false,
    () => false,
  );
}

function isEditableTarget(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return target.isContentEditable || tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

function useEscToStop(enabled: boolean, onStop?: () => void) {
  useEffect(() => {
    if (!enabled || !onStop) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || event.defaultPrevented) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (isEditableTarget(event.target)) return;
      onStop();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [enabled, onStop]);
}

function useDismissAnimation(reduced: boolean, onDismiss?: () => void) {
  const [dismissing, setDismissing] = useState(false);
  useEffect(() => {
    if (!dismissing) return;
    const timer = window.setTimeout(() => onDismiss?.(), reduced ? 0 : 180);
    return () => window.clearTimeout(timer);
  }, [dismissing, reduced, onDismiss]);
  return { dismissing, startDismiss: onDismiss ? () => setDismissing(true) : undefined };
}

function useFeedbackState(props: ResponseStreamBaseProps) {
  const [inner, setInner] = useState<ResponseFeedback>(props.defaultFeedback ?? null);
  const value = props.feedback !== undefined ? props.feedback : inner;
  const hasHandler = Boolean(props.onFeedbackChange || props.onFeedback);
  const select = hasHandler
    ? (next: ResponseFeedback) => {
        if (props.feedback === undefined) setInner(next);
        props.onFeedbackChange?.(next);
        props.onFeedback?.(next);
      }
    : undefined;
  return { feedback: value, onFeedbackSelect: select };
}

function getAnnouncement(
  streamStatus: ResponseStreamStatus,
  text: string,
  labels: ResponseStreamLabels,
  error?: string,
) {
  if (streamStatus === "stopped") return labels.announcedStopped;
  if (streamStatus === "failed") return labels.announcedFailed(error);
  if (streamStatus === "done") return labels.announcedDone;
  return latestCompletedSentence(text);
}

function StreamHeader({
  agent,
  streaming,
  reduced,
  labels,
}: {
  agent: ResponseAgent;
  streaming: boolean;
  reduced: boolean;
  labels: ResponseStreamLabels;
}) {
  return (
    <header data-slot="response-stream-header" className="mb-1 flex min-h-5 items-center gap-2">
      <AgentMark agent={agent} streaming={streaming} reduced={reduced} />
      <span className="truncate text-[0.8125rem] leading-5 font-semibold text-card-foreground">
        {agent.name}
      </span>
      {streaming && (
        <span className="text-xs leading-4 text-muted-foreground">{labels.generating}</span>
      )}
    </header>
  );
}

function nativeArticleProps<TSource>(props: ResponseStreamProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    streamStatus: _streamStatus,
    agent: _agent,
    showRate: _showRate,
    surface: _surface,
    escToStop: _escToStop,
    feedback: _feedback,
    defaultFeedback: _defaultFeedback,
    onFeedbackChange: _onFeedbackChange,
    onFeedback: _onFeedback,
    formatValue: _formatValue,
    labels: _labels,
    onStop: _onStop,
    onContinue: _onContinue,
    onDismiss: _onDismiss,
    onRemoveSteer: _onRemoveSteer,
    onSteer: _onSteer,
    onCopy: _onCopy,
    onRegenerate: _onRegenerate,
    className: _className,
    ...rest
  } = props;
  return rest;
}

function useStreamDerived(
  data: ResponseStreamData | undefined,
  status: "loading" | "empty" | "error" | "success",
  streamStatus: ResponseStreamStatus,
  streaming: boolean,
  labels: ResponseStreamLabels,
) {
  const text = data?.text ?? "";
  const shown = useMemo(() => bufferStreamingText(text, streaming), [text, streaming]);
  const blocks = useMemo(
    () => parseStreamBlocks(shown, data?.bends, labels.bendDefault),
    [shown, data?.bends, labels.bendDefault],
  );
  const note = useMemo(
    () => (status === "success" ? getAnnouncement(streamStatus, shown, labels, data?.error) : ""),
    [status, streamStatus, shown, labels, data?.error],
  );
  return { text, blocks, note };
}

function resolveAgentAndFormat(
  props: ResponseStreamBaseProps,
  data: ResponseStreamData | undefined,
) {
  return {
    agent: props.agent ?? data?.agent ?? DEFAULT_AGENT,
    formatValue: props.formatValue ?? defaultFormatStreamValue,
    escToStop: props.escToStop ?? true,
  };
}

function resolveStreamFlags(
  props: ResponseStreamBaseProps,
  data: ResponseStreamData | undefined,
  status: "loading" | "empty" | "error" | "success",
) {
  const streamStatus: ResponseStreamStatus = props.streamStatus ?? data?.streamStatus ?? "done";
  const streaming = status === "success" && streamStatus === "streaming";
  const steers = status === "success" ? (data?.steer ?? []) : [];
  return { streamStatus, streaming, busy: status === "loading" || streaming, steers };
}

function useStreamModel<TSource>(props: ResponseStreamProps<TSource>) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, data === undefined);
  const flags = resolveStreamFlags(props, data, status);
  const meta = resolveAgentAndFormat(props, data);
  const labels = useMemo(
    () => ({ ...DEFAULT_RESPONSE_STREAM_LABELS, ...props.labels }),
    [props.labels],
  );
  const reduced = useReducedMotionPref();
  useEscToStop(flags.streaming && meta.escToStop, props.onStop);
  const dismiss = useDismissAnimation(reduced, props.onDismiss);
  const feedbackState = useFeedbackState(props);
  const derived = useStreamDerived(data, status, flags.streamStatus, flags.streaming, labels);
  return {
    data,
    status,
    labels,
    reduced,
    ...flags,
    ...meta,
    ...dismiss,
    ...feedbackState,
    ...derived,
  };
}

function StreamDataRegion({
  m,
  props,
}: {
  m: ReturnType<typeof useStreamModel>;
  props: ResponseStreamBaseProps;
}) {
  return (
    <div className={streamIndent}>
      <DataState
        status={m.status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={m.labels}
        skeletonRows={3}
      >
        <StreamBody
          blocks={m.blocks}
          streaming={m.streaming}
          reduced={m.reduced}
          labels={m.labels}
        />
        {m.streamStatus === "failed" && m.data?.error && (
          <p className="m-0 mt-2 text-xs leading-5 text-destructive">{m.data.error}</p>
        )}
        <StreamFooter
          streamStatus={m.streamStatus}
          text={m.text}
          meta={m.data?.meta}
          showRate={props.showRate ?? false}
          escToStop={m.escToStop}
          feedback={m.feedback}
          labels={m.labels}
          formatValue={m.formatValue}
          onStop={props.onStop}
          onContinue={props.onContinue}
          onRetry={props.onRetry}
          onDismissStart={m.startDismiss}
          onSteer={props.onSteer}
          onCopy={props.onCopy}
          onRegenerate={props.onRegenerate}
          onFeedbackSelect={m.onFeedbackSelect}
        />
      </DataState>
    </div>
  );
}

function dismissMotion(dismissing: boolean, reduced: boolean) {
  return {
    animate: dismissing ? { opacity: 0, y: reduced ? 0 : -4 } : { opacity: 1, y: 0 },
    transition: { duration: reduced ? 0 : 0.18, ease: "easeOut" as const },
  };
}

export function ResponseStream<TSource = ResponseStreamData>(props: ResponseStreamProps<TSource>) {
  const m = useStreamModel(props);
  const articleProps = nativeArticleProps(props);
  const motionProps = dismissMotion(m.dismissing, m.reduced);

  return (
    <article
      {...articleProps}
      data-slot="response-stream"
      data-surface={props.surface ?? "clean"}
      data-status={m.status}
      data-stream-status={m.streamStatus}
      aria-label={articleProps["aria-label"] ?? m.labels.articleAriaLabel(m.agent.name)}
      aria-busy={m.busy ? "true" : "false"}
      className={cn(streamRoot, props.className)}
    >
      <motion.div animate={motionProps.animate} transition={motionProps.transition}>
        <SteerStrip items={m.steers} labels={m.labels} onRemove={props.onRemoveSteer} />
        <StreamHeader
          agent={m.agent}
          streaming={m.streaming}
          reduced={m.reduced}
          labels={m.labels}
        />
        <StreamDataRegion m={m} props={props} />
        <output className="sr-only" aria-live="polite" aria-atomic="true">
          {m.note}
        </output>
      </motion.div>
    </article>
  );
}
