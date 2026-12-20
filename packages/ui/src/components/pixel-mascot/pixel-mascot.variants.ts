/**
 * PixelMascot 的样式定义：共用配色、情绪默认文案与注入的关键帧样式表。
 *
 * 角色身体色属于插画资产，随角色定义在 pixel-mascot-characters.ts；
 * 这里只保留四角色共用的墨色、高光与受光颜色。
 * 动画刻意使用 step-end（硬切换）而不是平滑过渡：像素画的运动感来自
 * 逐帧跳变本身，插值会破坏像素的利落边缘并产生亚像素模糊。
 */
import type { PixelMascotLabels } from "./pixel-mascot.types.js";

/** 像素网格边长：SVG viewBox 永远是 16×16 */
export const PIXEL_MASCOT_GRID = 16;

/** 眼睛、嘴线的墨色：近黑深棕，在四种身体色上都保持最大反差 */
export const PIXEL_MASCOT_INK = "#2b2013";
/** 眼睛高光：纯白，与墨色构成五官的最高反差对 */
export const PIXEL_MASCOT_GLINT = "#ffffff";

/**
 * 顶光与左光：沿轮廓受光边铺的极窄高光条（0.08 / 0.06 格）。
 * 不透明度按暖白调低：身体本身就是中明度暖黄，纯白高光会过曝。
 */
export const PIXEL_MASCOT_TOP_LIGHT = "rgba(255,253,242,0.38)";
export const PIXEL_MASCOT_LEFT_LIGHT = "rgba(255,253,242,0.16)";

/** 各情绪的默认可访问名称，可经 labels 覆盖 */
export const DEFAULT_PIXEL_MASCOT_LABELS: PixelMascotLabels = {
  idle: "空闲的吉祥物",
  working: "工作中的吉祥物",
  happy: "开心的吉祥物",
  error: "出错的吉祥物",
};

/** 眨眼循环周期（毫秒）：周期内约 4% 的时间眼睛闭合 */
export const PIXEL_MASCOT_BLINK_MS = 5400;
/** 眨眼相位错开的步进数：实例 hash 取模后映射为负延迟 */
export const PIXEL_MASCOT_BLINK_PHASES = 5400;

/**
 * 组件注入的关键帧样式表。React 19 会按 precedence 去重提升到 head，
 * 多实例共存只保留一份。
 *
 * - bob：半像素浮动，idle 的呼吸感
 * - hop：整像素跳步，working 的急促感
 * - eyes-open/eyes-closed：两帧硬切换的眨眼（闭合只占周期约 4%）
 * - mouth-rest/mouth-talk：咀嚼两帧交替，只有 working 渲染
 */
export const PIXEL_MASCOT_STYLE_TEXT = `
@keyframes mpm-bob{
  0%{transform:translateY(0)}
  50%{transform:translateY(-0.5px)}
}
@keyframes mpm-hop{
  0%{transform:translateY(0)}
  50%{transform:translateY(-1.5px)}
}
@keyframes mpm-eyes-open{
  0%{opacity:1}
  96%{opacity:0}
  98.5%{opacity:1}
}
@keyframes mpm-eyes-closed{
  0%{opacity:0}
  96%{opacity:1}
  98.5%{opacity:0}
}
@keyframes mpm-mouth-rest{
  0%{opacity:1}
  50%{opacity:0}
}
@keyframes mpm-mouth-talk{
  0%{opacity:0}
  50%{opacity:1}
}
.mpm-bob{animation:mpm-bob 3.6s step-end infinite}
.mpm-hop{animation:mpm-hop 1.1s step-end infinite}
.mpm-eyes-open{animation:mpm-eyes-open ${PIXEL_MASCOT_BLINK_MS / 1000}s step-end infinite}
.mpm-eyes-closed{opacity:0;animation:mpm-eyes-closed ${PIXEL_MASCOT_BLINK_MS / 1000}s step-end infinite}
.mpm-mouth-rest{animation:mpm-mouth-rest 620ms step-end infinite}
.mpm-mouth-talk{opacity:0;animation:mpm-mouth-talk 620ms step-end infinite}
@media (prefers-reduced-motion: reduce){
  .mpm-bob,.mpm-hop,.mpm-eyes-open,.mpm-eyes-closed,.mpm-mouth-rest,.mpm-mouth-talk{animation:none !important}
  .mpm-eyes-closed,.mpm-mouth-talk{opacity:0}
}
`.trim();
