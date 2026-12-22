"use client";

/**
 * DataTable 单行与可展开详情子行渲染。
 */
import { cn } from "@matt-ui/utils";
import { flexRender, type Row } from "@tanstack/react-table";
import { ChevronRight } from "lucide-react";
import { Fragment, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import { DrawCheckbox } from "../draw-checkbox/index.js";
import type { DataTableFeatures } from "./data-table-body.js";
import { ALIGN_CLASS } from "./data-table-parts.js";
import type { DataTableColumn, DataTableDensity, DataTableLabels } from "./data-table.types.js";
import { dataTableCellVariants } from "./data-table.variants.js";

const isRowInteractiveTarget = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(
    target.closest(
      "button,a,input,select,textarea,label,[role='checkbox'],[role='switch'],[role='menuitem'],[contenteditable='true']",
    ),
  );

const createDataRowInteraction = <TData,>(original: TData, onRowClick?: (row: TData) => void) => ({
  onClick: onRowClick
    ? (event: MouseEvent<HTMLTableRowElement>) => {
        if (!isRowInteractiveTarget(event.target)) onRowClick(original);
      }
    : undefined,
  onKeyDown: onRowClick
    ? (event: KeyboardEvent<HTMLTableRowElement>) => {
        if (!isRowInteractiveTarget(event.target) && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onRowClick(original);
        }
      }
    : undefined,
});

const DataTableRowCells = <TData extends object>({
  row,
  columns,
  density,
}: {
  row: Row<DataTableFeatures, TData>;
  columns: DataTableColumn<TData>[];
  density: DataTableDensity;
}) => (
  <>
    {row.getAllCells().map((cell, idx) => {
      const align = columns[idx]?.align ?? "left";
      return (
        <td
          key={cell.id}
          className={cn(
            dataTableCellVariants({ density }),
            ALIGN_CLASS[align],
            align === "right" && "tabular-nums",
          )}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      );
    })}
  </>
);

const ExpandToggleCell = ({
  rowNumber,
  expanded,
  density,
  labels,
  onToggle,
}: {
  rowNumber: number;
  expanded: boolean;
  density: DataTableDensity;
  labels: DataTableLabels;
  onToggle: () => void;
}) => (
  <td className={cn("w-10 pr-1 pl-4", dataTableCellVariants({ density }))}>
    <button
      type="button"
      aria-expanded={expanded}
      aria-label={expanded ? labels.collapseRow(rowNumber) : labels.expandRow(rowNumber)}
      onClick={onToggle}
      className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <ChevronRight
        aria-hidden="true"
        className={cn(
          "size-3.5 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          expanded && "rotate-90 text-foreground",
        )}
      />
    </button>
  </td>
);

export interface DataTableRowProps<TData extends object> {
  row: Row<DataTableFeatures, TData>;
  rowNumber: number;
  columns: DataTableColumn<TData>[];
  density: DataTableDensity;
  striped: boolean;
  selectable: boolean;
  colSpan: number;
  expanded: boolean;
  labels: DataTableLabels;
  onToggleExpand?: () => void;
  renderSubRow?: (row: TData) => ReactNode;
  onRowClick?: (row: TData) => void;
}

const SelectRowCell = <TData extends object>({
  row,
  rowNumber,
  density,
  labels,
}: {
  row: Row<DataTableFeatures, TData>;
  rowNumber: number;
  density: DataTableDensity;
  labels: DataTableLabels;
}) => (
  <td className={cn("w-11 pr-2 pl-5", dataTableCellVariants({ density }))}>
    <DrawCheckbox
      aria-label={labels.selectRow(rowNumber)}
      checked={row.getIsSelected()}
      onCheckedChange={(checked) => row.toggleSelected(checked)}
    />
  </td>
);

const buildRowClassName = (striped: boolean, clickable: boolean) =>
  cn(
    "transition-colors duration-(--ui-duration-instant) hover:bg-muted/50 data-selected:bg-secondary/65 dark:hover:bg-white/[0.03] dark:data-selected:bg-white/[0.05]",
    striped && "even:bg-muted/35 dark:even:bg-white/[0.02]",
    clickable &&
      "cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  );

export const DataTableRow = <TData extends object>(props: DataTableRowProps<TData>) => {
  const { row, rowNumber, columns, density, striped, selectable, expanded, renderSubRow, labels } =
    props;
  const { onClick, onKeyDown } = createDataRowInteraction(row.original, props.onRowClick);

  return (
    <Fragment>
      <tr
        data-selected={row.getIsSelected() ? "" : undefined}
        data-expanded={expanded ? "" : undefined}
        tabIndex={props.onRowClick ? 0 : undefined}
        onClick={onClick}
        onKeyDown={onKeyDown}
        className={buildRowClassName(striped, Boolean(props.onRowClick))}
      >
        {renderSubRow && props.onToggleExpand && (
          <ExpandToggleCell
            rowNumber={rowNumber}
            expanded={expanded}
            density={density}
            labels={labels}
            onToggle={props.onToggleExpand}
          />
        )}
        {selectable && (
          <SelectRowCell row={row} rowNumber={rowNumber} density={density} labels={labels} />
        )}
        <DataTableRowCells row={row} columns={columns} density={density} />
      </tr>
      {renderSubRow && expanded && (
        <tr className="bg-muted/30 dark:bg-white/[0.02]">
          <td colSpan={props.colSpan} className="px-6 py-4 text-xs text-foreground">
            {renderSubRow(row.original)}
          </td>
        </tr>
      )}
    </Fragment>
  );
};
