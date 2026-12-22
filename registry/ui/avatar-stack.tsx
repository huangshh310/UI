// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AvatarStack：支持在线状态指示、溢出计数与方向感知悬停提示的叠放头像组。
 * 成员数据与点击后的业务行为都由使用者提供，组件只负责叠放、折叠与提示。
 */

import { Avatar } from "@/components/ui/avatar";
import {
  DirectionalTooltip,
  DirectionalTooltipProvider,
} from "@/components/ui/directional-tooltip";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { type ComponentProps, useId, useMemo } from "react";

export const avatarStackGroupVariants = cva("inline-flex items-center", {
  variants: {
    size: {
      xs: "",
      sm: "",
      md: "",
      lg: "",
    },
    spacing: {
      tight: "",
      normal: "",
      loose: "",
    },
  },
  compoundVariants: [
    { size: "xs", spacing: "tight", class: "-space-x-2" },
    { size: "xs", spacing: "normal", class: "-space-x-1.5" },
    { size: "xs", spacing: "loose", class: "-space-x-0.5" },
    { size: "sm", spacing: "tight", class: "-space-x-2.5" },
    { size: "sm", spacing: "normal", class: "-space-x-2" },
    { size: "sm", spacing: "loose", class: "-space-x-1" },
    { size: "md", spacing: "tight", class: "-space-x-3.5" },
    { size: "md", spacing: "normal", class: "-space-x-2.5" },
    { size: "md", spacing: "loose", class: "-space-x-1.5" },
    { size: "lg", spacing: "tight", class: "-space-x-4" },
    { size: "lg", spacing: "normal", class: "-space-x-3" },
    { size: "lg", spacing: "loose", class: "-space-x-1.5" },
  ],
  defaultVariants: {
    size: "md",
    spacing: "normal",
  },
});

export const avatarStackItemVariants = cva(
  "relative inline-flex shrink-0 cursor-pointer items-center justify-center rounded-full border-0 p-0 shadow-[0_1px_3px_rgba(0,0,0,0.08)] outline-none transition-[transform,box-shadow] duration-(--ui-duration-fast) ease-[cubic-bezier(0.22,1,0.36,1)] focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none",
  {
    variants: {
      size: {
        xs: "size-6 text-[10px]",
        sm: "size-8 text-[11px]",
        md: "size-10 text-xs",
        lg: "size-12 text-sm",
      },
      ring: {
        card: "bg-card ring-2 ring-card",
        background: "bg-background ring-2 ring-background",
        none: "bg-card ring-0",
      },
      interactive: {
        true: "hover:z-20 hover:-translate-y-1 hover:scale-108 hover:shadow-[0_6px_14px_-4px_rgba(0,0,0,0.18)]",
        false: "",
      },
    },
    defaultVariants: {
      size: "md",
      ring: "card",
      interactive: true,
    },
  },
);

export const avatarStackStatusVariants = cva("absolute z-10 rounded-full", {
  variants: {
    status: {
      online: "bg-success",
      busy: "bg-destructive",
      away: "bg-warning",
      offline: "bg-muted-foreground/60",
    },
    size: {
      xs: "right-0 bottom-0 size-1.5 ring-[1.5px]",
      sm: "right-0 bottom-0 size-2 ring-2",
      md: "right-0.5 bottom-0.5 size-2.5 ring-2",
      lg: "right-0.5 bottom-0.5 size-3 ring-2",
    },
    ring: {
      card: "ring-card",
      background: "ring-background",
      none: "ring-card",
    },
  },
  defaultVariants: {
    status: "online",
    size: "md",
    ring: "card",
  },
});
export type AvatarStackSize = "xs" | "sm" | "md" | "lg";
export type AvatarStackRing = "card" | "background" | "none";
export type AvatarStackSpacing = "tight" | "normal" | "loose";
export type AvatarStackStatus = "online" | "busy" | "away" | "offline";

export interface AvatarStackItem {
  id: string;
  name: string;
  role?: string;
  src?: string;
  initials?: string;
  status?: AvatarStackStatus;
}

/** 组件内部生成的文案；含变量的文案为函数 */
export interface AvatarStackLabels {
  /** 在线状态的读屏文案 */
  status: Record<AvatarStackStatus, string>;
  /** 头像悬停提示：姓名与可选角色 */
  tooltip: (name: string, role?: string) => string;
  /** +N 溢出徽章的无障碍名称 */
  overflow: (count: number) => string;
  /** +N 溢出徽章悬停时列出的被折叠成员 */
  overflowNames: (names: string[]) => string;
}

export interface AvatarStackProps extends Omit<ComponentProps<"div">, "children"> {
  /** 成员头像列表 */
  items: AvatarStackItem[];
  /** 最多展示几个头像，超出部分折叠为 +N */
  max?: number;
  /** 尺寸预设 */
  size?: AvatarStackSize;
  /** 描边圆环底色（匹配所在容器背景） */
  ring?: AvatarStackRing;
  /** 头像叠放紧密度 */
  spacing?: AvatarStackSpacing;
  /** 是否启用悬停浮起交互 */
  interactive?: boolean;
  /** 点击单个头像时的回调 */
  onItemClick?: (item: AvatarStackItem) => void;
  /** 点击 +N 溢出计数徽章时的回调，参数为被折叠的成员 */
  onOverflowClick?: (hiddenItems: AvatarStackItem[]) => void;
  /** 提示浮层触发延迟（毫秒） */
  tooltipDelay?: number;
  /** 覆盖组件内部文案 */
  labels?: Partial<AvatarStackLabels>;
}
export const DEFAULT_AVATAR_STACK_LABELS: AvatarStackLabels = {
  status: { online: "在线", busy: "忙碌", away: "离开", offline: "离线" },
  tooltip: (name, role) => (role ? `${name} · ${role}` : name),
  overflow: (count) => `还有 ${count} 位成员`,
  overflowNames: (names) => names.join("、"),
};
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
