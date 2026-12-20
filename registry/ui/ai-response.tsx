// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiResponse：流式 AI 回复容器，内置零 innerHTML 的安全 Markdown 渲染、
 * data / adapter 接入、加载/空/错误态、工具摘要、参考来源与反馈操作栏。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  AlertCircle,
  Check,
  ChevronDown,
  Copy,
  ExternalLink,
  Link2,
  RotateCcw,
  ThumbsDown,
  ThumbsUp,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  createContext,
  type ComponentProps,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

export const DEFAULT_AI_RESPONSE_LABELS: AiResponseLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无回复内容",
  error: "回复生成失败，请稍后重试。",
  assistant: "Assistant",
  generating: "正在构思回复…",
  streaming: "正在生成…",
  interrupted: "生成中断",
  toolsSummary: (count) => `已调用 ${count} 项工具`,
  sourcesSummary: (count) => `参考来源（${count}）`,
  copy: "复制回复内容",
  copyCode: "复制代码块",
  regenerate: "重新生成",
  feedbackUp: "有帮助",
  feedbackDown: "需改进",
};

export const AI_RESPONSE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const AI_RESPONSE_COLLAPSE_TRANSITION = {
  duration: 0.2,
  ease: [0.22, 1, 0.36, 1] as const,
};

export const AI_RESPONSE_ACTION_BTN = `inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary/80 hover:text-foreground dark:hover:bg-white/[0.08] ${AI_RESPONSE_FOCUS_RING}`;

export const AI_RESPONSE_TRIGGER_BTN = `inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/80 bg-muted/45 px-2.5 py-1 font-sans text-[11.5px] font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-secondary/75 hover:text-foreground dark:border-white/10 dark:bg-white/[0.04] dark:hover:bg-white/[0.08] ${AI_RESPONSE_FOCUS_RING}`;

export const AI_RESPONSE_SHELL_VARIANT: Record<AiResponseVariant, string> = {
  card: "rounded-[22px] border border-solid border-border/85 bg-card shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
  ghost: "border-0 bg-transparent",
  glass:
    "rounded-[22px] border border-solid border-border/85 bg-popover/90 shadow-sm backdrop-blur-xl dark:border-white/10 dark:bg-popover/85",
};

export const AI_RESPONSE_SHELL_PADDING: Record<AiResponseSize, string> = {
  sm: "p-4",
  md: "p-6",
};
export type AiResponseVariant = "card" | "ghost" | "glass";

export type AiResponseSize = "sm" | "md";

/** 反馈投票 */
export type AiResponseFeedback = "up" | "down";

export interface AiResponseSource {
  id: string;
  title: string;
  url: string;
  snippet?: string;
}

export interface AiResponseTool {
  id: string;
  name: string;
  status: "running" | "complete" | "error";
  duration?: string;
  detail?: string;
}

/** 组件数据模型：一次 AI 回复的正文、工具调用与参考来源 */
export interface AiResponseData {
  /** 流式或完整 Markdown 回复内容 */
  content: string;
  /** 本次回复用到的工具列表 */
  tools?: AiResponseTool[];
  /** 本次回复引用的参考来源 */
  sources?: AiResponseSource[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiResponseLabels extends DataStateLabels {
  /** 未提供 model 时的助手名称 */
  assistant: string;
  /** 加载态（尚未产生正文）的状态提示 */
  generating: string;
  /** 流式输出中的状态提示 */
  streaming: string;
  /** 错误态的顶栏状态提示 */
  interrupted: string;
  /** 工具摘要按钮 */
  toolsSummary: (count: number) => string;
  /** 参考来源按钮 */
  sourcesSummary: (count: number) => string;
  /** 复制回复按钮的无障碍名称 */
  copy: string;
  /** 复制代码块按钮的无障碍名称 */
  copyCode: string;
  /** 重新生成按钮的无障碍名称 */
  regenerate: string;
  /** 赞 / 踩按钮的无障碍名称 */
  feedbackUp: string;
  feedbackDown: string;
}

export interface AiResponseBaseProps
  extends Omit<ComponentProps<"article">, "children" | "onCopy">, DataStatusProps {
  /** 正文是否仍在流式输出：显示光标并隐藏操作栏 */
  streaming?: boolean;
  /** 外观变体：card 发丝卡片、ghost 无框流式画布、glass 毛玻璃卡片，默认 card */
  variant?: AiResponseVariant;
  /** 容器内边距密度，默认 md */
  size?: AiResponseSize;
  /** 显示在顶部的模型或助手名称，默认取 labels.assistant */
  model?: string;
  /** 可选模型等宽微徽章（如 "200K" / "深度推理"） */
  modelBadge?: string;
  /** 可选耗时或时间戳（如 "1.4s" / "14:25"） */
  timestamp?: string;
  /** 受控的工具明细展开状态 */
  toolsOpen?: boolean;
  /** 非受控的工具明细初始展开状态，默认 false */
  defaultToolsOpen?: boolean;
  onToolsOpenChange?: (open: boolean) => void;
  /** 受控的参考来源展开状态 */
  sourcesOpen?: boolean;
  /** 非受控的参考来源初始展开状态，默认 false */
  defaultSourcesOpen?: boolean;
  onSourcesOpenChange?: (open: boolean) => void;
  /** 受控的反馈投票 */
  feedback?: AiResponseFeedback | null;
  /** 非受控的初始反馈投票 */
  defaultFeedback?: AiResponseFeedback | null;
  /** 投票变化回调；提供时渲染赞 / 踩按钮 */
  onFeedbackChange?: (feedback: AiResponseFeedback) => void;
  /** 重新生成；提供时渲染重新生成按钮 */
  onRegenerate?: () => void;
  /** 复制正文成功后的回调 */
  onCopy?: (content: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiResponseLabels>;
  /** 自定义子部件组合；留空时渲染标准完整版式 */
  children?: ReactNode;
}

/** 回复数据由使用者提供（data），或经 adapter 从自有消息结构转换 */
export type AiResponseProps<TSource = AiResponseData> = AiResponseBaseProps &
  DataSourceProps<AiResponseData, TSource>;

export interface AiResponseHeaderProps {
  /** 覆盖模型名称 */
  model?: string;
  /** 覆盖模型等宽微徽章 */
  modelBadge?: string;
  /** 覆盖时间戳 */
  timestamp?: string;
  className?: string;
}

export interface AiResponseContentProps {
  className?: string;
}

export interface AiResponseToolsSummaryProps {
  className?: string;
}

export interface AiResponseSourcesProps {
  className?: string;
}

export interface AiResponseActionsProps {
  className?: string;
}
const VOTED_CLASS =
  "border-border/70 bg-secondary text-foreground dark:border-white/10 dark:bg-white/12";

const FeedbackButtons = ({
  vote,
  labels,
  onVote,
}: {
  vote: AiResponseFeedback | null;
  labels: AiResponseLabels;
  onVote: (next: AiResponseFeedback) => void;
}) => (
  <>
    <button
      type="button"
      onClick={() => onVote("up")}
      aria-label={labels.feedbackUp}
      aria-pressed={vote === "up"}
      className={cn(AI_RESPONSE_ACTION_BTN, vote === "up" && VOTED_CLASS)}
    >
      <ThumbsUp className="size-3.5" />
    </button>
    <button
      type="button"
      onClick={() => onVote("down")}
      aria-label={labels.feedbackDown}
      aria-pressed={vote === "down"}
      className={cn(AI_RESPONSE_ACTION_BTN, vote === "down" && VOTED_CLASS)}
    >
      <ThumbsDown className="size-3.5" />
    </button>
  </>
);

const useCopyFeedbackTimer = () => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    },
    [],
  );
  const flashCopied = () => {
    setCopied(true);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1600);
  };
  return { copied, flashCopied };
};

const MarkdownCodeBlock = ({
  lang,
  code,
  copyLabel,
}: {
  lang: string;
  code: string;
  copyLabel: string;
}) => {
  const { copied, flashCopied } = useCopyFeedbackTimer();
  const handleCopy = async () => {
    const ok = await copyTextToClipboard(code);
    if (ok) flashCopied();
  };
  return (
    <div className="my-3.5 overflow-hidden rounded-xl border border-solid border-border/80 bg-muted/35 dark:border-white/10 dark:bg-black/30">
      <div className="flex items-center justify-between border-b border-solid border-border/70 bg-muted/45 px-3.5 py-1.5 dark:border-white/[0.08] dark:bg-white/[0.03]">
        <span className="font-mono text-[11px] font-medium text-muted-foreground">
          {lang || "code"}
        </span>
        <button
          type="button"
          onClick={handleCopy}
          aria-label={copyLabel}
          className={cn(AI_RESPONSE_ACTION_BTN, "size-6 rounded-md border-0")}
        >
          {copied ? (
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
      </div>
      <pre
        // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
        tabIndex={0}
        className="m-0 overflow-x-auto px-3.5 py-3 font-mono text-[12.5px] leading-relaxed text-foreground outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
      >
        <code>{code}</code>
      </pre>
    </div>
  );
};

interface ResponseActionBarProps {
  content: string;
  labels: AiResponseLabels;
  feedback: AiResponseFeedback | null;
  onFeedbackChange?: (type: AiResponseFeedback) => void;
  onRegenerate?: () => void;
  onCopy?: (content: string) => void;
  className?: string;
}

const ResponseActionBar = ({
  content,
  labels,
  feedback,
  onFeedbackChange,
  onRegenerate,
  onCopy,
  className,
}: ResponseActionBarProps) => {
  const { copied, flashCopied } = useCopyFeedbackTimer();

  const handleCopy = async () => {
    const ok = await copyTextToClipboard(content);
    if (!ok) return;
    flashCopied();
    onCopy?.(content);
  };

  return (
    <div data-slot="ai-response-actions" className={cn("mt-3 flex items-center gap-1", className)}>
      <button
        type="button"
        onClick={handleCopy}
        aria-label={labels.copy}
        className={AI_RESPONSE_ACTION_BTN}
      >
        {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
      </button>
      {onRegenerate && (
        <button
          type="button"
          onClick={onRegenerate}
          aria-label={labels.regenerate}
          className={AI_RESPONSE_ACTION_BTN}
        >
          <RotateCcw className="size-3.5" />
        </button>
      )}
      {onFeedbackChange && (
        <FeedbackButtons vote={feedback} labels={labels} onVote={onFeedbackChange} />
      )}
    </div>
  );
};
const INLINE_RE = /(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\*[^*\n]+\*)/g;
const HEADING_TAGS = ["h2", "h3", "h4"] as const;
const HEADING_CLASSES = [
  "mt-6 mb-2.5 text-lg font-semibold tracking-tight text-foreground first:mt-0",
  "mt-5 mb-2 text-[15px] font-semibold tracking-tight text-foreground first:mt-0",
  "mt-4 mb-1.5 text-sm font-semibold tracking-tight text-foreground first:mt-0",
];

const renderLinkToken = (token: string, key: string): ReactNode => {
  const match = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
  if (!match) return token;
  const label = match[1] ?? "";
  const cleaned = safeHref(match[2] ?? "");
  if (!cleaned) return <span key={key}>{label}</span>;
  const external = isExternalHref(cleaned);
  return (
    <a
      key={key}
      href={cleaned}
      target={external ? "_blank" : undefined}
      rel={external ? "noopener noreferrer" : undefined}
      className="font-medium text-foreground underline decoration-border underline-offset-4 transition-colors hover:decoration-foreground"
    >
      {label}
    </a>
  );
};

const renderInlineToken = (token: string, key: string): ReactNode => {
  if (token.startsWith("`")) {
    return (
      <code
        key={key}
        className="rounded-md bg-muted px-1.5 py-0.5 font-mono text-[12px] text-foreground dark:bg-white/[0.08]"
      >
        {token.slice(1, -1)}
      </code>
    );
  }
  if (token.startsWith("**")) {
    return (
      <strong key={key} className="font-semibold text-foreground">
        {token.slice(2, -2)}
      </strong>
    );
  }
  if (token.startsWith("[")) return renderLinkToken(token, key);
  return (
    <em key={key} className="italic">
      {token.slice(1, -1)}
    </em>
  );
};

const renderInline = (text: string, prefix: string): ReactNode[] => {
  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let idx = 0;
  for (const match of text.matchAll(INLINE_RE)) {
    const start = match.index ?? 0;
    if (start > lastIndex) parts.push(text.slice(lastIndex, start));
    parts.push(renderInlineToken(match[0], `${prefix}-${idx++}`));
    lastIndex = start + match[0].length;
  }
  if (lastIndex < text.length) parts.push(text.slice(lastIndex));
  return parts;
};

const MarkdownTableBlock = ({
  headers,
  rows,
  index,
}: {
  headers: string[];
  rows: string[][];
  index: number;
}) => (
  <div className="my-3.5 overflow-x-auto rounded-lg border border-solid border-border dark:border-white/10">
    <table className="w-full border-collapse text-left text-xs">
      <thead>
        <tr className="border-b border-solid border-border/80 bg-muted/60 dark:border-white/10 dark:bg-white/[0.05]">
          {headers.map((h, hi) => (
            <th key={hi} className="px-3 py-2 font-medium text-foreground">
              {renderInline(h, `th-${index}-${hi}`)}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, ri) => (
          <tr
            key={ri}
            className="border-b border-solid border-border/60 last:border-b-0 dark:border-white/10"
          >
            {row.map((cell, ci) => (
              <td key={ci} className="px-3 py-2 text-muted-foreground">
                {renderInline(cell, `td-${index}-${ri}-${ci}`)}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const MarkdownListBlock = ({
  ordered,
  items,
  index,
  caret,
}: {
  ordered: boolean;
  items: string[];
  index: number;
  caret: ReactNode;
}) => {
  const ListTag = ordered ? "ol" : "ul";
  return (
    <ListTag
      className={`my-2.5 space-y-1.5 pl-5 text-sm leading-relaxed text-foreground/90 ${
        ordered ? "list-decimal" : "list-disc"
      }`}
    >
      {items.map((item, j) => (
        <li key={j}>
          {renderInline(item, `l-${index}-${j}`)}
          {j === items.length - 1 ? caret : null}
        </li>
      ))}
    </ListTag>
  );
};

const StreamingCaret = () => (
  <span
    aria-hidden="true"
    className="ml-0.5 inline-block h-[1em] w-[1.5px] animate-pulse rounded-full bg-signal align-[-0.12em] motion-reduce:animate-none"
  />
);

const MarkdownHeadingBlock = ({
  level,
  text,
  index,
  caret,
}: {
  level: number;
  text: string;
  index: number;
  caret: ReactNode;
}) => {
  const Tag = HEADING_TAGS[level - 1] ?? "h4";
  return (
    <Tag className={HEADING_CLASSES[level - 1] ?? HEADING_CLASSES[2]}>
      {renderInline(text, `h-${index}`)}
      {caret}
    </Tag>
  );
};

const MarkdownTextBlock = ({
  quote,
  text,
  index,
  caret,
}: {
  quote?: boolean;
  text: string;
  index: number;
  caret: ReactNode;
}) =>
  quote ? (
    <blockquote className="my-3 border-l-2 border-solid border-border pl-3.5 text-[13px] leading-relaxed text-muted-foreground dark:border-white/20">
      {renderInline(text, `q-${index}`)}
      {caret}
    </blockquote>
  ) : (
    <p className="my-2.5 text-[14.5px] leading-[1.78] text-foreground/92 first:mt-0 last:mb-0">
      {renderInline(text, `p-${index}`)}
      {caret}
    </p>
  );

const renderStructuralBlock = (
  block: MarkdownBlock,
  index: number,
  copyLabel: string,
): ReactNode => {
  if (block.type === "code") {
    return (
      <MarkdownCodeBlock key={index} lang={block.lang} code={block.code} copyLabel={copyLabel} />
    );
  }
  if (block.type === "hr") {
    return (
      <hr
        key={index}
        className="my-4 border-0 border-t border-solid border-border/80 dark:border-white/10"
      />
    );
  }
  if (block.type === "table") {
    return (
      <MarkdownTableBlock key={index} headers={block.headers} rows={block.rows} index={index} />
    );
  }
  return null;
};

const renderBlock = (
  block: MarkdownBlock,
  index: number,
  showCaret: boolean,
  copyLabel: string,
): ReactNode => {
  const structural = renderStructuralBlock(block, index, copyLabel);
  if (structural) return structural;
  const caret = showCaret ? <StreamingCaret /> : null;
  if (block.type === "heading") {
    return (
      <MarkdownHeadingBlock
        key={index}
        level={block.level}
        text={block.text}
        index={index}
        caret={caret}
      />
    );
  }
  if (block.type === "list") {
    return (
      <MarkdownListBlock
        key={index}
        ordered={block.ordered}
        items={block.items}
        index={index}
        caret={caret}
      />
    );
  }
  return (
    <MarkdownTextBlock
      key={index}
      quote={block.type === "quote"}
      text={block.type === "quote" || block.type === "paragraph" ? block.text : ""}
      index={index}
      caret={caret}
    />
  );
};

const MarkdownStreamView = ({
  content,
  streaming,
  copyCodeLabel,
}: {
  content: string;
  streaming: boolean;
  copyCodeLabel: string;
}) => {
  const blocks = parseMarkdownBlocks(content);
  return (
    <div data-slot="ai-response-markdown">
      {blocks.map((block, index) =>
        renderBlock(block, index, streaming && index === blocks.length - 1, copyCodeLabel),
      )}
    </div>
  );
};
type MarkdownBlock =
  | { type: "heading"; level: number; text: string }
  | { type: "code"; lang: string; code: string }
  | { type: "quote"; text: string }
  | { type: "list"; ordered: boolean; items: string[] }
  | { type: "table"; headers: string[]; rows: string[][] }
  | { type: "hr" }
  | { type: "paragraph"; text: string };

const parseTableCells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());

const isTableDivider = (line: string) => /^\|?[\s:-]+\|[\s|:-]*$/.test(line.trim());

const consumeCodeBlock = (lines: string[], start: number) => {
  const lang = lines[start]!.trim().slice(3).trim();
  const body: string[] = [];
  let i = start + 1;
  while (i < lines.length && !lines[i]!.trim().startsWith("```")) {
    body.push(lines[i]!);
    i++;
  }
  return {
    block: { type: "code", lang, code: body.join("\n") } as MarkdownBlock,
    next: i < lines.length ? i + 1 : i,
  };
};

const consumeList = (lines: string[], start: number, ordered: boolean) => {
  const pattern = ordered ? /^\d+\.\s+(.*)$/ : /^[-*]\s+(.*)$/;
  const items: string[] = [];
  let i = start;
  while (i < lines.length) {
    const match = lines[i]!.trim().match(pattern);
    if (!match) break;
    items.push(match[1] ?? "");
    i++;
  }
  return { block: { type: "list", ordered, items } as MarkdownBlock, next: i };
};

const consumeTable = (lines: string[], start: number) => {
  const headers = parseTableCells(lines[start]!);
  const rows: string[][] = [];
  let i = start + 2;
  while (i < lines.length && lines[i]!.includes("|") && lines[i]!.trim().length > 0) {
    rows.push(parseTableCells(lines[i]!));
    i++;
  }
  return { block: { type: "table", headers, rows } as MarkdownBlock, next: i };
};

const isBlockBoundary = (line: string, nextLine?: string) => {
  const t = line.trim();
  if (!t) return true;
  if (t.startsWith("```") || /^#{1,3}\s+/.test(t) || t.startsWith("> ")) return true;
  if (/^[-*]\s+/.test(t) || /^\d+\.\s+/.test(t) || /^---+$/.test(t)) return true;
  return Boolean(t.includes("|") && nextLine && isTableDivider(nextLine));
};

const consumeParagraph = (lines: string[], start: number) => {
  const para: string[] = [lines[start]!];
  let i = start + 1;
  while (i < lines.length && !isBlockBoundary(lines[i]!, lines[i + 1])) {
    para.push(lines[i]!);
    i++;
  }
  return { block: { type: "paragraph", text: para.join(" ").trim() } as MarkdownBlock, next: i };
};

const parseBlockAt = (lines: string[], i: number): { block: MarkdownBlock; next: number } => {
  const trimmed = lines[i]!.trim();
  if (trimmed.startsWith("```")) return consumeCodeBlock(lines, i);
  if (/^---+$/.test(trimmed)) return { block: { type: "hr" }, next: i + 1 };
  const heading = trimmed.match(/^(#{1,3})\s+(.*)$/);
  if (heading) {
    return {
      block: { type: "heading", level: heading[1]!.length, text: heading[2]! },
      next: i + 1,
    };
  }
  if (trimmed.startsWith("> "))
    return { block: { type: "quote", text: trimmed.slice(2) }, next: i + 1 };
  if (/^[-*]\s+/.test(trimmed)) return consumeList(lines, i, false);
  if (/^\d+\.\s+/.test(trimmed)) return consumeList(lines, i, true);
  if (trimmed.includes("|") && lines[i + 1] && isTableDivider(lines[i + 1]!)) {
    return consumeTable(lines, i);
  }
  return consumeParagraph(lines, i);
};

const parseMarkdownBlocks = (content: string): MarkdownBlock[] => {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: MarkdownBlock[] = [];
  let i = 0;
  while (i < lines.length) {
    if (!lines[i]!.trim()) {
      i++;
      continue;
    }
    const res = parseBlockAt(lines, i);
    blocks.push(res.block);
    i = res.next;
  }
  return blocks;
};
/** 顶栏状态微标：错误、进行中（加载或流式）与静止三种 */
type ResponseDotState = "error" | "busy" | "idle";

const ResponseStatusDot = ({ state }: { state: ResponseDotState }) => {
  if (state === "error") {
    return <AlertCircle aria-hidden="true" className="size-3.5 shrink-0 text-destructive" />;
  }
  if (state === "busy") {
    return (
      <span
        aria-hidden="true"
        className="relative inline-flex size-3.5 shrink-0 items-center justify-center"
      >
        <span className="absolute size-3 animate-ping rounded-full bg-foreground/25 motion-reduce:hidden" />
        <span className="relative size-1.5 rounded-full bg-foreground" />
      </span>
    );
  }
  return (
    <span aria-hidden="true" className="inline-flex size-3.5 shrink-0 items-center justify-center">
      <span className="size-1.5 rounded-full bg-foreground/60 dark:bg-white/55" />
    </span>
  );
};

const ResponseGeneratingSkeleton = ({ label }: { label: string }) => (
  <div data-slot="ai-response-skeleton" className="space-y-3 py-1" aria-busy="true">
    <div className="h-2.5 w-4/5 animate-pulse rounded-full bg-foreground/[0.08] dark:bg-white/10" />
    <div className="h-2.5 w-3/5 animate-pulse rounded-full bg-foreground/[0.06] dark:bg-white/[0.08]" />
    <div className="h-2.5 w-2/5 animate-pulse rounded-full bg-foreground/[0.05] dark:bg-white/[0.06]" />
    <p className="m-0 pt-1 text-xs text-muted-foreground">{label}</p>
  </div>
);

const ToolStatusGlyph = ({ status }: { status: AiResponseTool["status"] }) => {
  if (status === "running") {
    return (
      <span aria-hidden="true" className="relative inline-flex size-3 items-center justify-center">
        <span className="absolute size-2.5 animate-ping rounded-full bg-foreground/25 motion-reduce:hidden" />
        <span className="relative size-1.5 rounded-full bg-foreground" />
      </span>
    );
  }
  if (status === "error") return <AlertCircle className="size-3.5 shrink-0 text-destructive" />;
  return (
    <span
      aria-hidden="true"
      className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-emerald-500/12 text-emerald-600 dark:bg-emerald-500/18 dark:text-emerald-400"
    >
      <Check className="size-2.5 stroke-[2.5]" />
    </span>
  );
};

const ToolListRow = ({ tool }: { tool: AiResponseTool }) => (
  <li
    className={cn(
      "flex items-center justify-between gap-3 rounded-xl border border-solid px-3 py-2 text-xs",
      tool.status === "error"
        ? "border-destructive/35 bg-destructive/[0.06] dark:border-destructive/50 dark:bg-destructive/12"
        : "border-border/80 bg-muted/30 dark:border-white/10 dark:bg-white/[0.03]",
    )}
  >
    <div className="flex min-w-0 items-center gap-2">
      <ToolStatusGlyph status={tool.status} />
      <span className="truncate font-mono text-[12px] font-medium text-foreground">
        {tool.name}
      </span>
      {tool.detail && <span className="truncate text-muted-foreground">· {tool.detail}</span>}
    </div>
    {tool.duration && (
      <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
        {tool.duration}
      </span>
    )}
  </li>
);

const ToolsAnimatedList = ({
  open,
  reduced,
  tools,
}: {
  open: boolean;
  reduced: boolean | null;
  tools: AiResponseTool[];
}) => (
  <AnimatePresence initial={false}>
    {open && (
      <motion.ul
        initial={reduced ? false : { opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
        transition={reduced ? { duration: 0 } : AI_RESPONSE_COLLAPSE_TRANSITION}
        className="m-0 mt-2 list-none space-y-1.5 overflow-hidden p-0"
      >
        {tools.map((tool) => (
          <ToolListRow key={tool.id} tool={tool} />
        ))}
      </motion.ul>
    )}
  </AnimatePresence>
);

const ResponseToolsPanel = ({
  tools,
  open,
  summary,
  onOpenChange,
  className,
}: {
  tools: AiResponseTool[];
  open: boolean;
  summary: (count: number) => string;
  onOpenChange: (open: boolean) => void;
  className?: string;
}) => {
  const reduced = useReducedMotion();
  if (tools.length === 0) return null;

  return (
    <div data-slot="ai-response-tools" className={cn("mt-3.5", className)}>
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={AI_RESPONSE_TRIGGER_BTN}
      >
        <Wrench aria-hidden="true" className="size-3 text-muted-foreground/85" />
        <span className="tabular-nums">{summary(tools.length)}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-(--ui-duration-fast)",
            open && "rotate-180",
          )}
        />
      </button>
      <ToolsAnimatedList open={open} reduced={reduced} tools={tools} />
    </div>
  );
};

const SourceCardRow = ({
  source,
  cleaned,
  index,
}: {
  source: AiResponseSource;
  cleaned: string;
  index: number;
}) => {
  const external = isExternalHref(cleaned);
  return (
    <li>
      <a
        href={cleaned}
        target={external ? "_blank" : undefined}
        rel={external ? "noopener noreferrer" : undefined}
        className={cn(
          "group flex flex-col gap-1.5 rounded-xl border border-solid border-border/80 bg-muted/25 p-3 text-left no-underline transition-colors hover:border-foreground/25 hover:bg-muted/55 dark:border-white/10 dark:bg-white/[0.03] dark:hover:border-white/20 dark:hover:bg-white/[0.06]",
          AI_RESPONSE_FOCUS_RING,
        )}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="flex min-w-0 items-center gap-1.5 text-xs font-medium text-foreground">
            <span className="inline-flex size-4 shrink-0 items-center justify-center rounded-full bg-background font-mono text-[10px] font-semibold text-foreground/75 ring-1 ring-inset ring-border/80 dark:bg-white/10 dark:ring-white/10">
              {index + 1}
            </span>
            <span className="truncate">{source.title}</span>
          </span>
          <ExternalLink
            aria-hidden="true"
            className="size-3 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground"
          />
        </div>
        {source.snippet && (
          <p className="m-0 line-clamp-1 text-[11.5px] leading-relaxed text-muted-foreground">
            {source.snippet}
          </p>
        )}
        <span className="truncate font-mono text-[10px] text-muted-foreground/80">
          {hostOf(cleaned)}
        </span>
      </a>
    </li>
  );
};

const SourcesAnimatedList = ({
  open,
  reduced,
  items,
}: {
  open: boolean;
  reduced: boolean | null;
  items: { source: AiResponseSource; cleaned: string }[];
}) => (
  <AnimatePresence initial={false}>
    {open && (
      <motion.ol
        initial={reduced ? false : { opacity: 0, height: 0 }}
        animate={{ opacity: 1, height: "auto" }}
        exit={reduced ? { opacity: 0 } : { opacity: 0, height: 0 }}
        transition={reduced ? { duration: 0 } : AI_RESPONSE_COLLAPSE_TRANSITION}
        className="m-0 mt-2.5 grid list-none gap-2 overflow-hidden p-0 sm:grid-cols-2"
      >
        {items.map((item, index) => (
          <SourceCardRow
            key={item.source.id}
            source={item.source}
            cleaned={item.cleaned}
            index={index}
          />
        ))}
      </motion.ol>
    )}
  </AnimatePresence>
);

const ResponseSourcesPanel = ({
  sources,
  open,
  summary,
  onOpenChange,
  className,
}: {
  sources: AiResponseSource[];
  open: boolean;
  summary: (count: number) => string;
  onOpenChange: (open: boolean) => void;
  className?: string;
}) => {
  const reduced = useReducedMotion();
  const validSources = sources
    .map((src) => ({ source: src, cleaned: safeHref(src.url) }))
    .filter((item): item is { source: AiResponseSource; cleaned: string } => Boolean(item.cleaned));

  if (validSources.length === 0) return null;

  return (
    <div
      data-slot="ai-response-sources"
      className={cn(
        "mt-4 border-t border-solid border-border/75 pt-3.5 dark:border-white/10",
        className,
      )}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => onOpenChange(!open)}
        className={AI_RESPONSE_TRIGGER_BTN}
      >
        <Link2 aria-hidden="true" className="size-3 text-muted-foreground/85" />
        <span className="tabular-nums">{summary(validSources.length)}</span>
        <ChevronDown
          aria-hidden="true"
          className={cn(
            "size-3.5 transition-transform duration-(--ui-duration-fast)",
            open && "rotate-180",
          )}
        />
      </button>
      <SourcesAnimatedList open={open} reduced={reduced} items={validSources} />
    </div>
  );
};
const ALLOWED_PROTOCOLS = new Set(["http:", "https:", "mailto:"]);

const hasControlChars = (value: string) => {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 31 || code === 127) return true;
  }
  return false;
};

const isRelativeHref = (value: string) =>
  value.startsWith("#") ||
  (value.startsWith("/") && !value.startsWith("//")) ||
  value.startsWith("./") ||
  value.startsWith("../");

/** 校验并净化 Markdown 链接地址，仅允许 http/https/mailto、页内锚点与站内相对路径 */
export const safeHref = (raw: string): string | null => {
  const trimmed = raw.trim();
  if (!trimmed || hasControlChars(trimmed)) return null;
  if (isRelativeHref(trimmed)) return trimmed;

  try {
    const parsed = new URL(trimmed);
    if (!ALLOWED_PROTOCOLS.has(parsed.protocol)) return null;
    if (parsed.username || parsed.password) return null;
    return parsed.href;
  } catch {
    return null;
  }
};

const isExternalHref = (href: string) => /^https?:\/\//i.test(href);

const hostOf = (href: string) => {
  try {
    return new URL(href).hostname.replace(/^www\./, "");
  } catch {
    return href;
  }
};

const copyTextToClipboard = async (text: string): Promise<boolean> => {
  if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // 降级到临时文本域复制
    }
  }
  if (typeof document === "undefined") return false;
  try {
    const area = document.createElement("textarea");
    area.value = text;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(area);
    return ok;
  } catch {
    return false;
  }
};
interface AiResponseContextValue {
  content: string;
  tools: AiResponseTool[];
  sources: AiResponseSource[];
  status: DataStatus;
  streaming: boolean;
  error?: ReactNode;
  onRetry?: () => void;
  loadingState?: ReactNode;
  emptyState?: ReactNode;
  errorState?: ReactNode;
  model: string;
  modelBadge?: string;
  timestamp?: string;
  toolsOpen: boolean;
  onToolsOpenChange: (open: boolean) => void;
  sourcesOpen: boolean;
  onSourcesOpenChange: (open: boolean) => void;
  feedback: AiResponseFeedback | null;
  onFeedbackChange?: (type: AiResponseFeedback) => void;
  onRegenerate?: () => void;
  onCopy?: (content: string) => void;
  labels: AiResponseLabels;
}

const ResponseCtx = createContext<AiResponseContextValue | null>(null);

export const useAiResponse = () => {
  const ctx = useContext(ResponseCtx);
  if (!ctx) throw new Error("AiResponse 子部件必须置于 <AiResponse> 内部使用");
  return ctx;
};

const OWN_KEYS = new Set(
  "data adapter status error onRetry loadingState emptyState errorState streaming variant size model modelBadge timestamp toolsOpen defaultToolsOpen onToolsOpenChange sourcesOpen defaultSourcesOpen onSourcesOpenChange feedback defaultFeedback onFeedbackChange onRegenerate onCopy labels className children".split(
    " ",
  ),
);

function stripAiResponseProps<TSource>(props: AiResponseProps<TSource>) {
  const rest: Record<string, unknown> = {};
  for (const [key, val] of Object.entries(props)) {
    if (!OWN_KEYS.has(key)) rest[key] = val;
  }
  return rest;
}

const resolveDotState = (status: DataStatus, streaming: boolean): ResponseDotState => {
  if (status === "error") return "error";
  if (status === "loading" || (status === "success" && streaming)) return "busy";
  return "idle";
};

const resolveHeaderStatusText = (
  status: DataStatus,
  streaming: boolean,
  labels: AiResponseLabels,
): string => {
  if (status === "loading") return labels.generating;
  if (status === "error") return labels.interrupted;
  if (status === "success" && streaming) return labels.streaming;
  return "";
};

export const AiResponseHeader = ({
  model,
  modelBadge,
  timestamp,
  className,
}: AiResponseHeaderProps) => {
  const ctx = useAiResponse();
  const statusText = resolveHeaderStatusText(ctx.status, ctx.streaming, ctx.labels);
  const badge = modelBadge ?? ctx.modelBadge;
  const time = timestamp ?? ctx.timestamp;

  return (
    <div
      data-slot="ai-response-header"
      className={cn("mb-3 flex items-center justify-between gap-2 select-none", className)}
    >
      <div className="flex min-w-0 items-center gap-2">
        <ResponseStatusDot state={resolveDotState(ctx.status, ctx.streaming)} />
        <span className="truncate text-[13px] font-medium tracking-tight text-foreground">
          {model ?? ctx.model}
        </span>
        {badge && (
          <span className="shrink-0 rounded-md bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground dark:bg-white/[0.07]">
            {badge}
          </span>
        )}
      </div>
      <div className="flex shrink-0 items-center gap-2 text-xs text-muted-foreground">
        {statusText && <span>{statusText}</span>}
        {time && <span className="font-mono text-[11px] tabular-nums">{time}</span>}
      </div>
    </div>
  );
};

export const AiResponseContent = ({ className }: AiResponseContentProps) => {
  const ctx = useAiResponse();
  return (
    <DataState
      status={ctx.status}
      error={ctx.error}
      onRetry={ctx.onRetry}
      loadingState={
        ctx.loadingState ?? <ResponseGeneratingSkeleton label={ctx.labels.generating} />
      }
      emptyState={ctx.emptyState}
      errorState={ctx.errorState}
      labels={ctx.labels}
      className={className}
    >
      <div data-slot="ai-response-content" aria-live="polite" className={className}>
        <MarkdownStreamView
          content={ctx.content}
          streaming={ctx.streaming}
          copyCodeLabel={ctx.labels.copyCode}
        />
      </div>
    </DataState>
  );
};

export const AiResponseToolsSummary = ({ className }: AiResponseToolsSummaryProps) => {
  const ctx = useAiResponse();
  if (ctx.status !== "success") return null;
  return (
    <ResponseToolsPanel
      tools={ctx.tools}
      open={ctx.toolsOpen}
      summary={ctx.labels.toolsSummary}
      onOpenChange={ctx.onToolsOpenChange}
      className={className}
    />
  );
};

export const AiResponseSources = ({ className }: AiResponseSourcesProps) => {
  const ctx = useAiResponse();
  if (ctx.status !== "success") return null;
  return (
    <ResponseSourcesPanel
      sources={ctx.sources}
      open={ctx.sourcesOpen}
      summary={ctx.labels.sourcesSummary}
      onOpenChange={ctx.onSourcesOpenChange}
      className={className}
    />
  );
};

export const AiResponseActions = ({ className }: AiResponseActionsProps) => {
  const ctx = useAiResponse();
  if (ctx.status !== "success" || ctx.streaming || !ctx.content.trim()) return null;
  return (
    <ResponseActionBar
      content={ctx.content}
      labels={ctx.labels}
      feedback={ctx.feedback}
      onFeedbackChange={ctx.onFeedbackChange}
      onRegenerate={ctx.onRegenerate}
      onCopy={ctx.onCopy}
      className={className}
    />
  );
};

function useControlledToggle(
  controlled: boolean | undefined,
  defaultValue: boolean,
  onChange?: (open: boolean) => void,
) {
  const [inner, setInner] = useState(defaultValue);
  const setOpen = useCallback(
    (next: boolean) => {
      if (controlled === undefined) setInner(next);
      onChange?.(next);
    },
    [controlled, onChange],
  );
  return [controlled ?? inner, setOpen] as const;
}

function useFeedbackControl(
  props: Pick<AiResponseBaseProps, "feedback" | "defaultFeedback" | "onFeedbackChange">,
) {
  const [inner, setInner] = useState<AiResponseFeedback | null>(props.defaultFeedback ?? null);
  const feedback = props.feedback !== undefined ? props.feedback : inner;
  const onFeedbackChange = props.onFeedbackChange
    ? (next: AiResponseFeedback) => {
        if (props.feedback === undefined) setInner(next);
        props.onFeedbackChange?.(next);
      }
    : undefined;
  return { feedback, onFeedbackChange };
}

const isResponseEmpty = (data: AiResponseData | undefined) =>
  !data || (!data.content.trim() && !data.tools?.length && !data.sources?.length);

function useAiResponseController<TSource>(props: AiResponseProps<TSource>): AiResponseContextValue {
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, isResponseEmpty(adapted));
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_RESPONSE_LABELS, ...props.labels }),
    [props.labels],
  );
  const [toolsOpen, onToolsOpenChange] = useControlledToggle(
    props.toolsOpen,
    props.defaultToolsOpen ?? false,
    props.onToolsOpenChange,
  );
  const [sourcesOpen, onSourcesOpenChange] = useControlledToggle(
    props.sourcesOpen,
    props.defaultSourcesOpen ?? false,
    props.onSourcesOpenChange,
  );
  const { feedback, onFeedbackChange } = useFeedbackControl(props);

  return {
    content: adapted?.content ?? "",
    tools: adapted?.tools ?? [],
    sources: adapted?.sources ?? [],
    status,
    streaming: Boolean(props.streaming),
    error: props.error,
    onRetry: props.onRetry,
    loadingState: props.loadingState,
    emptyState: props.emptyState,
    errorState: props.errorState,
    model: props.model ?? labels.assistant,
    modelBadge: props.modelBadge,
    timestamp: props.timestamp,
    toolsOpen,
    onToolsOpenChange,
    sourcesOpen,
    onSourcesOpenChange,
    feedback,
    onFeedbackChange,
    onRegenerate: props.onRegenerate,
    onCopy: props.onCopy,
    labels,
  };
}

export function AiResponse<TSource = AiResponseData>(props: AiResponseProps<TSource>) {
  const variant = props.variant ?? "card";
  const size = props.size ?? "md";
  const ctxValue = useAiResponseController(props);

  return (
    <ResponseCtx.Provider value={ctxValue}>
      <article
        {...stripAiResponseProps(props)}
        aria-busy={ctxValue.status === "loading" || undefined}
        data-slot="ai-response"
        data-status={ctxValue.status}
        data-variant={variant}
        className={cn(
          "w-full font-sans text-card-foreground",
          AI_RESPONSE_SHELL_VARIANT[variant],
          variant !== "ghost" && AI_RESPONSE_SHELL_PADDING[size],
          props.className,
        )}
      >
        {props.children ?? (
          <>
            <AiResponseHeader />
            <AiResponseContent />
            <AiResponseToolsSummary />
            <AiResponseSources />
            <AiResponseActions />
          </>
        )}
      </article>
    </ResponseCtx.Provider>
  );
}
