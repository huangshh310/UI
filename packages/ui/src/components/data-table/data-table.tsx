"use client";

/**
 * DataTable：支持排序、全局搜索、分页、行选择与骨架态的声明式数据表格。
 * 支持点击排序（aria-sort）、全局搜索、客户端分页、行选择（复用 DrawCheckbox）、外观与密度变体、斑马纹、骨架加载与空状态。
 */
import { cn } from "@matt-ui/utils";
import {
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  DATA_TABLE_FEATURES,
  DataTableBody,
  DataTableHead,
  type DataTableFeatures,
} from "./data-table-body.js";
import { TablePagination, TableToolbar } from "./data-table-parts.js";
import type { DataTableColumn, DataTableProps } from "./data-table.types.js";
import { dataTableShellVariants } from "./data-table.variants.js";

const toColumnDefs = <TData extends object>(
  columns: DataTableColumn<TData>[],
): ColumnDef<DataTableFeatures, TData, unknown>[] =>
  columns.map((col) => ({
    id: col.id,
    accessorFn: (row) => col.accessor?.(row),
    enableSorting: Boolean(col.sortable),
    sortDescFirst: false,
    cell: ({ row }) =>
      col.cell ? col.cell(row.original) : String(col.accessor?.(row.original) ?? ""),
  }));

const useTableState = <TData extends object>(props: DataTableProps<TData>) => {
  const pageSize = props.pageSize ?? 5;
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const selectionRef = useRef(rowSelection);
  useEffect(() => {
    selectionRef.current = rowSelection;
  }, [rowSelection]);
  const effectivePagination =
    pagination.pageSize === pageSize ? pagination : { pageIndex: 0, pageSize };
  const columnDefs = useMemo(() => toColumnDefs(props.columns), [props.columns]);

  const table = useTable<DataTableFeatures, TData>({
    features: DATA_TABLE_FEATURES,
    data: props.data,
    columns: columnDefs,
    getRowId: props.getRowId ? (row, idx) => props.getRowId!(row, idx) : undefined,
    state: { sorting, globalFilter, rowSelection, pagination: effectivePagination },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onPaginationChange: setPagination,
    onRowSelectionChange: (updater) => {
      const next = typeof updater === "function" ? updater(selectionRef.current) : updater;
      selectionRef.current = next;
      setRowSelection(next);
      if (props.onSelectionChange) {
        const picked = props.data.filter(
          (row, idx) => next[props.getRowId ? props.getRowId(row, idx) : String(idx)],
        );
        props.onSelectionChange(picked);
      }
    },
  });

  return { table, globalFilter, setGlobalFilter };
};

const useExpandedRows = () => {
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const toggleExpand = (rowId: string) =>
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(rowId)) next.delete(rowId);
      else next.add(rowId);
      return next;
    });
  return { expandedIds, toggleExpand };
};

const ScrollableTable = <TData extends object>({
  props,
  table,
}: {
  props: DataTableProps<TData>;
  table: ReturnType<typeof useTableState<TData>>["table"];
}) => {
  const density = props.density ?? "normal";
  const { expandedIds, toggleExpand } = useExpandedRows();

  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={props.title ?? "数据表格"}
      className="w-full overflow-x-auto outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
    >
      <table className="w-full border-collapse">
        <DataTableHead
          headers={table.getFlatHeaders()}
          columns={props.columns}
          density={density}
          stickyHeader={Boolean(props.stickyHeader)}
          expandable={Boolean(props.renderSubRow)}
          selectable={Boolean(props.selectable)}
          allSelected={table.getIsAllPageRowsSelected()}
          someSelected={table.getIsSomePageRowsSelected()}
          onToggleAll={(checked) => table.toggleAllPageRowsSelected(checked)}
        />
        <tbody className="divide-y divide-border/70 dark:divide-white/7">
          <DataTableBody
            rows={table.getRowModel().rows}
            columns={props.columns}
            density={density}
            striped={Boolean(props.striped)}
            selectable={Boolean(props.selectable)}
            loading={Boolean(props.loading)}
            emptyMessage={props.emptyMessage ?? "暂无数据"}
            expandedIds={expandedIds}
            onToggleExpand={toggleExpand}
            renderSubRow={props.renderSubRow}
            onRowClick={props.onRowClick}
          />
        </tbody>
      </table>
    </div>
  );
};

export const DataTable = <TData extends object>(props: DataTableProps<TData>) => {
  const { table, globalFilter, setGlobalFilter } = useTableState(props);
  const totalCount = table.getFilteredRowModel().rows.length;
  const selectedCount = table.getSelectedRowModel().rows.length;
  const variant = props.variant ?? "default";
  const density = props.density ?? "normal";

  return (
    <div
      data-slot="data-table"
      data-variant={variant}
      data-density={density}
      className={cn(dataTableShellVariants({ variant }), props.className)}
    >
      <TableToolbar
        title={props.title}
        description={props.description}
        searchable={Boolean(props.searchable)}
        searchPlaceholder={props.searchPlaceholder ?? "搜索记录…"}
        query={globalFilter}
        onQueryChange={setGlobalFilter}
        totalCount={totalCount}
        toolbarActions={props.toolbarActions}
      />
      <ScrollableTable props={props} table={table} />
      <TablePagination
        pageIndex={table.state.pagination.pageIndex}
        pageCount={table.getPageCount()}
        pageSize={table.state.pagination.pageSize}
        totalCount={totalCount}
        selectedCount={selectedCount}
        canPrev={table.getCanPreviousPage()}
        canNext={table.getCanNextPage()}
        onPrev={() => table.previousPage()}
        onNext={() => table.nextPage()}
      />
    </div>
  );
};
