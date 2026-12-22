"use client";

/**
 * AdvancedDataTable 表头与行渲染子部件。
 */
import { cn } from "@matt-ui/utils";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  type Header,
  type Row,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ChevronsUpDown } from "lucide-react";
import type { KeyboardEvent, MouseEvent } from "react";
import { DrawCheckbox } from "../draw-checkbox/index.js";
import type { AdvancedDataTableLabels, AdvancedTableColumn } from "./advanced-data-table.types.js";
import { ADV_FOCUS_RING } from "./advanced-data-table.variants.js";
import { AdvEmptyRow } from "./advanced-table-states.js";

const filterFn_facetMatch = (
  row: { getValue: (columnId: string) => unknown },
  columnId: string,
  filterValue: unknown,
) => {
  if (!Array.isArray(filterValue) || filterValue.length === 0) return true;
  return filterValue.includes(String(row.getValue(columnId) ?? ""));
};

export const ADV_TABLE_FEATURES = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString, facetMatch: filterFn_facetMatch },
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});

export type AdvTableFeatures = typeof ADV_TABLE_FEATURES;

const ALIGN_MAP = { left: "text-left", center: "text-center", right: "text-right" } as const;

const isInteractiveTarget = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(
    target.closest(
      "button,a,input,select,textarea,label,[role='checkbox'],[role='switch'],[role='menuitem'],[contenteditable='true']",
    ),
  );

const AdvHeaderCell = <TData extends object>({
  col,
  sorted,
  onSort,
}: {
  col: AdvancedTableColumn<TData>;
  sorted: false | "asc" | "desc";
  onSort: () => void;
}) => {
  const align = col.align ?? "left";
  return (
    <th
      scope="col"
      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
      className={cn(
        "h-10 px-4 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
        ALIGN_MAP[align],
      )}
    >
      {col.sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "group -mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-solid border-transparent bg-transparent px-1.5 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent/70 hover:text-foreground",
            ADV_FOCUS_RING,
            align === "right" && "ml-auto flex-row-reverse",
            sorted && "text-foreground",
          )}
        >
          <span>{col.header}</span>
          {sorted === "asc" ? (
            <ArrowUp aria-hidden="true" className="size-3.5 text-signal" />
          ) : sorted === "desc" ? (
            <ArrowDown aria-hidden="true" className="size-3.5 text-signal" />
          ) : (
            <ChevronsUpDown
              aria-hidden="true"
              className="size-3.5 opacity-40 transition-opacity group-hover:opacity-80"
            />
          )}
        </button>
      ) : (
        col.header
      )}
    </th>
  );
};

export const AdvHead = <TData extends object>({
  headers,
  colMap,
  selectable,
  allSelected,
  someSelected,
  selectAllLabel,
  onToggleAll,
}: {
  headers: Header<AdvTableFeatures, TData, unknown>[];
  colMap: Map<string, AdvancedTableColumn<TData>>;
  selectable: boolean;
  allSelected: boolean;
  someSelected: boolean;
  selectAllLabel: string;
  onToggleAll: (checked: boolean) => void;
}) => (
  <thead>
    <tr className="border-b border-solid border-border/80 bg-muted/50 dark:border-white/10 dark:bg-white/[0.03]">
      {selectable && (
        <th scope="col" className="h-10 w-11 pr-2 pl-5 text-left">
          <DrawCheckbox
            tone="signal"
            aria-label={selectAllLabel}
            checked={allSelected}
            indeterminate={someSelected}
            onCheckedChange={onToggleAll}
          />
        </th>
      )}
      {headers.map((header) => {
        const col = colMap.get(header.column.id);
        if (!col) return null;
        return (
          <AdvHeaderCell
            key={header.id}
            col={col}
            sorted={header.column.getIsSorted()}
            onSort={() => header.column.toggleSorting()}
          />
        );
      })}
    </tr>
  </thead>
);

const AdvRowCells = <TData extends object>({
  row,
  colMap,
  padClass,
}: {
  row: Row<AdvTableFeatures, TData>;
  colMap: Map<string, AdvancedTableColumn<TData>>;
  padClass: string;
}) => (
  <>
    {row.getVisibleCells().map((cell) => {
      const col = colMap.get(cell.column.id);
      if (!col) return null;
      const align = col.align ?? "left";
      return (
        <td
          key={cell.id}
          className={cn(
            "px-4 text-foreground first:pl-5 last:pr-5",
            padClass,
            ALIGN_MAP[align],
            align === "right" && "tabular-nums",
          )}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      );
    })}
  </>
);

const createAdvRowHandlers = <TData,>(original: TData, onRowClick?: (row: TData) => void) => ({
  onClick: onRowClick
    ? (event: MouseEvent<HTMLTableRowElement>) => {
        if (!isInteractiveTarget(event.target)) onRowClick(original);
      }
    : undefined,
  onKeyDown: onRowClick
    ? (event: KeyboardEvent<HTMLTableRowElement>) => {
        if (!isInteractiveTarget(event.target) && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onRowClick(original);
        }
      }
    : undefined,
});

const AdvRow = <TData extends object>({
  row,
  rowNumber,
  colMap,
  selectable,
  striped,
  padClass,
  selectRowLabel,
  onRowClick,
}: {
  row: Row<AdvTableFeatures, TData>;
  rowNumber: number;
  selectRowLabel: (rowNumber: number) => string;
  colMap: Map<string, AdvancedTableColumn<TData>>;
  selectable: boolean;
  striped: boolean;
  padClass: string;
  onRowClick?: (row: TData) => void;
}) => {
  const { onClick, onKeyDown } = createAdvRowHandlers(row.original, onRowClick);
  return (
    <tr
      data-selected={row.getIsSelected() ? "" : undefined}
      tabIndex={onRowClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        "transition-colors duration-(--ui-duration-instant) hover:bg-muted/50 data-selected:bg-signal/[0.06] dark:hover:bg-white/[0.03] dark:data-selected:bg-signal/12",
        striped && "even:bg-muted/35 dark:even:bg-white/[0.02]",
        onRowClick &&
          "cursor-pointer outline-none focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring",
      )}
    >
      {selectable && (
        <td className={cn("w-11 pr-2 pl-5", padClass)}>
          <DrawCheckbox
            tone="signal"
            aria-label={selectRowLabel(rowNumber)}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked)}
          />
        </td>
      )}
      <AdvRowCells row={row} colMap={colMap} padClass={padClass} />
    </tr>
  );
};

interface AdvRowsProps<TData extends object> {
  rows: Row<AdvTableFeatures, TData>[];
  visibleCols: AdvancedTableColumn<TData>[];
  colMap: Map<string, AdvancedTableColumn<TData>>;
  selectable: boolean;
  striped: boolean;
  padClass: string;
  labels: AdvancedDataTableLabels;
  hasActiveFilters: boolean;
  onClearAllFilters: () => void;
  onRowClick?: (row: TData) => void;
}

export const AdvRows = <TData extends object>(p: AdvRowsProps<TData>) => {
  const colSpan = p.visibleCols.length + (p.selectable ? 1 : 0);
  if (p.rows.length === 0) {
    return (
      <AdvEmptyRow
        colSpan={colSpan}
        emptyMessage={p.labels.noResults}
        clearLabel={p.labels.clearFilters}
        hasActiveFilters={p.hasActiveFilters}
        onClearAllFilters={p.onClearAllFilters}
      />
    );
  }
  return (
    <>
      {p.rows.map((row, idx) => (
        <AdvRow
          key={row.id}
          row={row}
          rowNumber={idx + 1}
          colMap={p.colMap}
          selectable={p.selectable}
          striped={p.striped}
          padClass={p.padClass}
          selectRowLabel={p.labels.selectRow}
          onRowClick={p.onRowClick}
        />
      ))}
    </>
  );
};
