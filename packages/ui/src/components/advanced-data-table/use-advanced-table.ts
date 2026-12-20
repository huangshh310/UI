"use client";

/**
 * AdvancedDataTable 的表格状态与 TanStack Table 编排 Hook。
 * 视图状态（搜索、密度、列显隐、筛选、排序、行选择、分页）均支持受控与非受控，经 TanStack Table 计算行模型。
 */
import {
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type ColumnVisibilityState,
  type PaginationState,
  type RowSelectionState,
} from "@tanstack/react-table";
import { useMemo } from "react";
import { useControllable, type Updater } from "./advanced-data-table.model.js";
import type {
  AdvancedDataTableBaseProps,
  AdvancedDataTableDensity,
  AdvancedTableColumn,
  AdvancedTableFacet,
  AdvancedTableFilters,
  AdvancedTableSorting,
} from "./advanced-data-table.types.js";
import { ADV_TABLE_FEATURES, type AdvTableFeatures } from "./advanced-table-body.js";

const FACET_COL_PREFIX = "__facet_";

export const toggleFacetOption = (
  prev: AdvancedTableFilters,
  facetId: string,
  val: string,
): AdvancedTableFilters => {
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

const buildVisibility = <TData extends object>(
  hiddenIds: string[],
  facets: AdvancedTableFacet<TData>[] | undefined,
): ColumnVisibilityState => {
  const vis: ColumnVisibilityState = {};
  for (const id of hiddenIds) vis[id] = false;
  for (const facet of facets ?? []) {
    vis[`${FACET_COL_PREFIX}${facet.id}`] = false;
  }
  return vis;
};

const buildColumnFilters = (activeFacets: AdvancedTableFilters): ColumnFiltersState =>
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
  props: AdvancedDataTableBaseProps<TData>,
  rows: TData[],
  hiddenIds: string[],
  activeFacets: AdvancedTableFilters,
  query: string,
) => {
  const colMap = useMemo(() => new Map(props.columns.map((c) => [c.id, c])), [props.columns]);
  const visibleCols = useMemo(
    () => props.columns.filter((c) => !hiddenIds.includes(c.id)),
    [props.columns, hiddenIds],
  );
  const columnVisibility = useMemo(
    () => buildVisibility(hiddenIds, props.facets),
    [hiddenIds, props.facets],
  );
  const columnFilters = useMemo(() => buildColumnFilters(activeFacets), [activeFacets]);
  const defs = useMemo(() => buildDefs(props.columns, props.facets), [props.columns, props.facets]);
  const facetData = useMemo(
    () => filterRowsByQuery(rows, visibleCols, query),
    [rows, visibleCols, query],
  );
  return { colMap, visibleCols, columnVisibility, columnFilters, defs, facetData };
};

/** 隐藏或显示一列；至少保留一列可见 */
const toggleHiddenColumn = <TData extends object>(
  prev: string[],
  columns: AdvancedTableColumn<TData>[],
  id: string,
  visible: boolean,
) => {
  if (visible) return prev.filter((item) => item !== id);
  const othersVisible = columns.some((c) => c.id !== id && !prev.includes(c.id));
  return othersVisible && !prev.includes(id) ? [...prev, id] : prev;
};

const toSelectionState = (ids: string[]): RowSelectionState =>
  Object.fromEntries(ids.map((id) => [id, true]));

/** 行选择与分页状态 */
const useRowState = <TData extends object>(props: AdvancedDataTableBaseProps<TData>) => {
  const [selectedIds, setSelectedIds] = useControllable(
    props.selectedRowIds,
    props.defaultSelectedRowIds ?? [],
    props.onSelectedRowIdsChange,
  );
  const [pageIndex, setPageIndex] = useControllable(
    props.pageIndex,
    props.defaultPageIndex ?? 0,
    props.onPageIndexChange,
  );
  return { selectedIds, setSelectedIds, pageIndex, setPageIndex };
};

/** 汇总全部可受控的视图状态：搜索、密度、列显隐、分面筛选、排序、行选择与分页 */
const useAdvancedTableState = <TData extends object>(props: AdvancedDataTableBaseProps<TData>) => {
  const [query, setQuery] = useControllable(
    props.query,
    props.defaultQuery ?? "",
    props.onQueryChange,
  );
  const [density, setDensity] = useControllable<AdvancedDataTableDensity>(
    props.density,
    props.defaultDensity ?? "normal",
    props.onDensityChange,
  );
  const [hiddenIds, setHiddenIds] = useControllable(
    props.hiddenColumns,
    props.defaultHiddenColumns ?? [],
    props.onHiddenColumnsChange,
  );
  const [activeFacets, setActiveFacets] = useControllable<AdvancedTableFilters>(
    props.filters,
    props.defaultFilters ?? {},
    props.onFiltersChange,
  );
  const [sorting, setSorting] = useControllable<AdvancedTableSorting>(
    props.sorting,
    props.defaultSorting ?? [],
    props.onSortingChange,
  );
  return {
    ...useRowState(props),
    query,
    setQuery,
    density,
    setDensity,
    hiddenIds,
    setHiddenIds,
    activeFacets,
    setActiveFacets,
    sorting,
    setSorting,
  };
};

const resolveUpdater = <T>(updater: Updater<T>, prev: T): T =>
  typeof updater === "function" ? (updater as (value: T) => T)(prev) : updater;

export const useAdvancedTable = <TData extends object>(
  props: AdvancedDataTableBaseProps<TData>,
  rows: TData[],
) => {
  const pageSize = props.pageSize ?? 5;
  const state = useAdvancedTableState(props);
  const derived = useAdvancedTableDerived(
    props,
    rows,
    state.hiddenIds,
    state.activeFacets,
    state.query,
  );
  const rowSelection = useMemo(() => toSelectionState(state.selectedIds), [state.selectedIds]);
  const pagination: PaginationState = { pageIndex: state.pageIndex, pageSize };

  const table = useTable<AdvTableFeatures, TData>({
    features: ADV_TABLE_FEATURES,
    data: rows,
    columns: derived.defs,
    getRowId: props.getRowId,
    state: {
      sorting: state.sorting,
      globalFilter: state.query,
      columnFilters: derived.columnFilters,
      columnVisibility: derived.columnVisibility,
      rowSelection,
      pagination,
    },
    onSortingChange: (updater) => state.setSorting(resolveUpdater(updater, state.sorting)),
    onGlobalFilterChange: (updater) => state.setQuery(String(resolveUpdater(updater, state.query))),
    onPaginationChange: (updater) =>
      state.setPageIndex(resolveUpdater(updater, pagination).pageIndex),
    onRowSelectionChange: (updater) => {
      const next = resolveUpdater(updater, rowSelection);
      state.setSelectedIds(Object.keys(next).filter((id) => next[id]));
    },
  });

  const toggleColumn = (id: string, visible: boolean) =>
    state.setHiddenIds((prev) => toggleHiddenColumn(prev, props.columns, id, visible));

  return { table, ...state, toggleColumn, ...derived };
};
