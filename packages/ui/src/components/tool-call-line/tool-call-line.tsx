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
import { cn } from "@matt-ui/utils";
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
import { useMemo } from "react";
import type { ReactNode } from "react";
import { Shimmer } from "../shimmer/index.js";
import { formatElapsed, tickTextContent } from "../work-ticker/index.js";
import { summarizeToolCalls } from "./summarize.js";
import type {
  ToolCallIcon,
  ToolCallLineGroupProps,
  ToolCallLineProps,
  ToolCallLineStatus,
  ToolCallVerb,
} from "./tool-call-line.types.js";
import {
  toolCallLineIconVariants,
  toolCallLineLabelVariants,
  toolCallLineMetaVariants,
  toolCallLineRootVariants,
} from "./tool-call-line.variants.js";
import { resolveVerbLabel } from "./tool-call-verbs.js";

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
