"use client";

/**
 * AvatarStack：支持在线状态指示、溢出计数与方向感知悬停提示的叠放头像组。
 * 成员数据与点击后的业务行为都由使用者提供，组件只负责叠放、折叠与提示。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { Avatar } from "../avatar/index.js";
import { DirectionalTooltip, DirectionalTooltipProvider } from "../directional-tooltip/index.js";
import { DEFAULT_AVATAR_STACK_LABELS } from "./avatar-stack.model.js";
import type {
  AvatarStackItem,
  AvatarStackLabels,
  AvatarStackProps,
  AvatarStackRing,
  AvatarStackSize,
} from "./avatar-stack.types.js";
import {
  avatarStackGroupVariants,
  avatarStackItemVariants,
  avatarStackStatusVariants,
} from "./avatar-stack.variants.js";

const AVATAR_TONES = [
  "bg-zinc-900/10 text-zinc-900 dark:bg-zinc-100/15 dark:text-zinc-100",
  "bg-signal/14 text-info dark:bg-signal/22",
  "bg-palette-green/14 text-emerald-900 dark:bg-emerald-400/20 dark:text-emerald-100",
  "bg-palette-amber/15 text-amber-900 dark:bg-amber-400/20 dark:text-amber-100",
  "bg-palette-purple/14 text-violet-900 dark:bg-violet-400/20 dark:text-violet-100",
];

interface CellShared {
  size: AvatarStackSize;
  ring: AvatarStackRing;
  interactive: boolean;
  tooltipDelay: number;
  labels: AvatarStackLabels;
}

const AvatarStatusDot = ({
  status,
  size,
  ring,
}: {
  status: NonNullable<AvatarStackItem["status"]>;
  size: AvatarStackSize;
  ring: AvatarStackRing;
}) => (
  <span
    aria-hidden="true"
    data-slot="avatar-stack-status"
    className={avatarStackStatusVariants({ status, size, ring })}
  />
);

interface AvatarCellProps {
  item: AvatarStackItem;
  index: number;
  shared: CellShared;
  onItemClick?: (item: AvatarStackItem) => void;
}

const AvatarCell = ({ item, index, shared, onItemClick }: AvatarCellProps) => {
  const statusId = useId();
  const { size, ring, interactive, labels } = shared;
  const statusText = item.status ? labels.status[item.status] : undefined;
  return (
    <>
      <DirectionalTooltip
        content={labels.tooltip(item.name, item.role)}
        side="top"
        delay={shared.tooltipDelay}
      >
        <button
          type="button"
          aria-describedby={statusText ? statusId : undefined}
          data-slot="avatar-stack-item"
          onClick={() => onItemClick?.(item)}
          className={avatarStackItemVariants({ size, ring, interactive })}
        >
          <span className="sr-only">{item.name}</span>
          <span aria-hidden="true" className="contents">
            <Avatar
              name={item.name}
              src={item.src}
              fallback={item.initials ?? item.name.trim().slice(0, 2).toUpperCase()}
              className={cn(
                "size-full border-foreground/10 dark:border-white/15",
                AVATAR_TONES[index % AVATAR_TONES.length],
              )}
            />
          </span>
          {item.status && <AvatarStatusDot status={item.status} size={size} ring={ring} />}
        </button>
      </DirectionalTooltip>
      {statusText && (
        <span id={statusId} className="sr-only">
          {statusText}
        </span>
      )}
    </>
  );
};

const OverflowPill = ({
  hiddenItems,
  shared,
  onOverflowClick,
}: {
  hiddenItems: AvatarStackItem[];
  shared: CellShared;
  onOverflowClick?: (hiddenItems: AvatarStackItem[]) => void;
}) => {
  const { size, ring, interactive, labels } = shared;
  return (
    <DirectionalTooltip
      content={labels.overflowNames(hiddenItems.map((m) => m.name))}
      side="top"
      delay={shared.tooltipDelay}
    >
      <button
        type="button"
        data-slot="avatar-stack-overflow"
        onClick={() => onOverflowClick?.(hiddenItems)}
        className={cn(
          avatarStackItemVariants({ size, ring, interactive }),
          "z-10 border border-solid border-border/85 bg-secondary font-mono font-semibold text-foreground tabular-nums dark:border-white/12 dark:bg-popover",
        )}
      >
        <span className="sr-only">{labels.overflow(hiddenItems.length)}</span>
        <span aria-hidden="true">+{hiddenItems.length}</span>
      </button>
    </DirectionalTooltip>
  );
};

export const AvatarStack = ({
  items,
  max = 4,
  size = "md",
  ring = "card",
  spacing = "normal",
  interactive = true,
  onItemClick,
  onOverflowClick,
  tooltipDelay = 160,
  labels,
  className,
  ...props
}: AvatarStackProps) => {
  const text = useMemo(() => ({ ...DEFAULT_AVATAR_STACK_LABELS, ...labels }), [labels]);
  const shared: CellShared = { size, ring, interactive, tooltipDelay, labels: text };
  const hidden = items.slice(max);

  return (
    <DirectionalTooltipProvider delay={tooltipDelay}>
      <div
        data-slot="avatar-stack"
        data-size={size}
        className={cn(avatarStackGroupVariants({ size, spacing }), className)}
        {...props}
      >
        {items.slice(0, max).map((item, index) => (
          <AvatarCell
            key={item.id}
            item={item}
            index={index}
            shared={shared}
            onItemClick={onItemClick}
          />
        ))}
        {hidden.length > 0 && (
          <OverflowPill hiddenItems={hidden} shared={shared} onOverflowClick={onOverflowClick} />
        )}
      </div>
    </DirectionalTooltipProvider>
  );
};
