// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ToolCallLine：transcript 单行「动词+宾语」语言的工具调用行。
 *
 * 设计灵感来自 monocode（MIT License）activity.rs 的动词时态态承载与
 * t3code（MIT License）transcript 行形态及 tickTextContent 计时模式，
 * 与卡片形态的 AiToolCall 互补，按 matt-ui 组件规范净写：
 * - 动词时态即生命周期：running 用进行时（Running/正在运行），done 用过去时
 *   （Ran/已运行），error 用失败收尾形态（Failed to run/运行失败）；
 * - running 态套用 Shimmer 扫光；行尾计时会话共享秒级 tick 直写 DOM，不触发重渲染；
 * - ToolCallLineGroup 把一串连续调用折叠成汇总行（「Ran 2 commands, Edited 1 file」）。
 */

import { Shimmer } from "@/components/ui/shimmer";
import { formatElapsed, tickTextContent } from "@/components/ui/work-ticker";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  Brain,
  CircleAlert,
  Eye,
  FilePlus2,
  ListCollapse,
  PencilLine,
  Search,
  TerminalSquare,
  Wrench,
} from "lucide-react";
import { type ComponentProps, type ComponentType, type ReactNode, useMemo } from "react";

/** 根行：flex 单行、超出裁切；颜色语义由 status 变体承载 */
export const toolCallLineRootVariants = cva(
  "group/tool-call-line flex h-6 w-full min-w-0 items-center gap-1.5 font-sans text-[13px] leading-6 transition-colors duration-(--ui-duration-fast) ease-out motion-reduce:transition-none",
  {
    variants: {
      status: {
        // 常规行：muted 基色，hover 整行提亮
        running: "text-muted-foreground hover:text-foreground",
        done: "text-muted-foreground hover:text-foreground",
        // 错误态：destructive 色，hover 保持 destructive 不再提亮
        error: "text-destructive",
      },
    },
    defaultVariants: { status: "done" },
  },
);

/** 行首图标容器：图标继承行色，错误态的错误图标醒目显示 */
export const toolCallLineIconVariants = cva(
  "inline-flex size-3.5 shrink-0 items-center justify-center opacity-70",
);

/** 动词+宾语文本：单行裁切，宾语随溢出省略 */
export const toolCallLineLabelVariants = cva("min-w-0 truncate");

/** 行尾 meta（计时/静态信息）：等宽数字、不换行、不参与 hover 提亮 */
export const toolCallLineMetaVariants = cva(
  "shrink-0 font-mono text-[11px] whitespace-nowrap tabular-nums opacity-80",
);
/** 内置动词键：覆盖 agent transcript 中最常见的工具动作类别 */
export type ToolCallVerb = "run" | "search" | "read" | "write" | "edit" | "think" | "other";

/** 工具调用的生命周期状态 */
export type ToolCallLineStatus = "running" | "done" | "error";

/** 文案语言：动词时态表与汇总句式按语言切换 */
export type ToolCallLocale = "en" | "zh";

/** 一个 lucide 风格图标的组件形态 */
export type ToolCallIcon = ComponentType<{ className?: string; strokeWidth?: number }>;

/** ToolCallLine 内部生成的文案；省略时按 locale 取内置时态表 */
export interface ToolCallLineLabels {
  /** 动词键与状态 → 行首动词文案（如 Running / Ran / Failed to run） */
  verb: (verb: ToolCallVerb, status: ToolCallLineStatus) => string;
}

/** ToolCallLineGroup 内部生成的文案；省略时按 locale 取内置汇总句式 */
export interface ToolCallLineGroupLabels {
  /** 连续调用 → 汇总文本（如 Ran 2 commands, Edited 1 file） */
  summary: (items: readonly ToolCallSummaryItem[]) => string;
}

export interface ToolCallLineProps extends Omit<ComponentProps<"div">, "children"> {
  /** 动作动词键，决定时态文案与默认图标 */
  verb: ToolCallVerb;
  /** 动作宾语（命令、文件路径、检索目标等），省略时只渲染动词 */
  object?: string;
  /** 生命周期状态：进行时态承载 running，过去时态承载 done/error */
  status: ToolCallLineStatus;
  /** 行尾静态 meta 文本（如耗时、文件数）；与计时共存时追加在计时之后 */
  meta?: string;
  /** 覆盖默认动词图标；error 状态的错误图标优先于一切 */
  icon?: ToolCallIcon;
  /** running 计时的起点毫秒时间戳；传入后行尾渲染秒级走字计时（直写 DOM 不重渲染） */
  startedAt?: number;
  /** 文案语言，默认 en */
  locale?: ToolCallLocale;
  /** 覆盖内置动词时态文案，优先于 locale */
  labels?: Partial<ToolCallLineLabels>;
}

/** 参与汇总折叠的一条调用记录（与 ToolCallLine 的数据字段同构） */
export interface ToolCallSummaryItem {
  verb: ToolCallVerb;
  object?: string;
  status: ToolCallLineStatus;
}

/** summarizeToolCalls 的产出：可直接渲染的汇总文本与状态标记 */
export interface ToolCallSummary {
  /** 汇总文本，如「Ran 2 commands, Edited 1 file (1 failed)」 */
  text: string;
  /** 条目总数 */
  total: number;
  /** 是否存在 error 条目（组行据此着 destructive 色） */
  hasError: boolean;
  /** 是否存在 running 条目（组行据此启用扫光） */
  running: boolean;
}

export interface ToolCallLineGroupProps extends Omit<ComponentProps<"div">, "children"> {
  /** 被折叠成一行汇总的连续调用记录 */
  items: ToolCallSummaryItem[];
  /** 覆盖默认图标 */
  icon?: ToolCallIcon;
  /** 文案语言，默认 en */
  locale?: ToolCallLocale;
  /** 覆盖内置汇总文案，优先于 locale */
  labels?: Partial<ToolCallLineGroupLabels>;
}
/** 英文名词的极简复数化：覆盖动词名词表中的 -ch/-sh/-s/-x/-y 变形 */
const pluralizeEn = (noun: string, count: number): string => {
  if (count <= 1) return noun;
  if (/(s|ch|sh|x)$/.test(noun)) return `${noun}es`;
  if (/[^aeiou]y$/.test(noun)) return `${noun.slice(0, -1)}ies`;
  return `${noun}s`;
};

/** 按动词与完成/进行中分组的聚合桶（桶内顺序即首次出现顺序） */
interface GroupBucket {
  verb: ToolCallVerb;
  running: boolean;
  count: number;
}

/** 把一个聚合桶渲染为计数句式的一段（「Ran 2 commands」「运行了 2 条命令」） */
const renderBucket = (bucket: GroupBucket, locale: ToolCallLocale): string => {
  const noun = TOOL_VERB_NOUNS[bucket.verb][locale];
  if (locale === "zh") {
    const verbLabel = bucket.running
      ? resolveVerbLabel(bucket.verb, "running", "zh")
      : TOOL_VERB_ZH_GROUP[bucket.verb];
    return `${verbLabel} ${bucket.count} ${noun}`;
  }
  const verbLabel = bucket.running
    ? resolveVerbLabel(bucket.verb, "running", "en")
    : TOOL_VERB_EN_GROUP[bucket.verb];
  return `${verbLabel} ${bucket.count} ${pluralizeEn(noun, bucket.count)}`;
};

/** 失败计数后缀：「(1 failed)」「（1 个失败）」 */
const failureSuffix = (failures: number, locale: ToolCallLocale): string => {
  if (failures === 0) return "";
  return locale === "zh" ? `（${failures} 个失败）` : ` (${failures} failed)`;
};

/**
 * 汇总一串连续调用为单行文本与状态标记。
 * error 条目计入动词计数并追加失败后缀；running 条目单独成段使用进行时态。
 */
export const summarizeToolCalls = (
  items: readonly ToolCallSummaryItem[],
  locale: ToolCallLocale = "en",
): ToolCallSummary => {
  const hasError = items.some((item) => item.status === "error");
  const running = items.some((item) => item.status === "running");
  const total = items.length;

  if (total === 0) return { text: "", total, hasError, running };

  // 单条带宾语时不走计数句式：保持与单行 ToolCallLine 一致的「动词+宾语」语言；
  // 无宾语的单条仍然落成计数句式（「Ran 1 command」），避免丢失量级语义
  if (total === 1) {
    const only = items[0]!;
    const object = only.object?.trim();
    if (object) {
      const verbLabel = resolveVerbLabel(only.verb, only.status, locale);
      return { text: `${verbLabel} ${object}`, total, hasError, running };
    }
  }

  // error 条目计入对应动词的完成桶（它们是「做完了但失败」的调用），失败计数单列后缀
  const failures = items.filter((item) => item.status === "error").length;
  const buckets: GroupBucket[] = [];
  for (const item of items) {
    const isRunning = item.status === "running";
    const bucket = buckets.find((b) => b.verb === item.verb && b.running === isRunning);
    if (bucket) bucket.count += 1;
    else buckets.push({ verb: item.verb, running: isRunning, count: 1 });
  }

  const joiner = locale === "zh" ? "，" : ", ";
  const text = buckets.map((bucket) => renderBucket(bucket, locale)).join(joiner);
  return { text: `${text}${failureSuffix(failures, locale)}`, total, hasError, running };
};
/** 一个动词在一种语言下的三种时态形态 */
interface VerbTense {
  /** running：现在进行时 */
  present: string;
  /** done：过去时 */
  past: string;
  /** error：失败收尾形态 */
  failed: string;
}

/** 汇总句中按动词计数时使用的名词（英文为单数形，复数自动加 s） */
type VerbNoun = Record<ToolCallLocale, string>;

/** 英文时态表 */
const EN_TENSES: Record<ToolCallVerb, VerbTense> = {
  run: { present: "Running", past: "Ran", failed: "Failed to run" },
  search: { present: "Searching", past: "Searched", failed: "Failed to search" },
  read: { present: "Reading", past: "Read", failed: "Failed to read" },
  write: { present: "Writing", past: "Wrote", failed: "Failed to write" },
  edit: { present: "Editing", past: "Edited", failed: "Failed to edit" },
  think: { present: "Thinking", past: "Thought", failed: "Failed to think" },
  other: { present: "Using", past: "Used", failed: "Failed to use" },
};

/** 中文时态表：「正在 X」承载 running，「已 X」承载 done，「X 失败」承载 error */
const ZH_TENSES: Record<ToolCallVerb, VerbTense> = {
  run: { present: "正在运行", past: "已运行", failed: "运行失败" },
  search: { present: "正在搜索", past: "已搜索", failed: "搜索失败" },
  read: { present: "正在阅读", past: "已阅读", failed: "阅读失败" },
  write: { present: "正在写入", past: "已写入", failed: "写入失败" },
  edit: { present: "正在编辑", past: "已编辑", failed: "编辑失败" },
  think: { present: "正在思考", past: "已思考", failed: "思考失败" },
  other: { present: "正在使用", past: "已使用", failed: "使用失败" },
};

/** 汇总计数用的名词表：英文复数按规则加 s（search→searches 单测覆盖的句式不依赖不规则变形） */
const TOOL_VERB_NOUNS: Record<ToolCallVerb, VerbNoun> = {
  run: { en: "command", zh: "条命令" },
  search: { en: "search", zh: "次搜索" },
  read: { en: "file", zh: "个文件" },
  write: { en: "file", zh: "个文件" },
  edit: { en: "file", zh: "个文件" },
  think: { en: "step", zh: "步" },
  other: { en: "tool", zh: "个工具" },
};

/** 中文汇总动词（计数句式用，比单行时态更口语自然） */
const TOOL_VERB_ZH_GROUP: Record<ToolCallVerb, string> = {
  run: "运行了",
  search: "搜索了",
  read: "阅读了",
  write: "写入了",
  edit: "编辑了",
  think: "思考了",
  other: "使用了",
};

/** 英文汇总动词的过去时（与单行 past 一致） */
const TOOL_VERB_EN_GROUP: Record<ToolCallVerb, string> = {
  run: "Ran",
  search: "Searched",
  read: "Read",
  write: "Wrote",
  edit: "Edited",
  think: "Thought",
  other: "Used",
};

/**
 * 按动词、状态与语言解析单行动词文案。
 * error 用失败收尾形态；running 用进行时；done 用过去时。
 */
export const resolveVerbLabel = (
  verb: ToolCallVerb,
  status: "running" | "done" | "error",
  locale: ToolCallLocale,
): string => {
  const tenses = locale === "zh" ? ZH_TENSES : EN_TENSES;
  const tense = tenses[verb];
  if (status === "running") return tense.present;
  if (status === "error") return tense.failed;
  return tense.past;
};
/** 动词键 → 行首默认图标 */
export const TOOL_CALL_VERB_ICONS: Record<ToolCallVerb, ToolCallIcon> = {
  run: TerminalSquare,
  search: Search,
  read: Eye,
  write: FilePlus2,
  edit: PencilLine,
  think: Brain,
  other: Wrench,
};

interface LineRowProps {
  /** 根节点 data-slot 取值（区分单行与汇总行） */
  slot: string;
  status: ToolCallLineStatus;
  /** 已拼接好的「动词+宾语」或汇总文本 */
  text: string;
  Icon: ToolCallIcon;
  /** running 态启用扫光 */
  shimmer: boolean;
  /** 行尾 meta 内容（计时 span 或静态文本），无则整块省略 */
  metaContent?: ReactNode;
  className?: string;
  [key: string]: unknown;
}

/** 单行视觉骨架：图标 + 文本 + meta，单行与汇总行共用 */
const LineRow = ({
  slot,
  status,
  text,
  Icon,
  shimmer,
  metaContent,
  className,
  ...props
}: LineRowProps) => (
  <div
    data-slot={slot}
    data-status={status}
    className={cn(toolCallLineRootVariants({ status }), className)}
    {...props}
  >
    <span data-slot="tool-call-line-icon" aria-hidden="true" className={toolCallLineIconVariants()}>
      <Icon className="size-3.5" strokeWidth={1.75} />
    </span>
    <span data-slot="tool-call-line-label" className={toolCallLineLabelVariants()}>
      {shimmer ? (
        <Shimmer size="xs" className="min-w-0">
          {text}
        </Shimmer>
      ) : (
        text
      )}
    </span>
    {metaContent ? (
      <span data-slot="tool-call-line-meta" className={toolCallLineMetaVariants()}>
        {metaContent}
      </span>
    ) : null}
  </div>
);

/** 计时 ref 回调 hook：随 startedAt/live 重建，React 解绑旧回调时自动退订共享秒级 tick */
const useTimerRef = (startedAt: number | undefined, live: boolean) =>
  useMemo(
    () =>
      startedAt === undefined
        ? undefined
        : tickTextContent((now) => `· ${formatElapsed(now - startedAt)}`, live),
    [startedAt, live],
  );

/** 组装行尾 meta：计时 span（装饰性不播报）+ 可选静态文本 */
const buildMetaContent = (
  timerRef: ((node: HTMLElement | null) => void | (() => void)) | undefined,
  meta: string | undefined,
): ReactNode => {
  if (!timerRef && !meta) return undefined;
  return (
    <>
      {timerRef ? <span ref={timerRef} aria-hidden="true" /> : null}
      {meta ? (timerRef ? ` ${meta}` : meta) : null}
    </>
  );
};

export const ToolCallLine = ({
  verb,
  object,
  status,
  meta,
  icon,
  startedAt,
  locale = "en",
  labels,
  className,
  ...props
}: ToolCallLineProps) => {
  const verbLabel = labels?.verb
    ? labels.verb(verb, status)
    : resolveVerbLabel(verb, status, locale);
  const objectText = object?.trim();
  const text = objectText ? `${verbLabel} ${objectText}` : verbLabel;
  const Icon = status === "error" ? CircleAlert : (icon ?? TOOL_CALL_VERB_ICONS[verb]);
  const timerRef = useTimerRef(startedAt, status === "running");
  const metaContent = buildMetaContent(timerRef, meta);

  return (
    <LineRow
      slot="tool-call-line"
      status={status}
      text={text}
      Icon={Icon}
      shimmer={status === "running"}
      metaContent={metaContent}
      className={className}
      {...props}
    />
  );
};

export const ToolCallLineGroup = ({
  items,
  icon,
  locale = "en",
  labels,
  className,
  ...props
}: ToolCallLineGroupProps) => {
  const summary = summarizeToolCalls(items, locale);
  const text = labels?.summary ? labels.summary(items) : summary.text;
  const status: ToolCallLineStatus = summary.hasError
    ? "error"
    : summary.running
      ? "running"
      : "done";
  const Icon = status === "error" ? CircleAlert : (icon ?? ListCollapse);

  return (
    <LineRow
      slot="tool-call-line-group"
      status={status}
      text={text}
      Icon={Icon}
      shimmer={summary.running}
      className={className}
      {...props}
    />
  );
};
