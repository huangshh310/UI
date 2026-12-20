"use client";

/**
 * DataTable 的内部表格状态管理：统一处理排序、搜索、分页、多选与行展开的受控/非受控模式。
 */
import {
  useTable,
  type ColumnDef,
  type PaginationState,
  type RowSelectionState,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { DATA_TABLE_FEATURES, type DataTableFeatures } from "./data-table-body.js";
import { useControllable } from "./data-table.model.js";
import type { DataTableBaseProps, DataTableColumn } from "./data-table.types.js";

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

const idsToSelectionMap = (ids: string[]): RowSelectionState =>
  Object.fromEntries(ids.map((id) => [id, true]));

const selectionMapToIds = (map: RowSelectionState): string[] =>
  Object.keys(map).filter((key) => map[key]);

function useControllableTableStates<TData extends object>(props: DataTableBaseProps<TData>) {
  const [sorting, setSorting] = useControllable(
    props.sorting,
    props.defaultSorting ?? [],
    props.onSortingChange,
  );
  const [query, setQuery] = useControllable(
    props.query,
    props.defaultQuery ?? "",
    props.onQueryChange,
  );
  const [selectedIds, setSelectedIds] = useControllable(
    props.selectedRowIds,
    props.defaultSelectedRowIds ?? [],
    props.onSelectedRowIdsChange,
  );
  const [expandedIds, setExpandedIds] = useControllable(
    props.expandedRowIds,
    props.defaultExpandedRowIds ?? [],
    props.onExpandedRowIdsChange,
  );
  const [pageIndex, setPageIndex] = useControllable(
    props.pageIndex,
    props.defaultPageIndex ?? 0,
    props.onPageIndexChange,
  );
  return {
    sorting,
    setSorting,
    query,
    setQuery,
    selectedIds,
    setSelectedIds,
    expandedIds,
    setExpandedIds,
    pageIndex,
    setPageIndex,
  };
}

export function useDataTable<TData extends object>(
  props: DataTableBaseProps<TData>,
  rows: TData[],
) {
  const pageSize = props.pageSize ?? 5;
  const s = useControllableTableStates(props);
  const rowSelection = useMemo(() => idsToSelectionMap(s.selectedIds), [s.selectedIds]);
  const expandedSet = useMemo(() => new Set(s.expandedIds), [s.expandedIds]);
  const columnDefs = useMemo(() => toColumnDefs(props.columns), [props.columns]);
  const pagination: PaginationState = { pageIndex: s.pageIndex, pageSize };

  const table = useTable<DataTableFeatures, TData>({
    features: DATA_TABLE_FEATURES,
    data: rows,
    columns: columnDefs,
    getRowId: props.getRowId ? (row, idx) => props.getRowId!(row, idx) : undefined,
    state: { sorting: s.sorting, globalFilter: s.query, rowSelection, pagination },
    onSortingChange: s.setSorting,
    onGlobalFilterChange: s.setQuery,
    onPaginationChange: (updater) => {
      const next = typeof updater === "function" ? updater(pagination) : updater;
      s.setPageIndex(next.pageIndex);
    },
    onRowSelectionChange: (updater) => {
      const nextMap = typeof updater === "function" ? updater(rowSelection) : updater;
      s.setSelectedIds(selectionMapToIds(nextMap));
      if (props.onSelectionChange) {
        const picked = rows.filter(
          (row, idx) => nextMap[props.getRowId ? props.getRowId(row, idx) : String(idx)],
        );
        props.onSelectionChange(picked);
      }
    },
  });

  const toggleExpand = (rowId: string) =>
    s.setExpandedIds((prev) =>
      prev.includes(rowId) ? prev.filter((id) => id !== rowId) : [...prev, rowId],
    );

  return { table, query: s.query, setQuery: s.setQuery, expandedSet, toggleExpand };
}
