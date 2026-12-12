"use client";

/**
 * DiffStatPreview：行内增删统计与悬浮 diff 预览的组合。
 * 悬停或键盘聚焦统计数字约 300ms（可通过 delay 调整）后弹出预览卡；
 * 指针移出后留有宽限（closeDelay），可以移入浮层内阅读长 diff。
 * 交互底座为 PreviewCard（@base-ui/react），动效遵循 prefers-reduced-motion 直接切换。
 */
import { cn } from "@matt-ui/utils";
import { PreviewCard } from "../preview-card/index.js";
import { DiffPreviewCard } from "./diff-preview-card.js";
import { DiffStat } from "./diff-stat.js";
import type { DiffStatPreviewProps } from "./diff-stat.types.js";
import {
  DIFF_STAT_PREVIEW_CLOSE_DELAY_MS,
  DIFF_STAT_PREVIEW_DELAY_MS,
} from "./diff-stat.variants.js";

export const DiffStatPreview = ({
  added,
  removed,
  hunks,
  fileName,
  size,
  delay = DIFF_STAT_PREVIEW_DELAY_MS,
  closeDelay = DIFF_STAT_PREVIEW_CLOSE_DELAY_MS,
  open,
  defaultOpen,
  onOpenChange,
  maxLines,
  className,
  ...props
}: DiffStatPreviewProps) => {
  // 与 DiffStat 一致：没有变更时整体不渲染（预览无从谈起）
  if (added <= 0 && removed <= 0) return null;

  return (
    <span data-slot="diff-stat-preview" className={cn("inline-flex", className)} {...props}>
      <PreviewCard
        open={open}
        defaultOpen={defaultOpen}
        onOpenChange={onOpenChange}
        delay={delay}
        closeDelay={closeDelay}
        side="bottom"
        align="start"
        sideOffset={6}
        className="p-0"
        trigger={
          <span
            // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 触发器必须可聚焦：键盘聚焦是浮层打开的无障碍硬性通道
            tabIndex={0}
            className="inline-flex cursor-default rounded-sm outline-none focus-visible:ring-1 focus-visible:ring-ring"
          >
            <DiffStat added={added} removed={removed} size={size} />
          </span>
        }
      >
        <DiffPreviewCard hunks={hunks} fileName={fileName} maxLines={maxLines} />
      </PreviewCard>
    </span>
  );
};
