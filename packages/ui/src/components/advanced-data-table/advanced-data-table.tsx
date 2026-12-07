"use client";

/**
 * AdvancedDataTable：内置多选分面筛选弹层、毛玻璃列显隐控制、
 * 行密度切换、斑马纹、多列骨架态、批量操作栏与 CSV 导出钩子的高级数据表格。
 */
import { cn } from "@matt-ui/utils";
import type { AdvancedDataTableProps } from "./advanced-data-table.types.js";
import {
  advancedTableShellVariants,
  DENSITY_CELL_PADDING,
} from "./advanced-data-table.variants.js";
import { AdvHead, AdvRows } from "./advanced-table-body.js";
import {
  AdvancedControlBar,
  AdvancedHeaderBar,
  BatchActionBar,
} from "./advanced-table-controls.js";
import { buildCsv } from "./advanced-table-csv.js";
import { FacetFilterGroup } from "./advanced-table-facets.js";
import { AdvFooter } from "./advanced-table-footer.js";
import { toggleFacetOption, useAdvancedTable } from "./use-advanced-table.js";

const AdvTableGrid = <TData extends object>({
  props,
  state,
  selectable,
  hasActiveFilters,
}: {
  props: AdvancedDataTableProps<TData>;
  state: ReturnType<typeof useAdvancedTable<TData>>;
  selectable: boolean;
  hasActiveFilters: boolean;
}) => (
  <div
    // oxlint-disable-next-line jsx-a11y/no-noninteractive-tabindex
    tabIndex={0}
    aria-label={props.title ?? "高级数据表格"}
    className="w-full overflow-x-auto outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
  >
    <table className="w-full border-collapse">
      <AdvHead
        headers={state.table.getHeaderGroups().flatMap((group) => group.headers)}
        colMap={state.colMap}
        selectable={selectable}
        allSelected={state.table.getIsAllPageRowsSelected()}
        someSelected={state.table.getIsSomePageRowsSelected()}
        onToggleAll={(checked) => state.table.toggleAllPageRowsSelected(checked)}
      />
      <tbody className="divide-y divide-border/70 dark:divide-white/7">
        <AdvRows
          rows={state.table.getRowModel().rows}
          visibleCols={state.visibleCols}
          colMap={state.colMap}
          selectable={selectable}
          striped={Boolean(props.striped)}
          loading={Boolean(props.loading)}
          padClass={DENSITY_CELL_PADDING[state.density]}
          emptyMessage={props.emptyMessage ?? "暂无匹配记录"}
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

const renderFacetControls = <TData extends object>(
  props: AdvancedDataTableProps<TData>,
  state: ReturnType<typeof useAdvancedTable<TData>>,
) =>
  props.facets?.length ? (
    <FacetFilterGroup
      data={state.facetData}
      facets={props.facets}
      activeFacets={state.activeFacets}
      onToggle={(id, val) => state.setActiveFacets((prev) => toggleFacetOption(prev, id, val))}
      onClearFacet={(id) => state.setActiveFacets((prev) => ({ ...prev, [id]: [] }))}
      onResetAll={() => state.setActiveFacets({})}
    />
  ) : undefined;

const AdvHeaderStack = <TData extends object>({
  props,
  state,
  matchedRows,
  selectedRows,
}: {
  props: AdvancedDataTableProps<TData>;
  state: ReturnType<typeof useAdvancedTable<TData>>;
  matchedRows: TData[];
  selectedRows: TData[];
}) => {
  const onExport = props.onExportCsv
    ? () => props.onExportCsv?.(buildCsv(state.visibleCols, matchedRows), matchedRows)
    : undefined;

  return (
    <>
      <AdvancedHeaderBar
        title={props.title}
        description={props.description}
        toolbarActions={props.toolbarActions}
        onExport={onExport}
      />
      <AdvancedControlBar
        hasHeader={Boolean(props.title || props.description)}
        searchable={props.searchable ?? true}
        searchPlaceholder={props.searchPlaceholder ?? "搜索关键字…"}
        showDensityToggle={props.showDensityToggle ?? true}
        toolbarActions={props.toolbarActions}
        facetControls={renderFacetControls(props, state)}
        query={state.query}
        onQueryChange={state.setQuery}
        density={state.density}
        onDensityChange={state.setDensity}
        columns={props.columns}
        hiddenIds={state.hiddenIds}
        onToggleColumn={state.toggleColumn}
        onExport={onExport}
      />
      <BatchActionBar
        selectedRows={selectedRows}
        actions={props.batchActions ?? []}
        onClear={() => state.setRowSelection({})}
      />
    </>
  );
};

export const AdvancedDataTable = <TData extends object>(props: AdvancedDataTableProps<TData>) => {
  const state = useAdvancedTable(props);
  const matchedRows = state.table.getFilteredRowModel().rows.map((r) => r.original);
  const selectedRows = state.table.getSelectedRowModel().rows.map((r) => r.original);
  const variant = props.variant ?? "default";
  const hasActiveFilters =
    state.query.length > 0 || Object.values(state.activeFacets).some((list) => list.length > 0);

  return (
    <div
      data-slot="advanced-data-table"
      data-variant={variant}
      className={cn(advancedTableShellVariants({ variant }), props.className)}
    >
      <AdvHeaderStack
        props={props}
        state={state}
        matchedRows={matchedRows}
        selectedRows={selectedRows}
      />
      <AdvTableGrid
        props={props}
        state={state}
        selectable={(props.batchActions?.length ?? 0) > 0}
        hasActiveFilters={hasActiveFilters}
      />
      <AdvFooter
        pageIndex={state.table.state.pagination.pageIndex}
        pageCount={state.table.getPageCount()}
        pageSize={state.table.state.pagination.pageSize}
        totalCount={matchedRows.length}
        selectedCount={selectedRows.length}
        canPrev={state.table.getCanPreviousPage()}
        canNext={state.table.getCanNextPage()}
        onPrev={() => state.table.previousPage()}
        onNext={() => state.table.nextPage()}
      />
    </div>
  );
};
