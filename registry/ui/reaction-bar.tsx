// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * ReactionBar：点赞、评论、转发与分享收进同一枚胶囊。
 * 激活时图标 pop 弹跳并按类型填充着色（点赞红心、转发变绿）；
 * 计数逐位垂直滚动，再次点击滚回，未提供计数的项只显示图标。
 * 反应项与计数全部由使用者提供；受控模式下计数也由使用者随 activeIds 更新。
 */

import { RollingNumber } from "@/components/ui/rolling-number";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { Heart, MessageCircle, Repeat2, Share2 } from "lucide-react";
import { type ComponentProps, type ReactNode, useEffect, useMemo, useRef, useState } from "react";

export const reactionBarVariants = cva(
  "inline-flex w-fit items-center gap-0.5 rounded-full border border-solid border-border/80 bg-card/95 p-1 font-sans text-foreground shadow-sm backdrop-blur-sm dark:border-white/10 dark:bg-card/90",
);

/** 激活后图标与数字的着色；ghost 按钮本体仍保持灰底 hover */
export const REACTION_ICON_ACTIVE_CLASS: Record<ReactionBarKind, string> = {
  like: "text-rose-500 fill-rose-500 dark:text-rose-400 dark:fill-rose-400",
  comment: "text-sky-600 dark:text-sky-400",
  repost: "text-emerald-600 dark:text-emerald-400",
  share: "text-violet-600 dark:text-violet-400",
};

export const REACTION_COUNT_ACTIVE_CLASS: Record<ReactionBarKind, string> = {
  like: "text-rose-600 dark:text-rose-400",
  comment: "text-sky-600 dark:text-sky-400",
  repost: "text-emerald-600 dark:text-emerald-400",
  share: "text-violet-600 dark:text-violet-400",
};

export const REACTION_BAR_FOCUS_RING =
  "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background";

/**
 * 心形/转发激活时的弹簧感弹跳：scale 1 → 1.3 → 0.92 → 1。
 * 通过 precedence 去重，多实例只注入一份。
 */
export const REACTION_BAR_STYLE_TEXT = `
@keyframes mui-reaction-pop {
  0% { transform: scale(1); }
  45% { transform: scale(1.3); }
  70% { transform: scale(0.92); }
  100% { transform: scale(1); }
}
.mui-reaction-pop {
  animation: mui-reaction-pop 420ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
}
@media (prefers-reduced-motion: reduce) {
  .mui-reaction-pop { animation: none; }
}
`;
/** 内置反应类型，决定默认图标与激活色 */
export type ReactionBarKind = "like" | "comment" | "repost" | "share";

/** 单个反应项 */
export interface ReactionBarItem {
  /** 稳定标识，随 onReact 回传 */
  id: string;
  /** 内置类型，默认 like */
  kind?: ReactionBarKind;
  /** 无障碍名称与悬停说明，例如「点赞」 */
  label: string;
  /** 展示计数；缺省时只显示图标。受控模式下计数由使用者随 activeIds 一并更新 */
  count?: number;
  /** 非受控模式下的初始激活状态（未提供 defaultActiveIds 时生效） */
  active?: boolean;
  /** 覆盖默认图标 */
  icon?: ReactNode;
}

/** 组件内部生成的文案；含变量的文案为函数 */
export interface ReactionBarLabels {
  /** 按钮组的无障碍名称 */
  group: string;
  /** 带计数项的按钮无障碍名称 */
  itemWithCount: (label: string, count: number) => string;
}

export interface ReactionBarProps extends Omit<ComponentProps<"div">, "onChange"> {
  /** 反应项，由使用者提供（含计数） */
  reactions: ReactionBarItem[];
  /** 受控的激活项 id 列表 */
  activeIds?: string[];
  /** 非受控的初始激活项 id 列表 */
  defaultActiveIds?: string[];
  /** 任一项切换时触发；受控模式下使用者据此更新 activeIds 与计数 */
  onReact?: (id: string, active: boolean) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<ReactionBarLabels>;
}
export const DEFAULT_REACTION_BAR_LABELS: ReactionBarLabels = {
  group: "消息操作",
  itemWithCount: (label, count) => `${label}，${count}`,
};
const KIND_ICON: Record<ReactionBarKind, ReactNode> = {
  like: <Heart className="size-4" strokeWidth={2} />,
  comment: <MessageCircle className="size-4" strokeWidth={2} />,
  repost: <Repeat2 className="size-4" strokeWidth={2} />,
  share: <Share2 className="size-4" strokeWidth={2} />,
};

const POP_MS = 460;

/**
 * 激活状态与计数：非受控时按激活变化相对初始状态推导计数增减；
 * 受控时激活与计数都以使用者传入为准，组件不自行修改计数。
 */
const useReactionState = (
  reactions: ReactionBarItem[],
  controlled: string[] | undefined,
  defaultActive: string[] | undefined,
  onReact?: (id: string, active: boolean) => void,
) => {
  const [initialActive] = useState<string[]>(
    () => defaultActive ?? reactions.filter((item) => item.active).map((item) => item.id),
  );
  const [innerActive, setInnerActive] = useState<string[]>(initialActive);
  const [popped, setPopped] = useState<string | null>(null);
  const popTimer = useRef<number | undefined>(undefined);
  const activeIds = controlled ?? innerActive;

  useEffect(() => () => clearTimeout(popTimer.current), []);

  const toggle = (id: string) => {
    const next = !activeIds.includes(id);
    if (controlled === undefined) {
      setInnerActive((prev) => (next ? [...prev, id] : prev.filter((item) => item !== id)));
    }
    if (next) {
      clearTimeout(popTimer.current);
      setPopped(id);
      popTimer.current = window.setTimeout(() => setPopped(null), POP_MS);
    }
    onReact?.(id, next);
  };

  const countOf = (item: ReactionBarItem) => {
    if (item.count === undefined || controlled !== undefined) return item.count;
    const delta = Number(innerActive.includes(item.id)) - Number(initialActive.includes(item.id));
    return Math.max(0, item.count + delta);
  };

  return { activeIds, popped, toggle, countOf };
};

interface ReactionButtonProps {
  item: ReactionBarItem;
  active: boolean;
  popped: boolean;
  count: number | undefined;
  labels: ReactionBarLabels;
  onToggle: () => void;
}

const ReactionButton = ({ item, active, popped, count, labels, onToggle }: ReactionButtonProps) => {
  const kind = item.kind ?? "like";
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={count === undefined ? item.label : labels.itemWithCount(item.label, count)}
      data-slot="reaction-bar-item"
      data-kind={kind}
      onClick={onToggle}
      className={cn(
        "inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-transparent px-2.5 text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground motion-reduce:transition-none",
        REACTION_BAR_FOCUS_RING,
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex shrink-0 items-center transition-colors duration-(--ui-duration-fast)",
          active ? REACTION_ICON_ACTIVE_CLASS[kind] : undefined,
          popped ? "mui-reaction-pop" : undefined,
        )}
      >
        {item.icon ?? KIND_ICON[kind]}
      </span>
      {count !== undefined && (
        <RollingNumber
          value={count}
          className={cn(
            "transition-colors duration-(--ui-duration-fast)",
            active ? REACTION_COUNT_ACTIVE_CLASS[kind] : "text-muted-foreground",
          )}
        />
      )}
    </button>
  );
};

export const ReactionBar = ({
  reactions,
  activeIds,
  defaultActiveIds,
  onReact,
  labels,
  className,
  ...props
}: ReactionBarProps) => {
  const state = useReactionState(reactions, activeIds, defaultActiveIds, onReact);
  const text = useMemo(() => ({ ...DEFAULT_REACTION_BAR_LABELS, ...labels }), [labels]);
  return (
    <div
      data-slot="reaction-bar"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 反应按钮组是 WAI-ARIA group 语义；fieldset 会引入错误的表单联想与默认样式
      role="group"
      aria-label={text.group}
      className={cn(reactionBarVariants(), className)}
      {...props}
    >
      {/* 关键帧样式表：React 按 precedence 去重提升，多实例只保留一份 */}
      <style precedence="matt-ui-reaction-bar" data-mrb="">
        {REACTION_BAR_STYLE_TEXT}
      </style>
      {reactions.map((item) => (
        <ReactionButton
          key={item.id}
          item={item}
          active={state.activeIds.includes(item.id)}
          popped={state.popped === item.id}
          count={state.countOf(item)}
          labels={text}
          onToggle={() => state.toggle(item.id)}
        />
      ))}
    </div>
  );
};
