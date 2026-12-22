"use client";

/**
 * DataTable：支持排序、全局搜索、分页、行选择、可展开子行与统一数据状态的声明式数据表格。
 */
import { cn } from "@matt-ui/utils";
import { useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DataTableBody, DataTableHead } from "./data-table-body.js";
import { TablePagination, TableToolbar } from "./data-table-parts.js";
import { DEFAULT_DATA_TABLE_LABELS } from "./data-table.model.js";
import type { DataTableBaseProps, DataTableLabels, DataTableProps } from "./data-table.types.js";
import { dataTableShellVariants } from "./data-table.variants.js";
import { useDataTable } from "./use-data-table.js";

const EMPTY_ROWS: never[] = [];

function nativeDivProps<TData, TSource>(props: DataTableProps<TData, TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    columns: _columns,
    getRowId: _getRowId,
    title: _title,
    description: _description,
    variant: _variant,
    density: _density,
    striped: _striped,
    stickyHeader: _stickyHeader,
    toolbarActions: _toolbarActions,
    onRowClick: _onRowClick,
    searchable: _searchable,
    searchPlaceholder: _searchPlaceholder,
    selectable: _selectable,
    onSelectionChange: _onSelectionChange,
    pageSize: _pageSize,
    renderSubRow: _renderSubRow,
    emptyMessage: _emptyMessage,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    sorting: _sorting,
    defaultSorting: _defaultSorting,
    onSortingChange: _onSortingChange,
    selectedRowIds: _selectedRowIds,
    defaultSelectedRowIds: _defaultSelectedRowIds,
    onSelectedRowIdsChange: _onSelectedRowIdsChange,
    expandedRowIds: _expandedRowIds,
    defaultExpandedRowIds: _defaultExpandedRowIds,
    onExpandedRowIdsChange: _onExpandedRowIdsChange,
    pageIndex: _pageIndex,
    defaultPageIndex: _defaultPageIndex,
    onPageIndexChange: _onPageIndexChange,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const ScrollableTable = <TData extends object>({
  props,
  state,
  labels,
}: {
  props: DataTableBaseProps<TData>;
  state: ReturnType<typeof useDataTable<TData>>;
  labels: DataTableLabels;
}) => {
  const density = props.density ?? "normal";
  const ariaLabel = typeof props.title === "string" ? props.title : labels.table;

  return (
    <div
      data-slot="data-table-scroll"
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      aria-label={ariaLabel}
      className="w-full overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table className="w-full border-collapse">
        <DataTableHead
          headers={state.table.getFlatHeaders()}
          columns={props.columns}
          density={density}
          stickyHeader={Boolean(props.stickyHeader)}
          expandable={Boolean(props.renderSubRow)}
          selectable={Boolean(props.selectable)}
          allSelected={state.table.getIsAllPageRowsSelected()}
          someSelected={state.table.getIsSomePageRowsSelected()}
          labels={labels}
          onToggleAll={(checked) => state.table.toggleAllPageRowsSelected(checked)}
        />
        <tbody className="divide-y divide-border/70 dark:divide-white/7">
          <DataTableBody
            rows={state.table.getRowModel().rows}
            columns={props.columns}
            density={density}
            striped={Boolean(props.striped)}
            selectable={Boolean(props.selectable)}
            expandedIds={state.expandedSet}
            labels={labels}
            onToggleExpand={state.toggleExpand}
            onClearSearch={state.query ? () => state.setQuery("") : undefined}
            renderSubRow={props.renderSubRow}
            onRowClick={props.onRowClick}
          />
        </tbody>
      </table>
    </div>
  );
};

const DataTableFooter = <TData extends object>({
  state,
  totalCount,
  labels,
}: {
  state: ReturnType<typeof useDataTable<TData>>;
  totalCount: number;
  labels: DataTableLabels;
}) => (
  <TablePagination
    pageIndex={state.table.state.pagination.pageIndex}
    pageCount={state.table.getPageCount()}
    pageSize={state.table.state.pagination.pageSize}
    totalCount={totalCount}
    selectedCount={state.table.getSelectedRowModel().rows.length}
    canPrev={state.table.getCanPreviousPage()}
    canNext={state.table.getCanNextPage()}
    labels={labels}
    onPrev={() => state.table.previousPage()}
    onNext={() => state.table.nextPage()}
  />
);

function useDataTableLabels(emptyMessage?: string, labels?: Partial<DataTableLabels>) {
  return useMemo(
    () => ({
      ...DEFAULT_DATA_TABLE_LABELS,
      ...(emptyMessage !== undefined ? { empty: emptyMessage } : null),
      ...labels,
    }),
    [emptyMessage, labels],
  );
}

export function DataTable<TData extends object, TSource = TData[]>(
  props: DataTableProps<TData, TSource>,
) {
  const adapted = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !adapted?.length);
  const labels = useDataTableLabels(props.emptyMessage, props.labels);
  const state = useDataTable(props, adapted ?? EMPTY_ROWS);
  const totalCount = state.table.getFilteredRowModel().rows.length;
  const variant = props.variant ?? "default";
  const density = props.density ?? "normal";

  return (
    <div
      data-slot="data-table"
      data-variant={variant}
      data-density={density}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(dataTableShellVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      <TableToolbar
        title={props.title}
        description={props.description}
        searchable={Boolean(props.searchable)}
        searchPlaceholder={props.searchPlaceholder ?? labels.searchPlaceholder}
        query={state.query}
        onQueryChange={state.setQuery}
        totalCount={totalCount}
        settled={status === "success"}
        toolbarActions={props.toolbarActions}
        labels={labels}
      />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={4}
      >
        <ScrollableTable props={props} state={state} labels={labels} />
        <DataTableFooter state={state} totalCount={totalCount} labels={labels} />
      </DataState>
    </div>
  );
}
