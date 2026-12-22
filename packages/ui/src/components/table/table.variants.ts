/**
 * Table 的样式定义：发丝级行分隔线、悬停与选中行反馈、紧凑/舒适两档密度。
 */
import { cva } from "class-variance-authority";
import type { TableDensity } from "./table.types.js";

export const tableScrollAreaVariants = cva(
  "relative w-full overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring",
  {
    variants: {
      variant: {
        framed: "rounded-xl border border-solid border-border/80 dark:border-white/12",
        plain: "",
      },
    },
    defaultVariants: {
      variant: "framed",
    },
  },
);

export const tableVariants = cva("w-full caption-bottom border-collapse font-sans text-sm", {
  variants: {
    density: {
      compact: "text-xs",
      comfortable: "text-[13px]",
    },
  },
  defaultVariants: {
    density: "comfortable",
  },
});

export const TABLE_HEADER_CLASS =
  "bg-muted/40 [&_[data-slot=table-row]]:border-border/80 dark:bg-white/[0.03]";

export const TABLE_BODY_CLASS = "[&_[data-slot=table-row]:last-child]:border-0";

export const TABLE_FOOTER_CLASS =
  "border-t-2 border-solid border-border font-medium text-foreground [&_[data-slot=table-row]:last-child]:border-0";

export const tableRowVariants = cva(
  "border-b border-solid border-border/70 text-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent/45 data-[state=selected]:bg-accent motion-reduce:transition-none dark:border-white/8 dark:data-[state=selected]:bg-accent/70",
  {
    variants: {
      interactive: {
        true: "cursor-pointer",
        false: "",
      },
    },
    defaultVariants: {
      interactive: false,
    },
  },
);

export const TABLE_HEAD_BASE_CLASS =
  "align-middle text-left font-medium whitespace-nowrap text-muted-foreground";

export const TABLE_CELL_BASE_CLASS = "align-middle whitespace-nowrap";

export const TABLE_CAPTION_CLASS = "mt-2.5 text-left text-xs text-muted-foreground";

/** 密度到行高/内距的映射，通过上下文分发给表头与单元格 */
export const TABLE_DENSITY_CELL_CLASS: Record<TableDensity, string> = {
  compact: "h-8 px-2.5",
  comfortable: "h-10 px-3",
};
