"use client";

/**
 * DataTable 表头与表体行渲染子部件。
 */
import { cn } from "@matt-ui/utils";
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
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
import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { Button } from "../button/index.js";
import { DrawCheckbox } from "../draw-checkbox/index.js";
import { ALIGN_CLASS, SortHeaderButton } from "./data-table-parts.js";
import { DataTableRow } from "./data-table-row.js";
import type { DataTableColumn, DataTableDensity, DataTableLabels } from "./data-table.types.js";
import { dataTableHeadCellVariants } from "./data-table.variants.js";

export const DATA_TABLE_FEATURES = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString },
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});

export type DataTableFeatures = typeof DATA_TABLE_FEATURES;

const ariaSort = (sorted: false | "asc" | "desc") =>
  sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined;

const HeaderCell = <TData extends object>({
  header,
  col,
  density,
}: {
  header: Header<DataTableFeatures, TData, unknown>;
  col?: DataTableColumn<TData>;
  density: DataTableDensity;
}) => {
  const align = col?.align ?? "left";
  const sorted = header.column.getIsSorted();
  return (
    <th
      scope="col"
      aria-sort={col?.sortable ? ariaSort(sorted) : undefined}
      className={cn(dataTableHeadCellVariants({ density }), ALIGN_CLASS[align])}
    >
      {col?.sortable ? (
        <SortHeaderButton
          label={col.header}
          sorted={sorted}
          align={align}
          onToggle={() => header.column.toggleSorting()}
        />
      ) : (
        col?.header
      )}
    </th>
  );
};

export interface DataTableHeadProps<TData extends object> {
  headers: Header<DataTableFeatures, TData, unknown>[];
  columns: DataTableColumn<TData>[];
  density: DataTableDensity;
  stickyHeader: boolean;
  expandable: boolean;
  selectable: boolean;
  allSelected: boolean;
  someSelected: boolean;
  labels: DataTableLabels;
  onToggleAll: (checked: boolean) => void;
}

export const DataTableHead = <TData extends object>({
  headers,
  columns,
  density,
  stickyHeader,
  expandable,
  selectable,
  allSelected,
  someSelected,
  labels,
  onToggleAll,
}: DataTableHeadProps<TData>) => (
  <thead className={cn(stickyHeader && "sticky top-0 z-(--ui-z-sticky) backdrop-blur-md")}>
    <tr className="border-b border-solid border-border/80 bg-muted/50 dark:border-white/10 dark:bg-white/[0.03]">
      {expandable && (
        <th scope="col" className={cn("w-10 pr-1 pl-4", dataTableHeadCellVariants({ density }))}>
          <span className="sr-only">{labels.expandColumn}</span>
        </th>
      )}
      {selectable && (
        <th
          scope="col"
          className={cn("w-11 pr-2 pl-5 text-left", dataTableHeadCellVariants({ density }))}
        >
          <DrawCheckbox
            tone="signal"
            aria-label={labels.selectAllRows}
            checked={allSelected}
            indeterminate={someSelected}
            onCheckedChange={onToggleAll}
          />
        </th>
      )}
      {headers.map((header, idx) => (
        <HeaderCell key={header.id} header={header} col={columns[idx]} density={density} />
      ))}
    </tr>
  </thead>
);

const DataTableNoResultsRow = ({
  colSpan,
  labels,
  onClearSearch,
}: {
  colSpan: number;
  labels: DataTableLabels;
  onClearSearch?: () => void;
}) => (
  <tr>
    {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
    <td colSpan={Math.max(1, colSpan)} className="px-5 py-12 text-center">
      <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
        <span className="inline-flex size-9 items-center justify-center rounded-full border border-solid border-border bg-muted/60 text-muted-foreground">
          <Inbox aria-hidden="true" className="size-4" />
        </span>
        <p className="m-0 text-sm font-medium text-foreground">{labels.noResults}</p>
        {onClearSearch && (
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            {labels.clearSearchAction}
          </Button>
        )}
      </div>
    </td>
  </tr>
);

export interface DataTableBodyProps<TData extends object> {
  rows: Row<DataTableFeatures, TData>[];
  columns: DataTableColumn<TData>[];
  density: DataTableDensity;
  striped: boolean;
  selectable: boolean;
  expandedIds: Set<string>;
  labels: DataTableLabels;
  onToggleExpand: (rowId: string) => void;
  onClearSearch?: () => void;
  renderSubRow?: (row: TData) => ReactNode;
  onRowClick?: (row: TData) => void;
}

export const DataTableBody = <TData extends object>(props: DataTableBodyProps<TData>) => {
  const colSpan = props.columns.length + (props.selectable ? 1 : 0) + (props.renderSubRow ? 1 : 0);
  if (props.rows.length === 0) {
    return (
      <DataTableNoResultsRow
        colSpan={colSpan}
        labels={props.labels}
        onClearSearch={props.onClearSearch}
      />
    );
  }
  return (
    <>
      {props.rows.map((row, idx) => (
        <DataTableRow
          key={row.id}
          row={row}
          rowNumber={idx + 1}
          columns={props.columns}
          density={props.density}
          striped={props.striped}
          selectable={props.selectable}
          colSpan={colSpan}
          expanded={props.expandedIds.has(row.id)}
          labels={props.labels}
          onToggleExpand={() => props.onToggleExpand(row.id)}
          renderSubRow={props.renderSubRow}
          onRowClick={props.onRowClick}
        />
      ))}
    </>
  );
};
