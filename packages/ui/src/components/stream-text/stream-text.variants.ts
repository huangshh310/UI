/**
 * StreamText 的样式定义：词单元内联排版与脉冲光标。
 */
import { cva } from "class-variance-authority";

/** 容器：inline 以便嵌入任意文本流；词边界允许自然换行 */
export const streamTextVariants = cva("inline font-sans text-foreground", {
  variants: {},
  defaultVariants: {},
});

/** 词单元保持不拆分（空格在词外自然换行），竖向对齐继承文本流 */
export const STREAM_WORD_CLASS = "inline whitespace-pre-wrap";

/** 流式末尾的脉冲光标：细竖条呼吸明暗，提示输出仍在继续 */
export const STREAM_CURSOR_CLASS =
  "ml-0.5 inline-block h-[1em] w-[2px] translate-y-[0.15em] animate-pulse rounded-full bg-current align-baseline motion-reduce:animate-none";
