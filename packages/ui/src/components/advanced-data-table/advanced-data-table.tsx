"use client";

/**
 * AdvancedDataTable：内置多选分面筛选弹层、毛玻璃列显隐控制、行密度切换、斑马纹、
 * 批量操作栏与 CSV 导出钩子的高级数据表格。行数据由使用者提供（data，可经 adapter 转换），
 * 搜索、密度、列显隐、筛选、排序、行选择与分页均支持受控与非受控。
 */
import { cn } from "@matt-ui/utils";
import { useId, useMemo } from "react";
import { DataState, resolveDataStatus, useAdaptedData } from "../data-state/index.js";
import { DEFAULT_ADVANCED_DATA_TABLE_LABELS } from "./advanced-data-table.model.js";
import type {
  AdvancedDataTableBaseProps,
  AdvancedDataTableLabels,
  AdvancedDataTableProps,
} from "./advanced-data-table.types.js";
import {
  advancedTableShellVariants,
  DENSITY_CELL_PADDING,
} from "./advanced-data-table.variants.js";
import { AdvHead, AdvRows } from "./advanced-table-body.js";
import { AdvancedControlBar, AdvancedHeaderBar } from "./advanced-table-controls.js";
import { buildCsv } from "./advanced-table-csv.js";
import { FacetFilterGroup } from "./advanced-table-facets.js";
import { AdvFooter } from "./advanced-table-footer.js";
import { BatchActionBar } from "./advanced-table-view-controls.js";
import { toggleFacetOption, useAdvancedTable } from "./use-advanced-table.js";

type TableState<TData extends object> = ReturnType<typeof useAdvancedTable<TData>>;

interface SectionProps<TData extends object> {
  props: AdvancedDataTableBaseProps<TData>;
  state: TableState<TData>;
  labels: AdvancedDataTableLabels;
}

const EMPTY_ROWS: never[] = [];

/** 去掉数据来源与数据状态属性 */
function omitSourceProps<TData extends object, TSource>(
  props: AdvancedDataTableProps<TData, TSource>,
) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    ...rest
  } = props;
  return rest;
}

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeDivProps<TData extends object, TSource>(
  props: AdvancedDataTableProps<TData, TSource>,
) {
  const {
    columns: _columns,
    getRowId: _getRowId,
    title: _title,
    description: _description,
    variant: _variant,
    striped: _striped,
    searchable: _searchable,
    showDensityToggle: _showDensityToggle,
    toolbarActions: _toolbarActions,
    onRowClick: _onRowClick,
    facets: _facets,
    batchActions: _batchActions,
    onExportCsv: _onExportCsv,
    pageSize: _pageSize,
    query: _query,
    defaultQuery: _defaultQuery,
    onQueryChange: _onQueryChange,
    density: _density,
    defaultDensity: _defaultDensity,
    onDensityChange: _onDensityChange,
    hiddenColumns: _hiddenColumns,
    defaultHiddenColumns: _defaultHiddenColumns,
    onHiddenColumnsChange: _onHiddenColumnsChange,
    filters: _filters,
    defaultFilters: _defaultFilters,
    onFiltersChange: _onFiltersChange,
    sorting: _sorting,
    defaultSorting: _defaultSorting,
    onSortingChange: _onSortingChange,
    selectedRowIds: _selectedRowIds,
    defaultSelectedRowIds: _defaultSelectedRowIds,
    onSelectedRowIdsChange: _onSelectedRowIdsChange,
    pageIndex: _pageIndex,
    defaultPageIndex: _defaultPageIndex,
    onPageIndexChange: _onPageIndexChange,
    labels: _labels,
    className: _className,
    ...rest
  } = omitSourceProps(props);
  return rest;
}

const AdvTableGrid = <TData extends object>({
  props,
  state,
  labels,
  titleId,
}: SectionProps<TData> & { titleId: string }) => {
  const selectable = (props.batchActions?.length ?? 0) > 0;
  const hasActiveFilters =
    state.query.length > 0 || Object.values(state.activeFacets).some((list) => list.length > 0);
  return (
    <div
      // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
      tabIndex={0}
      data-slot="advanced-table-scroll"
      className="w-full overflow-x-auto outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <table
        aria-labelledby={props.title ? titleId : undefined}
        aria-label={props.title ? undefined : labels.table}
        className="w-full border-collapse"
      >
        <AdvHead
          headers={state.table.getHeaderGroups().flatMap((group) => group.headers)}
          colMap={state.colMap}
          selectable={selectable}
          allSelected={state.table.getIsAllPageRowsSelected()}
          someSelected={state.table.getIsSomePageRowsSelected()}
          selectAllLabel={labels.selectAllRows}
          onToggleAll={(checked) => state.table.toggleAllPageRowsSelected(checked)}
        />
        <tbody className="divide-y divide-border/70 dark:divide-white/7">
          <AdvRows
            rows={state.table.getRowModel().rows}
            visibleCols={state.visibleCols}
            colMap={state.colMap}
            selectable={selectable}
            striped={Boolean(props.striped)}
            padClass={DENSITY_CELL_PADDING[state.density]}
            labels={labels}
            hasActiveFilters={hasActiveFilters}
            onClearAllFilters={() => {
              state.setQuery("");
              state.setActiveFacets({});
            }}
            onRowClick={props.onRowClick}
          />
        </tbody>
      </table>
    </div>
  );
};

const AdvTableFooter = <TData extends object>({
  state,
  labels,
}: Omit<SectionProps<TData>, "props">) => {
  const { table } = state;
  return (
    <AdvFooter
      pageIndex={table.state.pagination.pageIndex}
      pageCount={table.getPageCount()}
      pageSize={table.state.pagination.pageSize}
      totalCount={table.getFilteredRowModel().rows.length}
      selectedCount={table.getSelectedRowModel().rows.length}
      canPrev={table.getCanPreviousPage()}
      canNext={table.getCanNextPage()}
      onPrev={() => table.previousPage()}
      onNext={() => table.nextPage()}
      labels={labels}
    />
  );
};

const renderFacetControls = <TData extends object>({
  props,
  state,
  labels,
}: SectionProps<TData>) =>
  props.facets?.length ? (
    <FacetFilterGroup
      data={state.facetData}
      facets={props.facets}
      activeFacets={state.activeFacets}
      labels={labels}
      onToggle={(id, val) => state.setActiveFacets((prev) => toggleFacetOption(prev, id, val))}
      onClearFacet={(id) => state.setActiveFacets((prev) => ({ ...prev, [id]: [] }))}
      onResetAll={() => state.setActiveFacets({})}
    />
  ) : undefined;

/** 提供 onExportCsv 且处于成功态时，返回导出当前过滤结果的处理函数 */
const createExportHandler = <TData extends object>(
  { props, state }: SectionProps<TData>,
  settled: boolean,
) => {
  const onExportCsv = props.onExportCsv;
  if (!onExportCsv || !settled) return undefined;
  return () => {
    const rows = state.table.getFilteredRowModel().rows.map((r) => r.original);
    onExportCsv(buildCsv(state.visibleCols, rows), rows);
  };
};

const AdvHeaderStack = <TData extends object>({
  titleId,
  settled,
  ...section
}: SectionProps<TData> & { titleId: string; settled: boolean }) => {
  const { props, state, labels } = section;
  const onExport = createExportHandler(section, settled);

  return (
    <>
      <AdvancedHeaderBar
        title={props.title}
        titleId={titleId}
        description={props.description}
        toolbarActions={props.toolbarActions}
        exportLabel={labels.exportCsv}
        onExport={onExport}
      />
      <AdvancedControlBar
        hasHeader={Boolean(props.title || props.description)}
        searchable={props.searchable ?? true}
        labels={labels}
        showDensityToggle={props.showDensityToggle ?? true}
        toolbarActions={props.toolbarActions}
        facetControls={renderFacetControls(section)}
        query={state.query}
        onQueryChange={state.setQuery}
        density={state.density}
        onDensityChange={state.setDensity}
        columns={props.columns}
        hiddenIds={state.hiddenIds}
        onToggleColumn={state.toggleColumn}
        onExport={onExport}
      />
      {settled && (
        <BatchActionBar
          selectedRows={state.table.getSelectedRowModel().rows.map((r) => r.original)}
          actions={props.batchActions ?? []}
          labels={labels}
          onClear={() => state.setSelectedIds([])}
        />
      )}
    </>
  );
};

export function AdvancedDataTable<TData extends object, TSource = TData[]>(
  props: AdvancedDataTableProps<TData, TSource>,
) {
  const data = useAdaptedData(props);
  const status = resolveDataStatus(props.status, !data?.length);
  const labels = useMemo(
    () => ({ ...DEFAULT_ADVANCED_DATA_TABLE_LABELS, ...props.labels }),
    [props.labels],
  );
  const state = useAdvancedTable(props, data ?? EMPTY_ROWS);
  const titleId = useId();
  const variant = props.variant ?? "default";
  const section = { props, state, labels };

  return (
    <div
      data-slot="advanced-data-table"
      data-variant={variant}
      data-status={status}
      aria-busy={status === "loading" || undefined}
      className={cn(advancedTableShellVariants({ variant }), props.className)}
      {...nativeDivProps(props)}
    >
      <AdvHeaderStack {...section} titleId={titleId} settled={status === "success"} />
      <DataState
        status={status}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={labels}
        skeletonRows={5}
      >
        <AdvTableGrid {...section} titleId={titleId} />
        <AdvTableFooter state={state} labels={labels} />
      </DataState>
    </div>
  );
}
