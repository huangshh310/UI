// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AiChatThread：去 AI 味的 C 端编辑式对话消息流，
 * 采用柔和用户胶囊、画布直排正文、合并式轻声过程披露、交互来源核验与清爽追问输入条。
 */

import { AiLoadingState } from "@/components/ui/ai-loading-state";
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
import { type FormEvent, useEffect, useRef, useState } from "react";

export const chatThreadVariants = cva("relative flex w-full flex-col text-card-foreground", {
  variants: {
    variant: {
      card: "gap-6 rounded-[24px] border border-solid border-border/85 bg-card p-6 shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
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
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent text-muted-foreground transition-colors hover:bg-secondary/80 hover:text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const CHAT_DEFAULT_MESSAGES: AiChatMessage[] = [
  {
    id: "m1",
    role: "user",
    content: "周末想去京都看红叶，两天一晚怎么安排比较松弛、不赶路？",
    timestamp: "09:41",
  },
  {
    id: "m2",
    role: "assistant",
    timestamp: "09:41",
    thinking: {
      duration: "3 秒",
      defaultOpen: false,
      steps: [
        {
          title: "按东西片区分天，减少跨城换乘",
          detail: "把东山与岚山拆开安排，每天只保留 2–3 个核心庭园，避免往返耗在交通上。",
        },
        {
          title: "错峰避开热门寺院人流",
          detail: "上午 8 点前进入岚山竹林与天龙寺，傍晚留给南禅寺与永观堂灯光夜枫。",
        },
      ],
    },
    webSearch: {
      query: "京都红叶 11 月末错峰步行路线",
      resultsCount: 3,
      duration: "1.2s",
    },
    content:
      "两天一晚最舒服的节奏是**「一天东山、一天岚山」**，把交通收敛在步行与短途电车里，中间留出喝咖啡和发呆的空档。\n\n周六午后落脚东山一带，顺着南禅寺水路阁一路散步到永观堂看夜枫；周日早起去岚山趁人少逛完天龙寺曹源池，午后在桂川河岸慢慢喝杯茶再返程。",
    table: {
      headers: ["时段", "推荐片区", "松弛建议"],
      rows: [
        ["周六 14:00", "南禅寺 · 水路阁", "免费庭园开阔，适合刚抵达时慢慢找状态"],
        ["周六 17:30", "永观堂夜枫", "提前 20 分钟排队入场，池水倒影最出片"],
        ["周日 08:00", "岚山 · 天龙寺", "避开十点后旅游团，逛完顺路去河岸咖啡馆"],
      ],
    },
    attachment: {
      title: "京都秋日两天慢游手账",
      subtitle: "含 6 处步行串联点位、避峰时段与备用雨天方案",
      meta: "已整理",
    },
    citations: [
      {
        monogram: "京",
        label: "京都观光协会",
        snippet: "11 月下旬至 12 月初为东山与岚山红叶见顷期，建议 08:30 前入园以避开客流高峰。",
      },
      {
        monogram: "岚",
        label: "岚山红叶实况",
        snippet: "天龙寺曹源池庭园 08:30 开放，清晨逆光柔和，红叶与岚山远景层次清晰。",
      },
      {
        monogram: "东",
        label: "东山慢行指南",
        snippet: "南禅寺步行至永观堂约 8 分钟，沿途白川疏水与町家茶屋密集，适合傍晚散步。",
      },
    ],
    variants: [
      "两天一晚最舒服的节奏是**「一天东山、一天岚山」**，把交通收敛在步行与短途电车里，中间留出喝咖啡和发呆的空档。\n\n周六午后落脚东山一带，顺着南禅寺水路阁一路散步到永观堂看夜枫；周日早起去岚山趁人少逛完天龙寺曹源池，午后在桂川河岸慢慢喝杯茶再返程。",
      "如果你更偏爱人少安静的氛围，可以把岚山换成**大原三千院 + 哲学之道**。\n\n周六上午直接进山看苔藓落叶与庭园静景，下午回市区沿哲学之道慢走到银阁寺周边吃晚餐，全程几乎没有拥挤感。",
    ],
  },
];

export const CHAT_DEFAULT_FOLLOWUPS = [
  "推荐两家沿途午餐和咖啡馆",
  "如果下雨怎么调整路线？",
  "整理成手机备忘录清单",
];

export const CHAT_FOLLOWUP_REPLIES: Record<string, string> = {
  推荐两家沿途午餐和咖啡馆:
    "东山段推荐南禅寺旁的 **奥丹汤豆腐**（庭园座位很安静），下午散步歇脚可以去 **Blue Bottle 京都店** 喝手冲；岚山段逛完天龙寺后，直接步行到河岸的 **% Arabica 岚山店** 或 **eX cafe** 吃炭烤团子，都不需要特意绕路。",
  "如果下雨怎么调整路线？":
    "雨天看苔藓和湿润红叶反而更有层次，建议把户外河岸换成**有檐廊可坐赏的庭园**：周六在南禅寺方丈庭园听雨，周日改去**诗仙堂与圆光寺**，坐在榻榻米屋檐下看落叶，穿防水鞋再带一把透明伞即可。",
  整理成手机备忘录清单:
    "已按时间顺序精简成便携备忘录：\n\n• 周六 14:00 南禅寺水路阁 → 16:00 附近咖啡馆歇脚 → 17:30 永观堂夜枫\n• 周日 08:00 岚山竹林 → 08:30 天龙寺曹源池 → 11:30 桂川河岸午餐返程\n• 随身提示：早晚温差约 8℃，带轻薄围巾和少量现金买寺院门票。",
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

export interface AiChatThreadProps {
  /** 容器视觉变体：标准卡片（card）、无框画布（seamless）或紧凑侧栏（compact） */
  variant?: AiChatThreadVariant;
  /** 是否显示消息时间戳，默认 false（遵循现代 C 端留白节奏） */
  showTimestamps?: boolean;
  /** 受控对话消息流（传入时交由外部驱动，不自动插入内置演示回复） */
  messages?: AiChatMessage[];
  /** 初始对话消息流（非受控模式） */
  initialMessages?: AiChatMessage[];
  /** 底部情境化快捷追问建议词 */
  followUps?: string[];
  /** 是否显示底部追问输入条，默认 true */
  showComposer?: boolean;
  /** 底部输入条占位提示 */
  composerPlaceholder?: string;
  /** 可选在输入框内轻声展示的当前模型标签 */
  modelName?: string;
  /** 可选在输入框内展示的思考深度标签 */
  effortLabel?: string;
  /** 可选上下文窗口占用百分比（0–100） */
  contextUsage?: number;
  /** 是否在右侧边缘显示多轮对话检查点刻度，默认 false */
  showCheckpoints?: boolean;
  /** 可选底部单行提示文案 */
  footerNote?: string;
  /** 复制消息回调 */
  onCopy?: (content: string) => void;
  /** 点赞或点踩反馈回调 */
  onFeedback?: (messageId: string, vote: "up" | "down") => void;
  /** 点击追问建议或提交输入框回调 */
  onFollowUp?: (prompt: string) => void;
  /** 提交追问/发送消息回调（受控与非受控模式均会触发） */
  onSend?: (prompt: string) => void;
  /** 重新生成指定助手消息回调 */
  onRegenerate?: (messageId: string) => void;
  /** 流式态点击停止生成按钮回调 */
  onStop?: () => void;
  /** 自定义类名 */
  className?: string;
}
const COMPOSER_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

const ComposerActionBtn = ({ streaming, disabled }: { streaming: boolean; disabled: boolean }) => (
  <button
    type="submit"
    disabled={disabled}
    aria-label={streaming ? "停止生成" : "发送追问"}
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
  placeholder: string;
  streaming: boolean;
  modelName?: string;
  effortLabel?: string;
  footerNote?: string;
  onSubmit: (value: string) => void;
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
    if (!trimmed) return;
    p.onSubmit(trimmed);
    setDraft("");
  };

  return (
    <div className="flex flex-col gap-1.5 pt-1">
      <form
        onSubmit={handleSubmit}
        className="flex items-center gap-2 rounded-2xl border border-solid border-border/90 bg-background py-1.5 pr-1.5 pl-4 shadow-[0_2px_12px_-6px_rgba(15,23,42,0.08)] transition-colors focus-within:border-foreground/30 dark:border-white/12 dark:bg-white/[0.03]"
      >
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder={p.placeholder}
          aria-label={p.placeholder}
          className="h-8 min-w-0 flex-1 border-0 bg-transparent font-sans text-[13.5px] text-foreground placeholder:text-muted-foreground/75 outline-none"
        />
        {p.modelName && (
          <span className="hidden shrink-0 items-center gap-1 rounded-full bg-muted/70 px-2 py-0.5 text-[11px] text-muted-foreground sm:inline-flex dark:bg-white/[0.06]">
            <span>{p.modelName}</span>
            {p.effortLabel && <span>· {p.effortLabel}</span>}
          </span>
        )}
        <ComposerActionBtn streaming={p.streaming} disabled={!p.streaming && !draft.trim()} />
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
  onPrev,
  onNext,
}: {
  idx: number;
  count: number;
  onPrev: () => void;
  onNext: () => void;
}) =>
  count > 1 ? (
    <div className="inline-flex items-center gap-0.5 font-mono text-[11px] text-muted-foreground tabular-nums">
      <button type="button" aria-label="上一版本回复" onClick={onPrev} className={CHAT_ACTION_BTN}>
        <ChevronLeft className="size-3.5" />
      </button>
      <span className="px-1">
        {idx + 1} / {count}
      </span>
      <button type="button" aria-label="下一版本回复" onClick={onNext} className={CHAT_ACTION_BTN}>
        <ChevronRight className="size-3.5" />
      </button>
    </div>
  ) : null;

const VoteButtons = ({
  vote,
  onVote,
}: {
  vote: "up" | "down" | null;
  onVote: (v: "up" | "down") => void;
}) => (
  <>
    <button
      type="button"
      aria-label="赞同回复"
      aria-pressed={vote === "up"}
      onClick={() => onVote("up")}
      className={cn(
        CHAT_ACTION_BTN,
        vote === "up" && "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
      )}
    >
      <ThumbsUp className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label="改进回复"
      aria-pressed={vote === "down"}
      onClick={() => onVote("down")}
      className={cn(
        CHAT_ACTION_BTN,
        vote === "down" && "bg-rose-500/10 text-rose-700 dark:text-rose-300",
      )}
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
  vote: "up" | "down" | null;
  onPrevVariant: () => void;
  onNextVariant: () => void;
  onRegenerate: () => void;
  onCopy: () => void;
  onVote: (v: "up" | "down") => void;
}

const MessageActions = (p: MessageActionsProps) => {
  const { copied, handleCopy } = useCopyTimer(p.text, p.onCopy);
  return (
    <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
      <div className="flex items-center gap-0.5">
        <button
          type="button"
          aria-label={copied ? "已复制回复" : "复制回复"}
          onClick={handleCopy}
          className={CHAT_ACTION_BTN}
        >
          {copied ? (
            <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
          ) : (
            <Copy className="size-3.5" />
          )}
        </button>
        <button
          type="button"
          aria-label="重新生成"
          onClick={p.onRegenerate}
          className={CHAT_ACTION_BTN}
        >
          <RefreshCw className="size-3.5" />
        </button>
        <VoteButtons vote={p.vote} onVote={p.onVote} />
      </div>
      <VariantPager
        idx={p.variantIdx}
        count={p.variantCount}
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
}: {
  msg: AiChatMessage;
  showTimestamps: boolean;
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
            label="生成中"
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
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border border-solid border-border/80 bg-background/70 px-3.5 font-sans text-xs text-foreground/80 transition-colors hover:border-foreground/25 hover:bg-secondary/65 hover:text-foreground outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/10 dark:bg-white/[0.03] dark:hover:bg-white/[0.07]"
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
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

const ChatDivider = ({ label }: { label: string }) => (
  <div className="my-1 flex items-center gap-3 text-[11px] text-muted-foreground">
    <span aria-hidden="true" className="h-px flex-1 bg-border/75 dark:bg-white/[0.08]" />
    <span className="shrink-0">{label}</span>
    <span aria-hidden="true" className="h-px flex-1 bg-border/75 dark:bg-white/[0.08]" />
  </div>
);

const buildProcessSummary = (
  thinking?: AiChatThinking,
  webSearch?: AiChatWebSearch,
  streaming?: boolean,
) => {
  if (streaming) return "正在整理思路与资料";
  const parts: string[] = [];
  if (thinking) parts.push(`已思考 ${thinking.duration}`);
  if (webSearch) parts.push(`参考 ${webSearch.resultsCount} 处来源`);
  return parts.join(" · ");
};

const ProcessTimelineBody = ({
  thinking,
  webSearch,
}: {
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
        <span>检索「{webSearch.query}」</span>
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
  thinking,
  webSearch,
  streaming,
}: {
  thinking?: AiChatThinking;
  webSearch?: AiChatWebSearch;
  streaming?: boolean;
}) => {
  const [open, setOpen] = useState(thinking?.defaultOpen ?? false);
  const summary = buildProcessSummary(thinking, webSearch, streaming);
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
      {open && hasDetails && <ProcessTimelineBody thinking={thinking} webSearch={webSearch} />}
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

const ChatCitationsRow = ({ citations }: { citations: AiChatCitation[] }) => {
  const [activeLabel, setActiveLabel] = useState<string | null>(null);
  const activeItem = citations.find((c) => c.label === activeLabel && c.snippet);
  const activeHref = toSafeExternalUrl(activeItem?.href);

  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-1.5">
        <span className="mr-0.5 text-[11px] text-muted-foreground">参考来源</span>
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
              aria-label={`打开 ${activeItem.label}`}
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

const ChatComparisonTable = ({ table }: { table: AiChatTable }) => (
  <div className="mt-3.5 overflow-hidden rounded-xl border border-solid border-border/85 bg-muted/20 dark:border-white/10 dark:bg-white/[0.02]">
    <table className="w-full border-collapse text-left text-xs">
      <thead>
        <tr className="border-b border-solid border-border/80 bg-muted/45 dark:border-white/10 dark:bg-white/[0.03]">
          {table.headers.map((header, idx) => (
            <th key={idx} scope="col" className="px-3.5 py-2.5 font-medium text-muted-foreground">
              {header || <span className="sr-only">项目</span>}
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
interface AssistantBubbleProps {
  msg: AiChatMessage;
  variantIdx: number;
  vote: "up" | "down" | null;
  showTimestamps: boolean;
  onSetVariant: (next: number) => void;
  onRegenerate?: () => void;
  onCopy: (text: string) => void;
  onVote: (v: "up" | "down") => void;
}

const AssistantHeaderBlock = ({
  msg,
  showTimestamps,
}: {
  msg: AiChatMessage;
  showTimestamps: boolean;
}) => {
  if (msg.thinking || msg.webSearch) {
    return (
      <ChatProcessDisclosure
        thinking={msg.thinking}
        webSearch={msg.webSearch}
        streaming={msg.streaming}
      />
    );
  }
  return <AssistantMetaHeader msg={msg} showTimestamps={showTimestamps} />;
};

const AssistantAttachments = ({ msg }: { msg: AiChatMessage }) => (
  <>
    {msg.table && <ChatComparisonTable table={msg.table} />}
    {msg.attachment && <ChatAttachmentCard attachment={msg.attachment} />}
    {msg.citations && msg.citations.length > 0 && <ChatCitationsRow citations={msg.citations} />}
  </>
);

const AssistantBubble = (p: AssistantBubbleProps) => {
  const variants = p.msg.variants?.length ? p.msg.variants : [p.msg.content];
  const idx = ((p.variantIdx % variants.length) + variants.length) % variants.length;
  const activeText = variants[idx] ?? p.msg.content;

  return (
    <div className="flex flex-col">
      <AssistantHeaderBlock msg={p.msg} showTimestamps={p.showTimestamps} />
      <AssistantProse text={activeText} streaming={p.msg.streaming} />
      <AssistantAttachments msg={p.msg} />
      {!p.msg.streaming && (
        <MessageActions
          text={activeText}
          variantIdx={idx}
          variantCount={variants.length}
          vote={p.vote}
          onPrevVariant={() => p.onSetVariant(idx - 1)}
          onNextVariant={() => p.onSetVariant(idx + 1)}
          onRegenerate={() => {
            if (p.onRegenerate) p.onRegenerate();
            else p.onSetVariant(idx + 1);
          }}
          onCopy={() => p.onCopy(activeText)}
          onVote={p.onVote}
        />
      )}
    </div>
  );
};

const createFollowUpTurn = (prompt: string, seq: number): AiChatMessage[] => [
  { id: `u-${seq}`, role: "user", content: prompt, timestamp: "刚刚" },
  {
    id: `a-${seq}`,
    role: "assistant",
    timestamp: "刚刚",
    thinking: {
      duration: "1 秒",
      defaultOpen: false,
      steps: [{ title: "衔接当前话题", detail: `结合上文节奏补充「${prompt}」的具体建议。` }],
    },
    content:
      CHAT_FOLLOWUP_REPLIES[prompt] ??
      `好的，已结合前文帮你补充关于「${prompt}」的具体建议，你可以继续告诉我预算、同行人数或偏好的节奏。`,
  },
];

const ThreadMessageItem = ({
  msg,
  variantIdx,
  vote,
  showTimestamps,
  onSetVariant,
  onRegenerate,
  onCopy,
  onVote,
}: {
  msg: AiChatMessage;
  variantIdx: number;
  vote: "up" | "down" | null;
  showTimestamps: boolean;
  onSetVariant: (next: number) => void;
  onRegenerate?: () => void;
  onCopy: (text: string) => void;
  onVote: (v: "up" | "down") => void;
}) => (
  <div className="flex flex-col gap-3">
    {msg.divider && <ChatDivider label={msg.divider} />}
    {msg.role === "user" ? (
      <UserBubble content={msg.content} timestamp={msg.timestamp} showTimestamps={showTimestamps} />
    ) : (
      <AssistantBubble
        msg={msg}
        variantIdx={variantIdx}
        vote={vote}
        showTimestamps={showTimestamps}
        onSetVariant={onSetVariant}
        onRegenerate={onRegenerate}
        onCopy={onCopy}
        onVote={onVote}
      />
    )}
  </div>
);

const DEFAULT_THREAD_CONFIG = {
  variant: "card" as const,
  showTimestamps: false,
  initialMessages: CHAT_DEFAULT_MESSAGES,
  followUps: CHAT_DEFAULT_FOLLOWUPS,
  showComposer: true,
  composerPlaceholder: "继续聊聊，或补充你的偏好…",
  showCheckpoints: false,
};

const ThreadMessageList = (p: {
  messages: AiChatMessage[];
  variants: Record<string, number>;
  votes: Record<string, "up" | "down">;
  showTimestamps: boolean;
  onSetVariant: (id: string, next: number) => void;
  onRegenerate?: (id: string) => void;
  onCopy: (text: string) => void;
  onVote: (id: string, v: "up" | "down") => void;
}) => (
  <div className="flex flex-col gap-5">
    {p.messages.map((msg) => (
      <ThreadMessageItem
        key={msg.id}
        msg={msg}
        variantIdx={p.variants[msg.id] ?? 0}
        vote={p.votes[msg.id] ?? null}
        showTimestamps={p.showTimestamps}
        onSetVariant={(next) => p.onSetVariant(msg.id, next)}
        onRegenerate={p.onRegenerate ? () => p.onRegenerate!(msg.id) : undefined}
        onCopy={p.onCopy}
        onVote={(v) => p.onVote(msg.id, v)}
      />
    ))}
  </div>
);

const useChatThreadState = (props: AiChatThreadProps, initialMessages: AiChatMessage[]) => {
  const [innerMessages, setInnerMessages] = useState<AiChatMessage[]>(initialMessages);
  const messages = props.messages ?? innerMessages;
  const [variants, setVariants] = useState<Record<string, number>>({});
  const [votes, setVotes] = useState<Record<string, "up" | "down">>({});
  const seqRef = useRef(0);

  const askFollowUp = (prompt: string) => {
    if (props.messages === undefined) {
      seqRef.current += 1;
      setInnerMessages((prev) => [...prev, ...createFollowUpTurn(prompt, seqRef.current)]);
    }
    props.onSend?.(prompt);
    props.onFollowUp?.(prompt);
  };
  const handleVote = (id: string, vote: "up" | "down") => {
    setVotes((prev) => ({ ...prev, [id]: vote }));
    props.onFeedback?.(id, vote);
  };
  const setVariant = (id: string, next: number) => setVariants((prev) => ({ ...prev, [id]: next }));

  return { messages, variants, votes, askFollowUp, handleVote, setVariant };
};

export const AiChatThread = (props: AiChatThreadProps) => {
  const cfg = { ...DEFAULT_THREAD_CONFIG, ...props };
  const s = useChatThreadState(props, cfg.initialMessages);
  const userTurns = s.messages.filter((m) => m.role === "user").length;

  return (
    <div
      data-slot="ai-chat-thread"
      data-variant={cfg.variant}
      className={cn(chatThreadVariants({ variant: cfg.variant }), props.className)}
    >
      {cfg.showCheckpoints && <ChatCheckpointsRail count={userTurns} activeIndex={userTurns - 1} />}
      <ThreadMessageList
        messages={s.messages}
        variants={s.variants}
        votes={s.votes}
        showTimestamps={cfg.showTimestamps}
        onSetVariant={s.setVariant}
        onRegenerate={props.onRegenerate}
        onCopy={(text) => props.onCopy?.(text)}
        onVote={s.handleVote}
      />
      <FollowUpBar items={cfg.followUps} onPick={s.askFollowUp} />
      {cfg.showComposer && (
        <ChatFollowUpComposer
          placeholder={cfg.composerPlaceholder}
          streaming={s.messages.some((m) => m.streaming)}
          modelName={props.modelName}
          effortLabel={props.effortLabel}
          footerNote={props.footerNote}
          onSubmit={s.askFollowUp}
          onStop={props.onStop}
        />
      )}
    </div>
  );
};
