/**
 * ToolCallLine 的样式定义。
 *
 * transcript 行的视觉基线：muted 基色、hover 整行提亮为前景色，
 * error 态以 destructive 取代 muted/hover 体系。行高与行距对齐终端
 * 流水账的密度（13px 字号、6 的行高）。
 */
import { cva } from "class-variance-authority";

/** 根行：flex 单行、超出裁切；颜色语义由 status 变体承载 */
export const toolCallLineRootVariants = cva(
  "group/tool-call-line flex h-6 w-full min-w-0 items-center gap-1.5 font-sans text-[13px] leading-6 transition-colors duration-(--ui-duration-fast) ease-out motion-reduce:transition-none",
  {
    variants: {
      status: {
        // 常规行：muted 基色，hover 整行提亮
        running: "text-muted-foreground hover:text-foreground",
        done: "text-muted-foreground hover:text-foreground",
        // 错误态：destructive 色，hover 保持 destructive 不再提亮
        error: "text-destructive",
      },
    },
    defaultVariants: { status: "done" },
  },
);

/** 行首图标容器：图标继承行色，错误态的错误图标醒目显示 */
export const toolCallLineIconVariants = cva(
  "inline-flex size-3.5 shrink-0 items-center justify-center opacity-70",
);

/** 动词+宾语文本：单行裁切，宾语随溢出省略 */
export const toolCallLineLabelVariants = cva("min-w-0 truncate");

/** 行尾 meta（计时/静态信息）：等宽数字、不换行、不参与 hover 提亮 */
export const toolCallLineMetaVariants = cva(
  "shrink-0 font-mono text-[11px] whitespace-nowrap tabular-nums opacity-80",
);
