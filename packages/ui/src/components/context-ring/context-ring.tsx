"use client";

/**
 * ContextRing：上下文窗口用量的微型环形表盘。
 *
 * 灵感来源：monocode 的 ContextMeter 与 synara 的 ContextWindowMeter（均为 MIT 授权），
 * 按 matt-ui 约定重新实现：着色只消费 --ui-* 语义 Token、浮层复用项目 Popover 的表面质感，
 * 并加入配速刻度——按时间均匀消耗时此刻「应该」的用量，一眼看出超前还是落后。
 *
 * 设计原则：无数据时渲染空环而非猜测值——猜出来的数字不如没有。
 * 交互底座：@base-ui/react Popover，承载悬停/聚焦查看明细与压缩操作。
 */

import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { useState } from "react";
import type { ReactNode } from "react";
import type { ContextRingProps } from "./context-ring.types.js";
import {
  CONTEXT_RING_ARC_CLASS,
  CONTEXT_RING_COMPACT_CLASS,
  CONTEXT_RING_POPUP_CLASS,
  CONTEXT_RING_TRIGGER_CLASS,
  contextRingToneVariants,
  formatRingTokens,
  resolveContextRingTone,
  type ContextRingTone,
} from "./context-ring.variants.js";

/**
 * 环形几何：viewBox 固定 16×16，通过 width/height 属性整体缩放。
 * 半径比「撑满 viewBox」小半像素档（6.4 而非 7）：环与文字基线之间
 * 留出空气，圆头端点也不会被画布裁切。
 */
const VIEW_SIZE = 16;
const CENTER = VIEW_SIZE / 2;
const STROKE = 2.2;
const RADIUS = 6.4;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

/**
 * 坐标取整到小数点后三位：RSC 载荷与 SSR HTML 的浮点序列化精度不同，
 * 不经取整的话服务端与客户端会算出相差 1e-15 的属性值，触发水合不匹配。
 */
const round3 = (value: number): number => Math.round(value * 1000) / 1000;

/**
 * 配速刻度：环上一枚内外跨越弧线的径向短线。
 * 整周按 paceAt 比例分布，SVG 整体 -90° 旋转后 0 点在正上方。
 */
const RingPaceTick = ({ paceAt }: { paceAt: number }) => {
  const angle = Math.min(1, Math.max(0, paceAt)) * 2 * Math.PI;
  // 刻度跨越环带内外各 1.6：收紧到画布安全区，圆头端点不被 viewBox 裁切
  const inner = RADIUS - 1.6;
  const outer = RADIUS + 1.6;
  return (
    <line
      data-slot="context-ring-pace"
      x1={round3(CENTER + inner * Math.cos(angle))}
      y1={round3(CENTER + inner * Math.sin(angle))}
      x2={round3(CENTER + outer * Math.cos(angle))}
      y2={round3(CENTER + outer * Math.sin(angle))}
      strokeWidth={1.25}
      strokeLinecap="round"
      className="stroke-foreground opacity-60"
    />
  );
};

interface RingSvgProps {
  ratio: number;
  size: number;
  tone?: ContextRingTone;
  paceAt?: number;
}

/** 环形表盘本体：浅灰轨道 + 用量前景弧 + 可选配速刻度；空用量不画弧（圆头端点会留下假点） */
const RingSvg = ({ ratio, size, tone = "primary", paceAt }: RingSvgProps) => {
  const clamped = Math.min(1, Math.max(0, ratio));

  return (
    <svg
      aria-hidden="true"
      width={size}
      height={size}
      viewBox={`0 0 ${VIEW_SIZE} ${VIEW_SIZE}`}
      className={contextRingToneVariants({ tone })}
      data-tone={tone}
    >
      <circle
        cx={CENTER}
        cy={CENTER}
        r={RADIUS}
        fill="none"
        strokeWidth={STROKE}
        className="stroke-border dark:stroke-white/14"
      />
      {clamped > 0 && (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          fill="none"
          stroke="currentColor"
          strokeWidth={STROKE}
          strokeLinecap="round"
          strokeDasharray={CIRCUMFERENCE}
          strokeDashoffset={CIRCUMFERENCE * (1 - clamped)}
          className={CONTEXT_RING_ARC_CLASS}
        />
      )}
      {paceAt !== undefined && <RingPaceTick paceAt={paceAt} />}
    </svg>
  );
};

/** 配速提示：用量比例与配速刻度的差值，换算成百分点的超前/落后描述 */
const paceHint = (ratio: number, paceAt: number): string => {
  const delta = ratio - paceAt;
  const points = Math.round(Math.abs(delta) * 100);
  if (points === 0) return `配速参考 ${Math.round(paceAt * 100)}% · 与配速持平`;
  return `配速参考 ${Math.round(paceAt * 100)}% · ${delta > 0 ? "超前" : "落后"} ${points} 个百分点`;
};

/** 无数据态：静态空环 + 未知文案；不猜测数字，也不提供空洞的浮层 */
const EmptyRing = ({
  size,
  paceAt,
  label,
  className,
}: {
  size: number;
  paceAt?: number;
  label?: string;
  className?: string;
}) => (
  <span
    // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- span 承载环形图标组合，role=img 才能作为单个用量图标报出
    role="img"
    aria-label={label ?? "上下文用量未知"}
    data-slot="context-ring"
    className={cn("inline-flex shrink-0 align-middle", className)}
  >
    <RingSvg ratio={0} size={size} paceAt={paceAt} />
  </span>
);

interface PopupContentProps {
  pct: number;
  usage: string;
  ratio: number;
  paceAt?: number;
  details?: ReactNode;
  onCompact?: () => void;
  onClose: () => void;
}

/** 浮层明细：百分比、已用/总量、配速提示、自定义明细与压缩操作 */
const PopupContent = ({
  pct,
  usage,
  ratio,
  paceAt,
  details,
  onCompact,
  onClose,
}: PopupContentProps) => (
  <div className="flex flex-col gap-0.5">
    <span className="text-xs font-medium text-muted-foreground">上下文窗口</span>
    <div className="flex items-baseline gap-1.5">
      <span className="text-sm font-semibold text-foreground tabular-nums">{pct}%</span>
      <span className="font-mono text-xs text-muted-foreground tabular-nums">{usage}</span>
    </div>
    {paceAt !== undefined && (
      <span className="text-xs leading-snug text-muted-foreground">{paceHint(ratio, paceAt)}</span>
    )}
    {details}
    {onCompact && (
      <button
        type="button"
        className={CONTEXT_RING_COMPACT_CLASS}
        onClick={() => {
          onClose();
          onCompact();
        }}
      >
        立即压缩
      </button>
    )}
  </div>
);

/** 明细浮层：Portal + 定位 + 表面质感，内容交给 PopupContent */
const DetailPopup = (props: PopupContentProps) => (
  <Popover.Portal>
    <Popover.Positioner
      side="top"
      align="end"
      sideOffset={6}
      className="z-(--ui-z-popover) outline-none"
    >
      <Popover.Popup className={CONTEXT_RING_POPUP_CLASS}>
        <PopupContent {...props} />
      </Popover.Popup>
    </Popover.Positioner>
  </Popover.Portal>
);

interface ActiveRingProps {
  value: number;
  max: number;
  paceAt?: number;
  onCompact?: () => void;
  details?: ReactNode;
  size: number;
  label?: string;
  className?: string;
}

/** 有数据态：按钮触发器 + 悬停/聚焦/点击打开的明细浮层 */
const ActiveRing = ({
  value,
  max,
  paceAt,
  onCompact,
  details,
  size,
  label,
  className,
}: ActiveRingProps) => {
  const [open, setOpen] = useState(false);

  const safeMax = Math.max(1, max);
  const ratio = value / safeMax;
  const pct = Math.round(ratio * 100);
  const tone = resolveContextRingTone(ratio);
  const usage = `${formatRingTokens(value)} / ${formatRingTokens(safeMax)}`;
  const ariaLabel = label ?? `上下文用量 ${pct}%（${usage}）`;

  return (
    <Popover.Root open={open} onOpenChange={(next) => setOpen(next)}>
      <Popover.Trigger
        data-slot="context-ring"
        aria-label={ariaLabel}
        openOnHover
        delay={150}
        closeDelay={100}
        className={cn(CONTEXT_RING_TRIGGER_CLASS, className)}
      >
        <RingSvg ratio={ratio} size={size} tone={tone} paceAt={paceAt} />
      </Popover.Trigger>
      <DetailPopup
        pct={pct}
        usage={usage}
        ratio={ratio}
        paceAt={paceAt}
        details={details}
        onCompact={onCompact}
        onClose={() => setOpen(false)}
      />
    </Popover.Root>
  );
};

export const ContextRing = ({ value, max = 200000, ...rest }: ContextRingProps) => {
  // 无数据：渲染空环而非猜测值——猜出来的数字不如没有
  if (value === null) {
    return (
      <EmptyRing
        size={rest.size ?? 16}
        paceAt={rest.paceAt}
        label={rest.label}
        className={rest.className}
      />
    );
  }
  return <ActiveRing value={value} max={max} size={rest.size ?? 16} {...rest} />;
};
