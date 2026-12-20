"use client";

/**
 * ReactionBar：点赞、评论、转发与分享收进同一枚胶囊。
 * 激活时图标 pop 弹跳并按类型填充着色（点赞红心、转发变绿）；
 * 计数逐位垂直滚动，再次点击滚回，未提供计数的项只显示图标。
 * 反应项与计数全部由使用者提供；受控模式下计数也由使用者随 activeIds 更新。
 */
import { cn } from "@matt-ui/utils";
import { Heart, MessageCircle, Repeat2, Share2 } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import { DEFAULT_REACTION_BAR_LABELS } from "./reaction-bar.model.js";
import type {
  ReactionBarItem,
  ReactionBarKind,
  ReactionBarLabels,
  ReactionBarProps,
} from "./reaction-bar.types.js";
import {
  REACTION_BAR_FOCUS_RING,
  REACTION_BAR_STYLE_TEXT,
  REACTION_COUNT_ACTIVE_CLASS,
  REACTION_ICON_ACTIVE_CLASS,
  reactionBarVariants,
} from "./reaction-bar.variants.js";
import { RollingNumber } from "../rolling-number/index.js";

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
