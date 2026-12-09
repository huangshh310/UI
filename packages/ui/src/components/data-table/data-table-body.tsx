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
import { DrawCheckbox } from "../draw-checkbox/index.js";
import { ALIGN_CLASS, SortHeaderButton, TableLoadingRows } from "./data-table-parts.js";
import { DataTableRow } from "./data-table-row.js";
import type { DataTableColumn, DataTableDensity } from "./data-table.types.js";
import { dataTableCellVariants, dataTableHeadCellVariants } from "./data-table.variants.js";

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
  onToggleAll,
}: DataTableHeadProps<TData>) => (
  <thead className={cn(stickyHeader && "sticky top-0 z-(--ui-z-sticky) backdrop-blur-md")}>
    <tr className="border-b border-solid border-border/80 bg-muted/50 dark:border-white/10 dark:bg-white/[0.03]">
      {expandable && (
        <th scope="col" className={cn("w-10 pr-1 pl-4", dataTableHeadCellVariants({ density }))}>
          <span className="sr-only">展开详情</span>
        </th>
      )}
      {selectable && (
        <th
          scope="col"
          className={cn("w-11 pr-2 pl-5 text-left", dataTableHeadCellVariants({ density }))}
        >
          <DrawCheckbox
            tone="signal"
            aria-label="选择当前页全部行"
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

const DataTableEmptyRow = ({
  colSpan,
  emptyMessage,
}: {
  colSpan: number;
  emptyMessage: string;
}) => (
  <tr>
    {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
    <td colSpan={Math.max(1, colSpan)} className="px-5 py-12 text-center">
      <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
        <span className="inline-flex size-9 items-center justify-center rounded-full border border-solid border-border bg-muted/60 text-muted-foreground">
          <Inbox aria-hidden="true" className="size-4" />
        </span>
        <p className="m-0 text-sm font-medium text-foreground">{emptyMessage}</p>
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
  loading: boolean;
  emptyMessage: string;
  expandedIds: Set<string>;
  onToggleExpand: (rowId: string) => void;
  renderSubRow?: (row: TData) => ReactNode;
  onRowClick?: (row: TData) => void;
}

export const DataTableBody = <TData extends object>(props: DataTableBodyProps<TData>) => {
  const colSpan = props.columns.length + (props.selectable ? 1 : 0) + (props.renderSubRow ? 1 : 0);
  if (props.loading) {
    return (
      <TableLoadingRows
        columns={props.columns}
        selectable={props.selectable || Boolean(props.renderSubRow)}
        cellClass={dataTableCellVariants({ density: props.density })}
      />
    );
  }
  if (props.rows.length === 0) {
    return <DataTableEmptyRow colSpan={colSpan} emptyMessage={props.emptyMessage} />;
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
          onToggleExpand={() => props.onToggleExpand(row.id)}
          renderSubRow={props.renderSubRow}
          onRowClick={props.onRowClick}
        />
      ))}
    </>
  );
};
