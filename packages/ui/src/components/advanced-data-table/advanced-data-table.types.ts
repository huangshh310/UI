/**
 * AdvancedDataTable 组件的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";
import type { DataTableColumn } from "../data-table/index.js";

export type AdvancedDataTableDensity = "compact" | "normal" | "comfortable";
export type AdvancedDataTableVariant = "default" | "minimal" | "elevated";

export interface AdvancedTableColumn<TData> extends DataTableColumn<TData> {
  /** 是否允许在列显隐面板中隐藏，默认 true */
  hideable?: boolean;
}

export interface AdvancedTableFacet<TData> {
  id: string;
  label: string;
  options: { value: string; label: string }[];
  getValue: (row: TData) => string;
}

export interface AdvancedTableBatchAction<TData> {
  id: string;
  label: string;
  tone?: "default" | "destructive";
  onAction: (rows: TData[]) => void;
}

/** 分面筛选状态：分面 id → 已选选项值 */
export type AdvancedTableFilters = Record<string, string[]>;

/** 排序状态：按优先级排列的排序列 */
export type AdvancedTableSorting = { id: string; desc: boolean }[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AdvancedDataTableLabels extends DataStateLabels {
  /** 未提供 title 时表格滚动区域的无障碍名称 */
  table: string;
  search: string;
  searchPlaceholder: string;
  clearSearch: string;
  densityGroup: string;
  densityCompact: string;
  densityNormal: string;
  densityComfortable: string;
  columns: string;
  visibleColumns: string;
  exportCsv: string;
  selectedCount: (count: number) => string;
  clearSelection: string;
  selectAllRows: string;
  selectRow: (rowNumber: number) => string;
  filterBy: (facet: string) => string;
  clearFacet: string;
  resetFilters: string;
  /** 搜索或筛选后无匹配行 */
  noResults: string;
  clearFilters: string;
  range: (start: number, end: number, total: number) => string;
  noMatches: string;
  page: (page: number, pageCount: number) => string;
  previousPage: string;
  nextPage: string;
}

export interface AdvancedDataTableBaseProps<TData>
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  columns: AdvancedTableColumn<TData>[];
  getRowId?: (row: TData, index: number) => string;
  title?: ReactNode;
  description?: ReactNode;
  /** 容器外观风格 */
  variant?: AdvancedDataTableVariant;
  /** 是否开启斑马纹交替底色 */
  striped?: boolean;
  /** 是否展示顶部搜索输入框，默认 true */
  searchable?: boolean;
  /** 是否展示行密度切换器，默认 true */
  showDensityToggle?: boolean;
  /** 顶部工具栏自定义扩展操作 */
  toolbarActions?: ReactNode;
  /** 单行点击回调（自动忽略复选框与内部按钮点击） */
  onRowClick?: (row: TData) => void;
  /** 分面筛选分组 */
  facets?: AdvancedTableFacet<TData>[];
  /** 多选批量操作；提供时渲染行复选框 */
  batchActions?: AdvancedTableBatchAction<TData>[];
  /** 导出 CSV 回调；传入时显示导出按钮，接收当前过滤后的 CSV 文本与行数据 */
  onExportCsv?: (csv: string, rows: TData[]) => void;
  /** 每页行数，默认 5 */
  pageSize?: number;
  /** 受控搜索关键字 */
  query?: string;
  /** 非受控初始搜索关键字 */
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** 受控行密度 */
  density?: AdvancedDataTableDensity;
  /** 非受控初始行密度 */
  defaultDensity?: AdvancedDataTableDensity;
  onDensityChange?: (density: AdvancedDataTableDensity) => void;
  /** 受控隐藏列 id */
  hiddenColumns?: string[];
  /** 非受控初始隐藏列 id */
  defaultHiddenColumns?: string[];
  onHiddenColumnsChange?: (ids: string[]) => void;
  /** 受控分面筛选 */
  filters?: AdvancedTableFilters;
  /** 非受控初始分面筛选 */
  defaultFilters?: AdvancedTableFilters;
  onFiltersChange?: (filters: AdvancedTableFilters) => void;
  /** 受控排序 */
  sorting?: AdvancedTableSorting;
  /** 非受控初始排序 */
  defaultSorting?: AdvancedTableSorting;
  onSortingChange?: (sorting: AdvancedTableSorting) => void;
  /** 受控已选行 id（由 getRowId 决定，未提供时为行索引） */
  selectedRowIds?: string[];
  /** 非受控初始已选行 id */
  defaultSelectedRowIds?: string[];
  onSelectedRowIdsChange?: (ids: string[]) => void;
  /** 受控页码（从 0 开始） */
  pageIndex?: number;
  /** 非受控初始页码（从 0 开始） */
  defaultPageIndex?: number;
  onPageIndexChange?: (pageIndex: number) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AdvancedDataTableLabels>;
}

export type AdvancedDataTableProps<TData, TSource = TData[]> = AdvancedDataTableBaseProps<TData> &
  DataSourceProps<TData[], TSource>;
