/**
 * EffortGlyph 的样式定义。
 *
 * 只承担着色语义；几何尺寸（条宽、间距、高度步进）在组件内以整像素计算，
 * 保证 1x 屏幕渲染锐利，不依赖缩放后的抗锯齿。
 */
import { cva } from "class-variance-authority";
import type { EffortGlyphLabels } from "./effort-glyph.types.js";

/** 默认文案 */
export const DEFAULT_EFFORT_GLYPH_LABELS: EffortGlyphLabels = {
  level: (level) => `推理强度 ${level}`,
};

export const effortGlyphVariants = cva("shrink-0", {
  variants: {
    tone: {
      inherit: "text-current",
      muted: "text-muted-foreground",
      signal: "text-signal",
    },
  },
  defaultVariants: { tone: "inherit" },
});

/** 各尺寸的 SVG 高度（px）；条基线内缩 2px，让条底对齐文字基线 */
export const EFFORT_GLYPH_HEIGHTS = { xs: 12, sm: 14, md: 18 } as const;

/** fast 模式的闪电尺寸阶梯，跟随档位条高度 */
export const EFFORT_GLYPH_BOLT_SIZES = { xs: 10, sm: 12, md: 14 } as const;
