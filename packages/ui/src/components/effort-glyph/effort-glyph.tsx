/**
 * EffortGlyph：用一组递增高度的细竖条（类似信号强度图标）表示推理强度档位的微件。
 *
 * 灵感来源：t3code 的 EffortGlyph（MIT 授权，apps/web/src/components/chat/EffortGlyph.tsx），
 * 按 matt-ui 约定重新实现：档位解析收敛为公开 Props 契约而非服务端描述符，
 * 几何尺寸整像素步进保证 1x 屏锐利，着色只消费 --ui-* 语义 Token。
 *
 * 微件定位：纯展示、零交互底座，语义化 role=img 暴露当前档位名。
 */

import { cn } from "@matt-ui/utils";
import { Zap } from "lucide-react";
import type { CSSProperties } from "react";
import type { EffortGlyphLevel, EffortGlyphProps } from "./effort-glyph.types.js";
import {
  DEFAULT_EFFORT_GLYPH_LABELS,
  EFFORT_GLYPH_BOLT_SIZES,
  EFFORT_GLYPH_HEIGHTS,
  effortGlyphVariants,
} from "./effort-glyph.variants.js";

/** 关闭档：所有竖条保持未点亮 */
const OFF_LEVELS = new Set(["off", "none"]);
/** 具名超标档：超出竖条标尺的量级（ultra/max 等），全部实心并以名称区分 */
const FULL_LEVELS = new Set(["ultra", "max"]);
/** 普通档位的填充条数（未截断前） */
const ORDERED_FILL: Record<string, number> = { low: 1, medium: 2, high: 3, xhigh: 4 };

/** 竖条几何：条宽 2px、中心步进 4px，都是整像素，保证 1x 屏锐利 */
const BAR_WIDTH = 2;
const BAR_STEP = 4;
/** 条基线在盒底上方的内缩距离：让条底落在文字基线上 */
const BASELINE_INSET = 2;
const MIN_BARS = 2;
const MAX_BARS = 7;

/** 档位 → 实心条数：关闭档 0 条，具名超标档填满，未识别档位同样填满并按名称区分 */
const resolveFilled = (level: EffortGlyphLevel, count: number): number => {
  if (OFF_LEVELS.has(level)) return 0;
  if (FULL_LEVELS.has(level) || ORDERED_FILL[level] === undefined) return count;
  return Math.min(ORDERED_FILL[level]!, count);
};

/**
 * 竖条高度按整像素步进递增。
 * 逐条四舍五入会混出 1px 与 2px 两种步距，所以只对步距取整一次再统一递推。
 */
const barHeights = (count: number, maxBar: number): number[] => {
  const step = Math.max(1, Math.round(maxBar / 2 / Math.max(count - 1, 1)));
  return Array.from({ length: count }, (_, index) => maxBar - (count - 1 - index) * step);
};

/**
 * fast 模式的闪电：level=ultra 时在背后偏移叠一枚浅色重影，
 * 一眼区分「快」与「又快又深」。
 */
const EffortBolt = ({ ultra, size }: { ultra: boolean; size: number }) => (
  <span
    aria-hidden="true"
    className="relative inline-flex shrink-0 align-middle"
    style={{ width: ultra ? size + 3 : size, height: size }}
  >
    {ultra && (
      <Zap
        className="absolute top-0 left-0 fill-current stroke-none opacity-30"
        style={{ width: size, height: size }}
      />
    )}
    <Zap
      className={cn("absolute top-0 fill-current stroke-none", ultra ? "left-[3px]" : "left-0")}
      style={{ width: size, height: size }}
    />
  </span>
);

/**
 * 单根档位条：未填充条与已填充条同为实心，仅靠不透明度拉开层次
 * （对齐 t3code 的 EffortGlyph：空心描边在 2px 条宽下会读成「断裂的框」，
 * 实心 40% 才是「信号强度图标」的语义）。
 */
const EffortBar = ({
  x,
  y,
  height,
  active,
}: {
  x: number;
  y: number;
  height: number;
  active: boolean;
}) => (
  <rect
    x={x}
    y={y}
    width={BAR_WIDTH}
    height={height}
    fill="currentColor"
    opacity={active ? 1 : 0.4}
  />
);

/**
 * ultra 档的浅色重影：整组竖条向左偏移 2px 的实心拷贝，
 * 与正身叠出「又快又深」的最后一级区分度。
 */
const EffortGhostBars = ({ heights, maxBar }: { heights: number[]; maxBar: number }) => (
  <>
    {heights.map((barHeight, index) => (
      <rect
        key={index}
        x={index * BAR_STEP}
        y={maxBar - barHeight}
        width={BAR_WIDTH}
        height={barHeight}
        fill="currentColor"
        opacity={0.3}
      />
    ))}
  </>
);

/** 竖条形态：SVG 承载整像素几何，role=img 暴露档位语义 */
const EffortBars = ({
  level,
  count,
  size,
  tone,
  ariaLabel,
  className,
  style,
}: {
  level: EffortGlyphLevel;
  count: number;
  size: "xs" | "sm" | "md";
  tone: "inherit" | "muted" | "signal";
  ariaLabel: string;
  className?: string;
  style?: CSSProperties;
}) => {
  const clampedCount = Math.min(MAX_BARS, Math.max(MIN_BARS, Math.round(count)));
  const height = EFFORT_GLYPH_HEIGHTS[size];
  const maxBar = height - BASELINE_INSET;
  const baseWidth = BAR_STEP * clampedCount - (BAR_STEP - BAR_WIDTH);
  const filled = resolveFilled(level, clampedCount);
  // ultra 档在竖条形态下同样要有「浅色重影」：全部实心条与 max/未识别档
  // 在像素层面完全相同，没有重影就失去档位的最后一级区分度。
  // 重影是向左偏移 2px 的浅色实心拷贝，画布需要相应加宽。
  const ultra = level === "ultra";
  const width = ultra ? baseWidth + 2 : baseWidth;
  const heights = barHeights(clampedCount, maxBar);

  return (
    <svg
      // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- svg 不是文档级 img 元素，role=img 才能把整组竖条当作一个档位图标报出
      role="img"
      aria-label={ariaLabel}
      data-slot="effort-glyph"
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className={cn(effortGlyphVariants({ tone }), className)}
      style={style}
    >
      {ultra && <EffortGhostBars heights={heights} maxBar={maxBar} />}
      {heights.map((barHeight, index) => (
        <EffortBar
          key={index}
          x={index * BAR_STEP + (ultra ? 2 : 0)}
          y={maxBar - barHeight}
          height={barHeight}
          active={index < filled}
        />
      ))}
    </svg>
  );
};

export const EffortGlyph = ({
  level,
  count = 4,
  fast = false,
  size = "sm",
  tone = "inherit",
  labels,
  "aria-label": ariaLabelProp,
  className,
  style,
}: EffortGlyphProps) => {
  const ariaLabel = ariaLabelProp ?? (labels?.level ?? DEFAULT_EFFORT_GLYPH_LABELS.level)(level);

  // fast 模式：闪电替代竖条，语义同样由 role=img 暴露
  if (fast) {
    return (
      <span
        // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role -- span 承载闪电图标组合，role=img 才能作为单个档位图标报出
        role="img"
        aria-label={ariaLabel}
        data-slot="effort-glyph"
        className={cn("inline-flex", effortGlyphVariants({ tone }), className)}
        style={style}
      >
        <EffortBolt ultra={level === "ultra"} size={EFFORT_GLYPH_BOLT_SIZES[size]} />
      </span>
    );
  }

  return (
    <EffortBars
      level={level}
      count={count}
      size={size}
      tone={tone}
      ariaLabel={ariaLabel}
      className={className}
      style={style}
    />
  );
};
