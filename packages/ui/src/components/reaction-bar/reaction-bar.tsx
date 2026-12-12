"use client";

/**
 * ReactionBar：点赞、评论、转发与分享收进同一枚胶囊。
 * 激活时图标 pop 弹跳并按类型填充着色（点赞红心、转发变绿）；
 * 计数逐位垂直滚动，再次点击滚回，未提供计数的项只显示图标。
 */
import { cn } from "@matt-ui/utils";
import { Heart, MessageCircle, Repeat2, Share2 } from "lucide-react";
import { useRef, useState } from "react";
import type { ReactNode } from "react";
import type { ReactionBarItem, ReactionBarKind, ReactionBarProps } from "./reaction-bar.types.js";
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

const DEFAULT_REACTIONS: ReactionBarItem[] = [
  { id: "like", kind: "like", label: "点赞", count: 128 },
  { id: "comment", kind: "comment", label: "评论", count: 24 },
  { id: "repost", kind: "repost", label: "转发", count: 9 },
  { id: "share", kind: "share", label: "分享" },
];

const POP_MS = 460;

const useReactionState = (
  reactions: ReactionBarItem[],
  controlled: string[] | undefined,
  defaultActive: string[] | undefined,
  onReact?: (id: string, active: boolean) => void,
) => {
  const [innerActive, setInnerActive] = useState<string[]>(
    () => defaultActive ?? reactions.filter((item) => item.active).map((item) => item.id),
  );
  const [deltas, setDeltas] = useState<Record<string, number>>({});
  const [popped, setPopped] = useState<string | null>(null);
  const popTimer = useRef<number | undefined>(undefined);
  const activeIds = controlled ?? innerActive;

  const toggle = (id: string) => {
    const isActive = activeIds.includes(id);
    const next = !isActive;
    if (controlled === undefined) {
      setInnerActive((prev) => (next ? [...prev, id] : prev.filter((item) => item !== id)));
    }
    setDeltas((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + (next ? 1 : -1) }));
    if (next) {
      clearTimeout(popTimer.current);
      setPopped(id);
      popTimer.current = setTimeout(() => setPopped(null), POP_MS);
    }
    onReact?.(id, next);
  };

  return { activeIds, deltas, popped, toggle };
};

const ReactionButton = ({
  item,
  active,
  popped,
  count,
  onToggle,
}: {
  item: ReactionBarItem;
  active: boolean;
  popped: boolean;
  count: number | undefined;
  onToggle: () => void;
}) => {
  const kind = item.kind ?? "like";
  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={count === undefined ? item.label : `${item.label}，${count}`}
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
  reactions = DEFAULT_REACTIONS,
  activeIds,
  defaultActiveIds,
  onReact,
  className,
  ...props
}: ReactionBarProps) => {
  const state = useReactionState(reactions, activeIds, defaultActiveIds, onReact);
  return (
    <div
      data-slot="reaction-bar"
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- 反应按钮组是 WAI-ARIA group 语义；fieldset 会引入错误的表单联想与默认样式
      role="group"
      aria-label="消息操作"
      className={cn(reactionBarVariants(), className)}
      {...props}
    >
      {/* 关键帧样式表：React 按 precedence 去重提升，多实例只保留一份 */}
      <style precedence="matt-ui-reaction-bar" data-mrb="">
        {REACTION_BAR_STYLE_TEXT}
      </style>
      {reactions.map((item) => {
        const active = state.activeIds.includes(item.id);
        const count =
          item.count === undefined ? undefined : item.count + (state.deltas[item.id] ?? 0);
        return (
          <ReactionButton
            key={item.id}
            item={item}
            active={active}
            popped={state.popped === item.id}
            count={count}
            onToggle={() => state.toggle(item.id)}
          />
        );
      })}
    </div>
  );
};
