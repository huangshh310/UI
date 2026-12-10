"use client";

/**
 * AdvancedDataTable 的表格状态与 TanStack Table 编排 Hook。
 * 原样传入数据与全部列定义，分面筛选与列显隐均交由 TanStack Table 原生状态机管理。
 */
import {
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { useMemo, useState } from "react";
import type {
  AdvancedDataTableProps,
  AdvancedTableColumn,
  AdvancedTableFacet,
  AdvancedDataTableDensity,
} from "./advanced-data-table.types.js";
import { ADV_TABLE_FEATURES, type AdvTableFeatures } from "./advanced-table-body.js";

const FACET_COL_PREFIX = "__facet_";

export const toggleFacetOption = (
  prev: Record<string, string[]>,
  facetId: string,
  val: string,
): Record<string, string[]> => {
  const current = prev[facetId] ?? [];
  const next = current.includes(val) ? current.filter((item) => item !== val) : [...current, val];
  return { ...prev, [facetId]: next };
};

const buildDefs = <TData extends object>(
  columns: AdvancedTableColumn<TData>[],
  facets: AdvancedTableFacet<TData>[] | undefined,
): ColumnDef<AdvTableFeatures, TData, unknown>[] => {
  const dataCols: ColumnDef<AdvTableFeatures, TData, unknown>[] = columns.map((col) => ({
    id: col.id,
    accessorFn: (row) => col.accessor?.(row),
    enableSorting: Boolean(col.sortable),
    sortDescFirst: false,
    cell: ({ row }) =>
      col.cell ? col.cell(row.original) : String(col.accessor?.(row.original) ?? ""),
  }));
  const facetCols: ColumnDef<AdvTableFeatures, TData, unknown>[] = (facets ?? []).map((facet) => ({
    id: `${FACET_COL_PREFIX}${facet.id}`,
    accessorFn: (row) => facet.getValue(row),
    enableSorting: false,
    enableGlobalFilter: false,
    filterFn: "facetMatch",
  }));
  return [...dataCols, ...facetCols];
};

const initHidden = <TData extends object>(columns: AdvancedTableColumn<TData>[]) =>
  Object.fromEntries(columns.filter((c) => c.defaultHidden).map((c) => [c.id, true]));

const buildVisibility = <TData extends object>(
  hiddenIds: Record<string, boolean>,
  facets: AdvancedTableFacet<TData>[] | undefined,
): ColumnVisibilityState => {
  const vis: ColumnVisibilityState = {};
  for (const [id, hidden] of Object.entries(hiddenIds)) {
    if (hidden) vis[id] = false;
  }
  for (const facet of facets ?? []) {
    vis[`${FACET_COL_PREFIX}${facet.id}`] = false;
  }
  return vis;
};

const buildColumnFilters = (activeFacets: Record<string, string[]>): ColumnFiltersState =>
  Object.entries(activeFacets)
    .filter(([, vals]) => vals.length > 0)
    .map(([id, value]) => ({ id: `${FACET_COL_PREFIX}${id}`, value }));

const filterRowsByQuery = <TData extends object>(
  data: TData[],
  visibleCols: AdvancedTableColumn<TData>[],
  query: string,
): TData[] => {
  const q = query.trim().toLowerCase();
  if (!q) return data;
  return data.filter((row) =>
    visibleCols.some((col) =>
      String(col.accessor?.(row) ?? "")
        .toLowerCase()
        .includes(q),
    ),
  );
};

const useAdvancedTableDerived = <TData extends object>(
  props: AdvancedDataTableProps<TData>,
  hiddenIds: Record<string, boolean>,
  activeFacets: Record<string, string[]>,
  query: string,
) => {
  const colMap = useMemo(() => new Map(props.columns.map((c) => [c.id, c])), [props.columns]);
  const visibleCols = useMemo(
    () => props.columns.filter((c) => !hiddenIds[c.id]),
    [props.columns, hiddenIds],
  );
  const columnVisibility = useMemo(
    () => buildVisibility(hiddenIds, props.facets),
    [hiddenIds, props.facets],
  );
  const columnFilters = useMemo(() => buildColumnFilters(activeFacets), [activeFacets]);
  const defs = useMemo(() => buildDefs(props.columns, props.facets), [props.columns, props.facets]);
  const facetData = useMemo(
    () => filterRowsByQuery(props.data, visibleCols, query),
    [props.data, visibleCols, query],
  );
  return { colMap, visibleCols, columnVisibility, columnFilters, defs, facetData };
};

const toggleHiddenColumn = <TData extends object>(
  prev: Record<string, boolean>,
  columns: AdvancedDataTableProps<TData>["columns"],
  id: string,
  visible: boolean,
) =>
  !visible && columns.filter((c) => c.id !== id && !prev[c.id]).length === 0
    ? prev
    : { ...prev, [id]: !visible };

export const useAdvancedTable = <TData extends object>(props: AdvancedDataTableProps<TData>) => {
  const pageSize = props.pageSize ?? 5;
  const [query, setQuery] = useState("");
  const [sorting, setSorting] = useState<SortingState>([]);
  const [density, setDensity] = useState<AdvancedDataTableDensity>(
    props.defaultDensity ?? "normal",
  );
  const [activeFacets, setActiveFacets] = useState<Record<string, string[]>>({});
  const [hiddenIds, setHiddenIds] = useState<Record<string, boolean>>(() =>
    initHidden(props.columns),
  );
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [pagination, setPagination] = useState<PaginationState>({ pageIndex: 0, pageSize });
  const effectivePagination =
    pagination.pageSize === pageSize ? pagination : { pageIndex: 0, pageSize };

  const derived = useAdvancedTableDerived(props, hiddenIds, activeFacets, query);
  const table = useTable<AdvTableFeatures, TData>({
    features: ADV_TABLE_FEATURES,
    data: props.data,
    columns: derived.defs,
    getRowId: props.getRowId ? (row, idx) => props.getRowId!(row, idx) : undefined,
    state: {
      sorting,
      globalFilter: query,
      columnFilters: derived.columnFilters,
      columnVisibility: derived.columnVisibility,
      rowSelection,
      pagination: effectivePagination,
    },
    onSortingChange: setSorting,
    onGlobalFilterChange: setQuery,
    onPaginationChange: setPagination,
    onRowSelectionChange: setRowSelection,
  });

  const toggleColumn = (id: string, visible: boolean) =>
    setHiddenIds((prev) => toggleHiddenColumn(prev, props.columns, id, visible));

  return {
    table,
    query,
    setQuery,
    density,
    setDensity,
    activeFacets,
    setActiveFacets,
    hiddenIds,
    toggleColumn,
    setRowSelection,
    ...derived,
  };
};
