"use client";

/**
 * Table：语义化数据表格基元。组合式 parts API，自带可聚焦的横向滚动容器；
 * 排序、分页等重交互由 data-table 承担，本组件只负责语义与呈现。
 */
import { cn } from "@matt-ui/utils";
import { createContext, useContext } from "react";
import type {
  TableBodyProps,
  TableCaptionProps,
  TableCellProps,
  TableDensity,
  TableFooterProps,
  TableHeadProps,
  TableHeaderProps,
  TableProps,
  TableRowProps,
} from "./table.types.js";
import {
  TABLE_BODY_CLASS,
  TABLE_CAPTION_CLASS,
  TABLE_CELL_BASE_CLASS,
  TABLE_DENSITY_CELL_CLASS,
  TABLE_FOOTER_CLASS,
  TABLE_HEAD_BASE_CLASS,
  TABLE_HEADER_CLASS,
  tableRowVariants,
  tableScrollAreaVariants,
  tableVariants,
} from "./table.variants.js";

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
