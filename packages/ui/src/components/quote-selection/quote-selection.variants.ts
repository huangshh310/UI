/**
 * QuoteSelection 的样式与尺寸常量：玻璃浮条、引用 chip 与定位高亮。
 * 浮条质感沿用 SelectionActions 的发丝玻璃语言（card 表面 + backdrop-blur）。
 */
import { cva } from "class-variance-authority";

/** 引用全文的长度上限（字符数）：防超长引用撑爆 composer 与匹配成本 */
export const QUOTE_MAX_TEXT_LENGTH = 2000;

/** chip 预览文本的默认长度上限（折叠空白后） */
export const QUOTE_CHIP_PREVIEW_LENGTH = 28;

/** 浮条估算尺寸（用于视口钳制；真实宽度由内容决定并居中于该槽位） */
export const QUOTE_BAR_WIDTH_PX = 96;
export const QUOTE_BAR_HEIGHT_PX = 34;
/** 浮条与选区之间的间隙 */
export const QUOTE_BAR_GAP_PX = 8;
/** 视口边缘最小留白 */
export const QUOTE_BAR_VIEWPORT_MARGIN_PX = 8;

/** 定位高亮：闪烁节拍（毫秒）——亮/暗各两拍后整段高亮移除 */
export const QUOTE_LOCATE_FLASH_MS = 320;
/** 定位高亮：匹配输入长度上限，超出的输入直接视为找不到（防病态匹配） */
export const QUOTE_LOCATE_MAX_INPUT_LENGTH = 4000;

/** CSS Custom Highlight 注册名：亮拍与暗拍 */
export const QUOTE_HIGHLIGHT_NAME = "matt-ui-quote-locate";
export const QUOTE_HIGHLIGHT_DIM_NAME = "matt-ui-quote-locate-dim";

/** 焦点环（与仓库其他发丝浮层一致） */
export const QUOTE_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

/** 玻璃浮条外壳：fixed 定位由行内 style 提供（划词浮条瞬时生灭，不做进入过渡） */
export const quoteSelectionBarVariants = cva(
  "fixed z-(--ui-z-popover) inline-flex items-center gap-0.5 rounded-full border border-solid border-border/90 bg-card/95 p-1 shadow-[0_1px_2px_rgba(15,23,42,0.05),0_12px_32px_-12px_rgba(15,23,42,0.2)] backdrop-blur-xl dark:border-white/12 dark:shadow-[0_14px_36px_-10px_rgba(0,0,0,0.75)]",
);

/** 浮条内的胶囊按钮 */
export const quoteSelectionBarButtonVariants = cva(
  "inline-flex h-7 cursor-pointer items-center justify-center gap-1.5 rounded-full border border-solid border-transparent bg-transparent px-2.5 font-sans text-xs font-medium text-foreground/85 transition-[background-color,color,transform] duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground active:scale-[0.97] dark:hover:bg-white/[0.08]",
);

/** 引用 chip 外壳 */
export const quoteChipVariants = cva(
  "inline-flex max-w-full items-center gap-0.5 rounded-full border border-solid border-border/85 bg-secondary/70 py-0.5 pl-2 pr-0.5 text-xs text-foreground dark:border-white/12",
);

/** chip 定位按钮（承载预览文本） */
export const quoteChipLocateVariants = cva(
  "inline-flex min-w-0 cursor-pointer items-center gap-1 rounded-full border-none bg-transparent px-1 py-0.5 font-sans text-xs text-foreground transition-colors duration-(--ui-duration-fast) hover:text-signal",
);

/** chip 移除按钮 */
export const quoteChipRemoveVariants = cva(
  "inline-flex size-5 shrink-0 cursor-pointer items-center justify-center rounded-full border-none bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground",
);
