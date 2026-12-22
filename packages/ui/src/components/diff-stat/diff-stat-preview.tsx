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

const renderDiffStatTrigger = ({
  added,
  removed,
  size,
  formatValue,
  labels,
}: Pick<DiffStatPreviewProps, "added" | "removed" | "size" | "formatValue" | "labels">) => (
  <span
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- 触发器必须可聚焦：键盘聚焦是浮层打开的无障碍硬性通道
    tabIndex={0}
    className="inline-flex cursor-default rounded-sm outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <DiffStat
      added={added}
      removed={removed}
      size={size}
      formatValue={formatValue}
      labels={labels}
    />
  </span>
);

const nativeSpanProps = (props: DiffStatPreviewProps) => {
  const {
    added: _added,
    removed: _removed,
    hunks: _hunks,
    fileName: _fileName,
    size: _size,
    delay: _delay,
    closeDelay: _closeDelay,
    open: _open,
    defaultOpen: _defaultOpen,
    onOpenChange: _onOpenChange,
    maxLines: _maxLines,
    formatValue: _formatValue,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
};

export const DiffStatPreview = (props: DiffStatPreviewProps) => {
  // 与 DiffStat 一致：没有变更时整体不渲染（预览无从谈起）
  if (props.added <= 0 && props.removed <= 0) return null;

  return (
    <span
      data-slot="diff-stat-preview"
      className={cn("inline-flex", props.className)}
      {...nativeSpanProps(props)}
    >
      <PreviewCard
        open={props.open}
        defaultOpen={props.defaultOpen}
        onOpenChange={props.onOpenChange}
        delay={props.delay ?? DIFF_STAT_PREVIEW_DELAY_MS}
        closeDelay={props.closeDelay ?? DIFF_STAT_PREVIEW_CLOSE_DELAY_MS}
        side="bottom"
        align="start"
        sideOffset={6}
        className="p-0"
        trigger={renderDiffStatTrigger(props)}
      >
        <DiffPreviewCard
          hunks={props.hunks}
          fileName={props.fileName}
          maxLines={props.maxLines}
          formatValue={props.formatValue}
          labels={props.labels}
        />
      </PreviewCard>
    </span>
  );
};
