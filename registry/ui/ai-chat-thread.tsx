// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatThread：去 AI 味的 C 端编辑式对话消息流，
 * 消息由使用者经 data 提供（可经 adapter 转换），采用柔和用户胶囊、画布直排正文、
 * 合并式轻声过程披露、交互来源核验与清爽追问输入条。
 */

import { AiLoadingState } from "@/components/ui/ai-loading-state";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { ThinkingOrb } from "@/components/ui/thinking-orb";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowUp,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  FileText,
  Globe,
  RefreshCw,
  Square,
  ThumbsDown,
  ThumbsUp,
} from "lucide-react";
import { type ComponentProps, type FormEvent, useEffect, useMemo, useRef, useState } from "react";

export const chatThreadVariants = cva("relative flex w-full flex-col text-card-foreground", {
  variants: {
    variant: {
      card: "gap-6 rounded-[24px] border border-solid border-border/85 bg-card p-6 shadow-md dark:border-white/10",
      seamless: "gap-6 bg-transparent p-0",
      compact:
        "gap-4 rounded-2xl border border-solid border-border/85 bg-card p-4 shadow-xs dark:border-white/10",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const CHAT_ACTION_BTN =
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

export const DEFAULT_AI_CHAT_THREAD_LABELS: AiChatThreadLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有对话",
  messages: "对话消息",
  placeholder: "继续聊聊，或补充你的偏好…",
  send: "发送追问",
  stop: "停止生成",
  copy: "复制回复",
  copied: "已复制回复",
  regenerate: "重新生成",
  voteUp: "赞同回复",
  voteDown: "改进回复",
  prevVariant: "上一版本回复",
  nextVariant: "下一版本回复",
  variantPosition: (index, count) => `${index} / ${count}`,
  generating: "生成中",
  processing: "正在整理思路与资料",
  thought: (duration) => `已思考 ${duration}`,
  sources: (count) => `参考 ${count} 处来源`,
  searched: (query) => `检索「${query}」`,
  citations: "参考来源",
  openSource: (label) => `打开 ${label}`,
  tableCorner: "项目",
};
export type AiChatThreadVariant = "card" | "seamless" | "compact";

export interface AiChatThinkingStep {
  title: string;
  detail: string;
}

export interface AiChatThinking {
  duration: string;
  defaultOpen?: boolean;
  steps: AiChatThinkingStep[];
}

export interface AiChatWebSearch {
  query: string;
  resultsCount: number;
  duration: string;
}

export interface AiChatCitation {
  monogram: string;
  label: string;
  href?: string;
  /** 可选来源摘要，点击来源胶囊时展开核验 */
  snippet?: string;
}

export interface AiChatAttachment {
  title: string;
  subtitle: string;
  meta?: string;
}

export interface AiChatTable {
  headers: string[];
  rows: string[][];
}

export interface AiChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  /** 消息上方居中水平分隔提示（如 "今天" / "新话题"） */
  divider?: string;
  /** 可折叠过程轨迹（默认收起，与 webSearch 合并为单行入口） */
  thinking?: AiChatThinking;
  /** 联网检索摘要 */
  webSearch?: AiChatWebSearch;
  /** 来源核验胶囊列表 */
  citations?: AiChatCitation[];
  /** 内嵌结构化对比/清单表格 */
  table?: AiChatTable;
  /** 可选交付物摘要卡（如行程清单、方案草稿） */
  attachment?: AiChatAttachment;
  /** 助手消息可选多版本分支内容 */
  variants?: string[];
  /** 可选显式展示的助手/模型署名 */
  model?: string;
  timestamp?: string;
  /** 可选元信息读数 */
  meta?: string;
  /** 是否处于流式输出中 */
  streaming?: boolean;
}

/** 对话消息列表数据模型 */
export type AiChatThreadData = AiChatMessage[];

/** 消息反馈：赞同或改进 */
export type AiChatVote = "up" | "down";

/** 每条助手消息的反馈，键为消息 id */
export type AiChatFeedback = Record<string, AiChatVote>;

/** 每条助手消息当前展示的版本下标，键为消息 id */
export type AiChatActiveVariants = Record<string, number>;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiChatThreadLabels extends DataStateLabels {
  messages: string;
  placeholder: string;
  send: string;
  stop: string;
  copy: string;
  copied: string;
  regenerate: string;
  voteUp: string;
  voteDown: string;
  prevVariant: string;
  nextVariant: string;
  variantPosition: (index: number, count: number) => string;
  generating: string;
  processing: string;
  thought: (duration: string) => string;
  sources: (count: number) => string;
  searched: (query: string) => string;
  citations: string;
  openSource: (label: string) => string;
  tableCorner: string;
}

export interface AiChatThreadBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onCopy">, DataStatusProps {
  /** 容器视觉变体：标准卡片（card）、无框画布（seamless）或紧凑侧栏（compact） */
  variant?: AiChatThreadVariant;
  /** 是否显示消息时间戳，默认 false */
  showTimestamps?: boolean;
  /** 底部情境化快捷追问建议词；提供 onSend 或 onFollowUp 时渲染 */
  followUps?: string[];
  /** 是否显示底部追问输入条，默认 true；同时需要提供 onSend */
  showComposer?: boolean;
  /** 可选在输入框内轻声展示的当前模型标签 */
  modelName?: string;
  /** 可选在输入框内展示的思考深度标签 */
  effortLabel?: string;
  /** 是否在右侧边缘显示多轮对话检查点刻度，默认 false */
  showCheckpoints?: boolean;
  /** 可选底部单行提示文案 */
  footerNote?: string;
  /** 受控的消息反馈 */
  feedback?: AiChatFeedback;
  /** 非受控的初始消息反馈 */
  defaultFeedback?: AiChatFeedback;
  /** 反馈集合变化时触发 */
  onFeedbackChange?: (feedback: AiChatFeedback) => void;
  /** 受控的各消息当前版本下标 */
  activeVariants?: AiChatActiveVariants;
  /** 非受控的初始版本下标 */
  defaultActiveVariants?: AiChatActiveVariants;
  /** 切换助手消息版本时触发 */
  onActiveVariantsChange?: (activeVariants: AiChatActiveVariants) => void;
  /** 复制消息回调（组件内部同时写入剪贴板） */
  onCopy?: (content: string) => void;
  /** 点赞或点踩反馈回调 */
  onFeedback?: (messageId: string, vote: AiChatVote) => void;
  /** 点击追问建议回调 */
  onFollowUp?: (prompt: string) => void;
  /** 发送消息回调：提交输入框或点击追问建议时触发；组件不会自行追加消息，由使用者更新 data */
  onSend?: (prompt: string) => void;
  /** 重新生成指定助手消息；提供时渲染重新生成按钮 */
  onRegenerate?: (messageId: string) => void;
  /** 流式态点击停止生成按钮回调；未提供时停止按钮禁用 */
  onStop?: () => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiChatThreadLabels>;
}

export type AiChatThreadProps<TSource = AiChatThreadData> = AiChatThreadBaseProps &
  DataSourceProps<AiChatThreadData, TSource>;
const COMPOSER_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const ComposerActionBtn = ({
  streaming,
  disabled,
  labels,
}: {
  streaming: boolean;
  disabled: boolean;
  labels: AiChatThreadLabels;
}) => (
  <button
    type="submit"
    disabled={disabled}
    aria-label={streaming ? labels.stop : labels.send}
    className={cn(
      "inline-flex size-8 shrink-0 cursor-pointer items-center justify-center rounded-full border-0 bg-foreground text-background transition-opacity disabled:cursor-not-allowed disabled:bg-muted disabled:text-muted-foreground",
      COMPOSER_FOCUS_RING,
    )}
  >
    {streaming ? (
      <Square aria-hidden="true" className="size-3 fill-current" />
    ) : (
      <ArrowUp aria-hidden="true" className="size-4" />
    )}
  </button>
);

interface ChatFollowUpComposerProps {
  labels: AiChatThreadLabels;
  streaming: boolean;
  modelName?: string;
  effortLabel?: string;
  footerNote?: string;
  onSubmit?: (value: string) => void;
  onStop?: () => void;
}

const ChatFollowUpComposer = (p: ChatFollowUpComposerProps) => {
  const [draft, setDraft] = useState("");
  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (p.streaming) {
      p.onStop?.();
      return;
    }
    const trimmed = draft.trim();
    if (!trimmed || !p.onSubmit) return;
    p.onSubmit(trimmed);
    setDraft("");
  };
  const actionDisabled = p.streaming ? !p.onStop : !p.onSubmit || !draft.trim();

  return (
    <div data-slot="ai-chat-composer" className="flex flex-col gap-1.5 pt-1">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 rounded-2xl border border-solid border-border/90 bg-background py-1.5 pr-1.5 pl-4 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] transition-colors focus-within:border-foreground/30 dark:border-white/12 dark:bg-white/[0.03]"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={p.labels.placeholder}
          aria-label={p.labels.placeholder}
          className="h-8 min-w-0 flex-1 border-0 bg-transparent font-sans text-[13.5px] text-foreground placeholder:text-muted-foreground/75 outline-none"
        />
        {p.modelName && (
          <span className="hidden shrink-0 items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5 text-[11px] text-muted-foreground sm:inline-flex dark:bg-white/[0.06]">
            <span>{p.modelName}</span>
            {p.effortLabel && <span>· {p.effortLabel}</span>}
          </span>
        )}
        <ComposerActionBtn streaming={p.streaming} disabled={actionDisabled} labels={p.labels} />
      </form>
      {p.footerNote && (
        <p className="m-0 px-1 text-center text-[11px] text-muted-foreground">{p.footerNote}</p>
      )}
    </div>
  );
};
const renderInlineBold = (line: string) =>
  line.split(/(\*\*[^*]+\*\*)/g).map((seg, i) =>
    seg.startsWith("**") && seg.endsWith("**") ? (
      <strong key={i} className="font-semibold text-foreground">
        {seg.slice(2, -2)}
      </strong>
    ) : (
      <span key={i}>{seg}</span>
    ),
  );

const AssistantProse = ({ text, streaming }: { text: string; streaming?: boolean }) => {
  const paragraphs = text.split("\n\n");
  return (
    <div className="flex flex-col gap-2.5 text-[14.5px] leading-[1.78] text-foreground/92">
      {paragraphs.map((para, pIdx) => {
        const isLast = pIdx === paragraphs.length - 1;
        return (
          <p key={pIdx} className="m-0 whitespace-pre-line">
            {renderInlineBold(para)}
            {streaming && isLast && (
              <span
                aria-hidden="true"
                className="ml-1 inline-block h-4 w-[2px] translate-y-0.5 animate-pulse rounded-full bg-foreground/75 align-baseline"
              />
            )}
          </p>
        );
      })}
    </div>
  );
};

const VariantPager = ({
  idx,
  count,
  labels,
  onPrev,
  onNext,
}: {
  idx: number;
  count: number;
  labels: AiChatThreadLabels;
  onPrev: () => void;
  onNext: () => void;
}) =>
  count > 1 ? (
    <div className="inline-flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
      <button
        type="button"
        aria-label={labels.prevVariant}
        onClick={onPrev}
        className={CHAT_ACTION_BTN}
      >
        <ChevronLeft className="size-3.5" />
      </button>
      <span className="px-1">{labels.variantPosition(idx + 1, count)}</span>
      <button
        type="button"
        aria-label={labels.nextVariant}
        onClick={onNext}
        className={CHAT_ACTION_BTN}
      >
        <ChevronRight className="size-3.5" />
      </button>
    </div>
  ) : null;

const VoteButtons = ({
  vote,
  labels,
  onVote,
}: {
  vote: AiChatVote | null;
  labels: AiChatThreadLabels;
  onVote: (v: AiChatVote) => void;
}) => (
  <>
    <button
      type="button"
      aria-label={labels.voteUp}
      aria-pressed={vote === "up"}
      onClick={() => onVote("up")}
      className={cn(CHAT_ACTION_BTN, vote === "up" && "bg-success/10 text-success")}
    >
      <ThumbsUp className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label={labels.voteDown}
      aria-pressed={vote === "down"}
      onClick={() => onVote("down")}
      className={cn(CHAT_ACTION_BTN, vote === "down" && "bg-destructive/10 text-destructive")}
    >
      <ThumbsDown className="size-3.5" />
    </button>
  </>
);

const useCopyTimer = (text: string, onCopy: () => void) => {
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );
  const handleCopy = () => {
    navigator.clipboard?.writeText(text).catch(() => {});
    onCopy();
    setCopied(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      setCopied(false);
    }, 1200);
  };
  return { copied, handleCopy };
};

interface MessageActionsProps {
  text: string;
  variantIdx: number;
  variantCount: number;
  vote: AiChatVote | null;
  labels: AiChatThreadLabels;
  onPrevVariant: () => void;
  onNextVariant: () => void;
  onRegenerate?: () => void;
  onCopy: () => void;
  onVote: (v: AiChatVote) => void;
}

const MessageActions = (p: MessageActionsProps) => {
  const { copied, handleCopy } = useCopyTimer(p.text, p.onCopy);
  const { labels } = p;
  return (
    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          aria-label={copied ? labels.copied : labels.copy}
          onClick={handleCopy}
          className={CHAT_ACTION_BTN}
        >
          {copied ? <Check className="size-3.5 text-success" /> : <Copy className="size-3.5" />}
        </button>
        {p.onRegenerate && (
          <button
            type="button"
            aria-label={labels.regenerate}
            onClick={p.onRegenerate}
            className={CHAT_ACTION_BTN}
          >
            <RefreshCw className="size-3.5" />
          </button>
        )}
        <VoteButtons vote={p.vote} labels={labels} onVote={p.onVote} />
      </div>
      <VariantPager
        idx={p.variantIdx}
        count={p.variantCount}
        labels={labels}
        onPrev={p.onPrevVariant}
        onNext={p.onNextVariant}
      />
    </div>
  );
};

const showMetaLine = (msg: AiChatMessage, showTimestamps: boolean) =>
  Boolean(msg.model || msg.streaming || msg.meta || (showTimestamps && msg.timestamp));

const AssistantMetaHeader = ({
  msg,
  showTimestamps,
  generatingLabel,
}: {
  msg: AiChatMessage;
  showTimestamps: boolean;
  generatingLabel: string;
}) => {
  if (!showMetaLine(msg, showTimestamps)) return null;

  return (
    <div className="mb-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
      <div className="flex items-center gap-2">
        {msg.model && <span className="font-medium text-foreground/85">{msg.model}</span>}
        {msg.streaming && (
          <AiLoadingState
            size="sm"
            variant="inline"
            pattern="orbit"
            label={generatingLabel}
            showElapsed={false}
          />
        )}
      </div>
      <div className="flex items-center gap-2 font-mono text-[11px] tabular-nums">
        {msg.meta && <span>{msg.meta}</span>}
        {showTimestamps && msg.timestamp && <span>{msg.timestamp}</span>}
      </div>
    </div>
  );
};

const FollowUpBar = ({ items, onPick }: { items: string[]; onPick: (p: string) => void }) =>
  items.length > 0 ? (
    <div className="flex flex-wrap items-center gap-2">
      {items.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onPick(item)}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/80 bg-background/70 px-3.5 font-sans text-xs text-foreground/80 transition-colors hover:border-foreground/25 hover:bg-secondary/65 hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]"
        >
          <span>{item}</span>
          <ArrowUpRight aria-hidden="true" className="size-3 text-muted-foreground" />
        </button>
      ))}
    </div>
  ) : null;

const UserBubble = ({
  content,
  timestamp,
  showTimestamps,
}: {
  content: string;
  timestamp?: string;
  showTimestamps: boolean;
}) => (
  <div className="flex flex-col items-end gap-1">
    <div className="max-w-[78%] rounded-[20px] rounded-br-[6px] bg-secondary/85 px-4 py-2.5 text-[14px] leading-[1.6] text-foreground dark:bg-white/[0.09]">
      {content}
    </div>
    {showTimestamps && timestamp && (
      <span className="pr-1 font-mono text-[11px] text-muted-foreground tabular-nums">
        {timestamp}
      </span>
    )}
  </div>
);
const FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const ChatDivider = ({ label }: { label: string }) => (
  <div className="my-1 flex items-center gap-3 text-[11px] text-muted-foreground">
    <span aria-hidden="true" className="h-px flex-1 bg-border/75 dark:bg-white/[0.08]" />
    <span className="shrink-0">{label}</span>
    <span aria-hidden="true" className="h-px flex-1 bg-border/75 dark:bg-white/[0.08]" />
  </div>
);

const buildProcessSummary = (
  labels: AiChatThreadLabels,
  thinking?: AiChatThinking,
  webSearch?: AiChatWebSearch,
  streaming?: boolean,
) => {
  if (streaming) return labels.processing;
  const parts: string[] = [];
  if (thinking) parts.push(labels.thought(thinking.duration));
  if (webSearch) parts.push(labels.sources(webSearch.resultsCount));
  return parts.join(" · ");
};

const ProcessTimelineBody = ({
  labels,
  thinking,
  webSearch,
}: {
  labels: AiChatThreadLabels;
  thinking?: AiChatThinking;
  webSearch?: AiChatWebSearch;
}) => (
  <div className="mt-2 ml-[8.5px] flex flex-col gap-2.5 border-l border-solid border-border/80 pl-4 dark:border-white/10">
    {thinking?.steps.map((step) => (
      <div key={step.title} className="flex flex-col gap-0.5">
        <span className="text-xs font-medium text-foreground/80">{step.title}</span>
        <p className="m-0 text-xs leading-relaxed text-muted-foreground">{step.detail}</p>
      </div>
    ))}
    {webSearch && (
      <div
        data-slot="ai-chat-web-search"
        className="inline-flex w-fit items-center gap-1.5 rounded-md bg-muted/65 px-2 py-1 text-[11px] text-muted-foreground dark:bg-white/[0.05]"
      >
        <Globe aria-hidden="true" className="size-3 shrink-0" />
        <span>{labels.searched(webSearch.query)}</span>
        <span className="font-mono tabular-nums">· {webSearch.duration}</span>
      </div>
    )}
  </div>
);

const ProcessOrb = ({ streaming }: { streaming: boolean }) => (
  <span aria-hidden="true" className="inline-flex shrink-0 items-center justify-center">
    <ThinkingOrb
      size={18}
      variant="minimal"
      state={streaming ? "working" : "breathing"}
      speed={streaming ? 1.15 : 0.45}
      paused={!streaming}
    />
  </span>
);

const ChatProcessDisclosure = ({
  labels,
  thinking,
  webSearch,
  streaming,
}: {
  labels: AiChatThreadLabels;
  thinking?: AiChatThinking;
  webSearch?: AiChatWebSearch;
  streaming?: boolean;
}) => {
  const [open, setOpen] = useState(thinking?.defaultOpen ?? false);
  const summary = buildProcessSummary(labels, thinking, webSearch, streaming);
  const hasDetails = Boolean(thinking?.steps.length || webSearch);

  return (
    <div data-slot="ai-chat-thinking" className="mb-2.5 flex flex-col">
      <button
        type="button"
        aria-expanded={open}
        disabled={!hasDetails}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "inline-flex w-fit cursor-pointer items-center gap-1.5 rounded-md border-0 bg-transparent px-0 py-0.5 text-xs font-medium text-muted-foreground transition-colors hover:text-foreground disabled:cursor-default",
          FOCUS_RING,
        )}
      >
        <ProcessOrb streaming={Boolean(streaming)} />
        <span>{summary}</span>
        {hasDetails && (
          <ChevronDown
            aria-hidden="true"
            className={cn(
              "size-3.5 transition-transform duration-(--ui-duration-normal)",
              open && "rotate-180",
            )}
          />
        )}
      </button>
      {open && hasDetails && (
        <ProcessTimelineBody labels={labels} thinking={thinking} webSearch={webSearch} />
      )}
    </div>
  );
};

const ChatAttachmentCard = ({ attachment }: { attachment: AiChatAttachment }) => (
  <div className="mt-3.5 flex items-center justify-between gap-3 rounded-xl border border-solid border-border/85 bg-muted/35 px-3.5 py-2.5 transition-colors hover:bg-muted/55 dark:border-white/10 dark:bg-white/[0.03]">
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-solid border-border/80 bg-background text-foreground/75 dark:border-white/10 dark:bg-white/[0.06]">
        <FileText aria-hidden="true" className="size-3.5" />
      </span>
      <div className="min-w-0">
        <div className="truncate text-[13px] font-medium text-foreground">{attachment.title}</div>
        <div className="truncate text-[11.5px] text-muted-foreground">{attachment.subtitle}</div>
      </div>
    </div>
    {attachment.meta && (
      <span className="shrink-0 rounded-full bg-background px-2 py-0.5 text-[11px] font-medium text-muted-foreground ring-1 ring-inset ring-border/80 dark:bg-white/[0.06] dark:ring-white/10">
        {attachment.meta}
      </span>
    )}
  </div>
);

const toSafeExternalUrl = (raw?: string): string | undefined => {
  if (!raw) return undefined;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.href : undefined;
  } catch {
    return undefined;
  }
};

const CitationPill = ({
  item,
  active,
  onToggle,
}: {
  item: AiChatCitation;
  active: boolean;
  onToggle: () => void;
}) => {
  const safeHref = toSafeExternalUrl(item.href);
  const pillCls = cn(
    "inline-flex h-6 cursor-pointer items-center gap-1.5 rounded-full border border-solid pr-2.5 pl-1 text-[11px] font-medium transition-colors duration-(--ui-duration-fast)",
    FOCUS_RING,
    active
      ? "border-foreground/25 bg-secondary text-foreground dark:border-white/22 dark:bg-white/12"
      : "border-border/80 bg-muted/50 text-muted-foreground hover:border-foreground/20 hover:text-foreground dark:border-white/10 dark:bg-white/[0.04]",
  );
  const inner = (
    <>
      <span
        aria-hidden="true"
        className="inline-flex size-4 items-center justify-center rounded-full bg-background text-[10px] font-semibold text-foreground/75 dark:bg-white/10"
      >
        {item.monogram}
      </span>
      <span>{item.label}</span>
    </>
  );

  if (item.snippet) {
    return (
      <button type="button" aria-pressed={active} onClick={onToggle} className={pillCls}>
        {inner}
      </button>
    );
  }
  return safeHref ? (
    <a href={safeHref} target="_blank" rel="noopener noreferrer" className={pillCls}>
      {inner}
    </a>
  ) : (
    <span className={pillCls}>{inner}</span>
  );
};

const ChatCitationsRow = ({
  citations,
  labels,
}: {
  citations: AiChatCitation[];
  labels: AiChatThreadLabels;
}) => {
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const activeItem = citations.find((c) => c.label === activeLabel && c.snippet);
  const activeHref = toSafeExternalUrl(activeItem?.href);

  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[11px] text-muted-foreground">{labels.citations}</span>
        {citations.map((item) => (
          <CitationPill
            key={item.label}
            item={item}
            active={activeLabel === item.label}
            onToggle={() => setActiveLabel((prev) => (prev === item.label ? null : item.label))}
          />
        ))}
      </div>
      {activeItem && (
        <div className="flex items-start justify-between gap-3 rounded-xl border border-solid border-border/80 bg-muted/40 px-3 py-2 text-xs leading-relaxed text-muted-foreground dark:border-white/10 dark:bg-white/[0.04]">
          <p className="m-0">
            <span className="mr-1.5 font-medium text-foreground">{activeItem.label}</span>
            {activeItem.snippet}
          </p>
          {activeHref && (
            <a
              href={activeHref}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={labels.openSource(activeItem.label)}
              className="mt-0.5 shrink-0 text-muted-foreground hover:text-foreground"
            >
              <ExternalLink aria-hidden="true" className="size-3.5" />
            </a>
          )}
        </div>
      )}
    </div>
  );
};

const ChatComparisonTable = ({
  table,
  cornerLabel,
}: {
  table: AiChatTable;
  cornerLabel: string;
}) => (
  <div className="mt-3.5 overflow-hidden rounded-xl border border-solid border-border/85 bg-muted/20 dark:border-white/10 dark:bg-white/[0.02]">
    <table className="w-full border-collapse text-left text-xs">
      <thead>
        <tr className="border-b border-solid border-border/80 bg-muted/45 dark:border-white/10 dark:bg-white/[0.03]">
          {table.headers.map((header, idx) => (
            <th key={idx} scope="col" className="px-3.5 py-2.5 font-medium text-muted-foreground">
              {header || <span className="sr-only">{cornerLabel}</span>}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map((row, rIdx) => (
          <tr
            key={rIdx}
            className="border-b border-solid border-border/65 last:border-b-0 dark:border-white/[0.07]"
          >
            {row.map((cell, cIdx) => (
              <td
                key={cIdx}
                className={cn(
                  "px-3.5 py-2.5 leading-relaxed",
                  cIdx === 0
                    ? "font-medium whitespace-nowrap text-foreground"
                    : "text-foreground/85",
                )}
              >
                {cell}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const ChatCheckpointsRail = ({ count, activeIndex }: { count: number; activeIndex: number }) => {
  if (count <= 1) return null;
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-2.5 hidden -translate-y-1/2 flex-col items-end gap-1.5 sm:flex"
    >
      {Array.from({ length: count }, (_, idx) => (
        <span
          key={idx}
          className={cn(
            "h-[2px] rounded-full transition-all",
            idx === activeIndex ? "w-3.5 bg-foreground" : "w-2 bg-foreground/20 dark:bg-white/20",
          )}
        />
      ))}
    </div>
  );
};
function useChatThreadState(props: AiChatThreadBaseProps) {
  const [innerVariants, setInnerVariants] = useState<AiChatActiveVariants>(
    props.defaultActiveVariants ?? {},
  );
  const [innerFeedback, setInnerFeedback] = useState<AiChatFeedback>(props.defaultFeedback ?? {});
  const variants = props.activeVariants ?? innerVariants;
  const feedback = props.feedback ?? innerFeedback;

  const setVariant = (id: string, next: number) => {
    const updated = { ...variants, [id]: next };
    if (props.activeVariants === undefined) setInnerVariants(updated);
    props.onActiveVariantsChange?.(updated);
  };
  const handleVote = (id: string, vote: AiChatVote) => {
    const updated = { ...feedback, [id]: vote };
    if (props.feedback === undefined) setInnerFeedback(updated);
    props.onFeedbackChange?.(updated);
    props.onFeedback?.(id, vote);
  };
  const handleFollowUp = (prompt: string) => {
    props.onFollowUp?.(prompt);
    props.onSend?.(prompt);
  };

  return { variants, feedback, setVariant, handleVote, handleFollowUp };
}

function nativeThreadDivProps<TSource>(props: AiChatThreadProps<TSource>) {
  const {
    data: _d,
    adapter: _a,
    status: _s,
    error: _e,
    onRetry: _or,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    showTimestamps: _st,
    followUps: _fu,
    showComposer: _sc,
    modelName: _mn,
    effortLabel: _el,
    showCheckpoints: _scp,
    footerNote: _fn,
    feedback: _fb,
    defaultFeedback: _dfb,
    onFeedbackChange: _ofbc,
    activeVariants: _av,
    defaultActiveVariants: _dav,
    onActiveVariantsChange: _oavc,
    onCopy: _oc,
    onFeedback: _ofb,
    onFollowUp: _ofu,
    onSend: _os,
    onRegenerate: _oreg,
    onStop: _ost,
    labels: _lb,
    className: _cls,
    ...rest
  } = props;
  return rest;
}
const EMPTY_MESSAGES: AiChatMessage[] = [];
const EMPTY_FOLLOWUPS: string[] = [];

interface AssistantBubbleProps {
  msg: AiChatMessage;
  variantIdx: number;
  vote: AiChatVote | null;
  showTimestamps: boolean;
  labels: AiChatThreadLabels;
  onSetVariant: (next: number) => void;
  onRegenerate?: () => void;
  onCopy: (text: string) => void;
  onVote: (v: AiChatVote) => void;
}

const AssistantHeaderBlock = ({
  msg,
  showTimestamps,
  labels,
}: {
  msg: AiChatMessage;
  showTimestamps: boolean;
  labels: AiChatThreadLabels;
}) =>
  msg.thinking || msg.webSearch ? (
    <ChatProcessDisclosure
      labels={labels}
      thinking={msg.thinking}
      webSearch={msg.webSearch}
      streaming={msg.streaming}
    />
  ) : (
    <AssistantMetaHeader
      msg={msg}
      showTimestamps={showTimestamps}
      generatingLabel={labels.generating}
    />
  );

const AssistantAttachments = ({
  msg,
  labels,
}: {
  msg: AiChatMessage;
  labels: AiChatThreadLabels;
}) => (
  <>
    {msg.table && <ChatComparisonTable table={msg.table} cornerLabel={labels.tableCorner} />}
    {msg.attachment && <ChatAttachmentCard attachment={msg.attachment} />}
    {msg.citations && msg.citations.length > 0 && (
      <ChatCitationsRow citations={msg.citations} labels={labels} />
    )}
  </>
);

const AssistantBubble = (p: AssistantBubbleProps) => {
  const variants = p.msg.variants?.length ? p.msg.variants : [p.msg.content];
  const idx = ((p.variantIdx % variants.length) + variants.length) % variants.length;
  const activeText = variants[idx] ?? p.msg.content;

  return (
    <div className="flex flex-col">
      <AssistantHeaderBlock msg={p.msg} showTimestamps={p.showTimestamps} labels={p.labels} />
      <AssistantProse text={activeText} streaming={p.msg.streaming} />
      <AssistantAttachments msg={p.msg} labels={p.labels} />
      {!p.msg.streaming && (
        <MessageActions
          text={activeText}
          variantIdx={idx}
          variantCount={variants.length}
          vote={p.vote}
          labels={p.labels}
          onPrevVariant={() => p.onSetVariant(idx - 1)}
          onNextVariant={() => p.onSetVariant(idx + 1)}
          onRegenerate={p.onRegenerate}
          onCopy={() => p.onCopy(activeText)}
          onVote={p.onVote}
        />
      )}
    </div>
  );
};

interface ThreadListProps {
  messages: AiChatMessage[];
  variants: AiChatActiveVariants;
  votes: AiChatFeedback;
  showTimestamps: boolean;
  labels: AiChatThreadLabels;
  onSetVariant: (id: string, next: number) => void;
  onRegenerate?: (id: string) => void;
  onCopy: (text: string) => void;
  onVote: (id: string, v: AiChatVote) => void;
}

const ThreadMessageList = (p: ThreadListProps) => (
  <div
    data-slot="ai-chat-messages"
    aria-live="polite"
    aria-label={p.labels.messages}
    className="flex flex-col gap-5"
  >
    {p.messages.map((msg) => (
      <div key={msg.id} className="flex flex-col gap-3">
        {msg.divider && <ChatDivider label={msg.divider} />}
        {msg.role === "user" ? (
          <UserBubble
            content={msg.content}
            timestamp={msg.timestamp}
            showTimestamps={p.showTimestamps}
          />
        ) : (
          <AssistantBubble
            msg={msg}
            variantIdx={p.variants[msg.id] ?? 0}
            vote={p.votes[msg.id] ?? null}
            showTimestamps={p.showTimestamps}
            labels={p.labels}
            onSetVariant={(next) => p.onSetVariant(msg.id, next)}
            onRegenerate={p.onRegenerate ? () => p.onRegenerate!(msg.id) : undefined}
            onCopy={p.onCopy}
            onVote={(v) => p.onVote(msg.id, v)}
          />
        )}
      </div>
    ))}
  </div>
);

function ThreadFooter({
  props,
  labels,
  streaming,
  onFollowUp,
}: {
  props: AiChatThreadBaseProps;
  labels: AiChatThreadLabels;
  streaming: boolean;
  onFollowUp: (prompt: string) => void;
}) {
  const followUps = props.followUps ?? EMPTY_FOLLOWUPS;
  const showFollowUps = followUps.length > 0 && Boolean(props.onFollowUp || props.onSend);
  const showComposer =
    (props.showComposer ?? true) && Boolean(props.onSend || (streaming && props.onStop));
  return (
    <>
      {showFollowUps && <FollowUpBar items={followUps} onPick={onFollowUp} />}
      {showComposer && (
        <ChatFollowUpComposer
          labels={labels}
          streaming={streaming}
          modelName={props.modelName}
          effortLabel={props.effortLabel}
          footerNote={props.footerNote}
          onSubmit={props.onSend}
          onStop={props.onStop}
        />
      )}
    </>
  );
}

function ThreadBody({
  props,
  messages,
  state,
  labels,
}: {
  props: AiChatThreadBaseProps;
  messages: AiChatMessage[];
  state: ReturnType<typeof useChatThreadState>;
  labels: AiChatThreadLabels;
}) {
  return (
    <ThreadMessageList
      messages={messages}
      variants={state.variants}
      votes={state.feedback}
      showTimestamps={Boolean(props.showTimestamps)}
      labels={labels}
      onSetVariant={state.setVariant}
      onRegenerate={props.onRegenerate}
      onCopy={(text) => props.onCopy?.(text)}
      onVote={state.handleVote}
    />
  );
}

export function AiChatThread<TSource = AiChatThreadData>(props: AiChatThreadProps<TSource>) {
  const messages = useAdaptedData(props) ?? EMPTY_MESSAGES;
  const status = resolveDataStatus(props.status, messages.length === 0);
  const labels = useMemo(
    () => ({ ...DEFAULT_AI_CHAT_THREAD_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useChatThreadState(props);
  const variant = props.variant ?? "card";
  const isSuccess = status === "success";
  const streaming = isSuccess && messages.some((m) => m.streaming);
  const userTurns = isSuccess ? messages.filter((m) => m.role === "user").length : 0;

  return (
    <div
      {...nativeThreadDivProps(props)}
      data-slot="ai-chat-thread"
      data-variant={variant}
      className={cn(chatThreadVariants({ variant }), props.className)}
    >
      {props.showCheckpoints && (
        <ChatCheckpointsRail count={userTurns} activeIndex={userTurns - 1} />
      )}
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
      >
        <ThreadBody props={props} messages={messages} state={state} labels={labels} />
      </DataState>
      <ThreadFooter
        props={props}
        labels={labels}
        streaming={streaming}
        onFollowUp={state.handleFollowUp}
      />
    </div>
  );
}
