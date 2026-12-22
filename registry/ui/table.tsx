// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * Table：语义化数据表格基元。组合式 parts API，自带可聚焦的横向滚动容器；
 * 排序、分页等重交互由 data-table 承担，本组件只负责语义与呈现。
 */

import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import { createContext, type ComponentProps, useContext } from "react";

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
export type TableDensity = "compact" | "comfortable";
export type TableVariant = "framed" | "plain";

export interface TableProps extends ComponentProps<"table"> {
  /** 行高与字号密度 */
  density?: TableDensity;
  /** 外框形态：framed 带圆角边框容器，plain 仅保留行分隔线 */
  variant?: TableVariant;
}

export type TableHeaderProps = ComponentProps<"thead">;

export type TableBodyProps = ComponentProps<"tbody">;

export type TableFooterProps = ComponentProps<"tfoot">;

export interface TableRowProps extends ComponentProps<"tr"> {
  /** 标记可交互行：指针光标与更明确的悬停反馈，点击行为由使用方 onClick 决定 */
  interactive?: boolean;
}

export type TableHeadProps = ComponentProps<"th">;

export type TableCellProps = ComponentProps<"td">;

export type TableCaptionProps = ComponentProps<"caption">;
const TableDensityContext = createContext<TableDensity>("comfortable");

export const Table = ({
  density = "comfortable",
  variant = "framed",
  className,
  children,
  ...props
}: TableProps) => (
  <div
    data-slot="table-scroll-area"
    data-variant={variant}
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    className={cn(tableScrollAreaVariants({ variant }))}
  >
    <TableDensityContext value={density}>
      <table
        data-slot="table"
        data-density={density}
        className={cn(tableVariants({ density }), className)}
        {...props}
      >
        {children}
      </table>
    </TableDensityContext>
  </div>
);

export const TableHeader = ({ className, ...props }: TableHeaderProps) => (
  <thead data-slot="table-header" className={cn(TABLE_HEADER_CLASS, className)} {...props} />
);

export const TableBody = ({ className, ...props }: TableBodyProps) => (
  <tbody data-slot="table-body" className={cn(TABLE_BODY_CLASS, className)} {...props} />
);

export const TableFooter = ({ className, ...props }: TableFooterProps) => (
  <tfoot data-slot="table-footer" className={cn(TABLE_FOOTER_CLASS, className)} {...props} />
);

export const TableRow = ({ interactive = false, className, ...props }: TableRowProps) => (
  <tr
    data-slot="table-row"
    data-interactive={interactive || undefined}
    className={cn(tableRowVariants({ interactive }), className)}
    {...props}
  />
);

export const TableHead = ({ className, ...props }: TableHeadProps) => {
  const density = useContext(TableDensityContext);
  return (
    <th
      data-slot="table-head"
      className={cn(TABLE_HEAD_BASE_CLASS, TABLE_DENSITY_CELL_CLASS[density], className)}
      {...props}
    />
  );
};

export const TableCell = ({ className, ...props }: TableCellProps) => {
  const density = useContext(TableDensityContext);
  return (
    <td
      data-slot="table-cell"
      className={cn(TABLE_CELL_BASE_CLASS, TABLE_DENSITY_CELL_CLASS[density], className)}
      {...props}
    />
  );
};

export const TableCaption = ({ className, ...props }: TableCaptionProps) => (
  <caption data-slot="table-caption" className={cn(TABLE_CAPTION_CLASS, className)} {...props} />
);
