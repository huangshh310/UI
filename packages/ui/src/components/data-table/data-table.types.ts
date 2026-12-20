/**
 * DataTable 组件的公开类型定义，隔离内部表格状态实现。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type DataTableVariant = "default" | "minimal" | "ghost";
export type DataTableDensity = "compact" | "normal" | "comfortable";

/** 排序状态：按优先级排列的排序列 */
export type DataTableSorting = { id: string; desc: boolean }[];

export interface DataTableColumn<TData> {
  /** 列唯一标识 */
  id: string;
  /** 表头标题 */
  header: string;
  /** 提取排序与全局搜索用的纯值 */
  accessor?: (row: TData) => string | number | boolean | null | undefined;
  /** 自定义单元格渲染 */
  cell?: (row: TData) => ReactNode;
  /** 是否允许点击表头排序 */
  sortable?: boolean;
  /** 单元格对齐方式，数值列推荐 right */
  align?: "left" | "center" | "right";
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DataTableLabels extends DataStateLabels {
  /** 未提供 title 时表格滚动区域的无障碍名称 */
  table: string;
  search: string;
  searchPlaceholder: string;
  clearSearch: string;
  totalCount: (count: number) => string;
  compactTotalCount: (count: number) => string;
  expandColumn: string;
  expandRow: (rowNumber: number) => string;
  collapseRow: (rowNumber: number) => string;
  selectAllRows: string;
  selectRow: (rowNumber: number) => string;
  noResults: string;
  clearSearchAction: string;
  range: (start: number, end: number, total: number) => string;
  selectedCount: (count: number) => string;
  page: (page: number, pageCount: number) => string;
  previousPage: string;
  nextPage: string;
}

export interface DataTableBaseProps<TData>
  extends Omit<ComponentProps<"div">, "title" | "children">, DataStatusProps {
  /** 声明式列定义 */
  columns: DataTableColumn<TData>[];
  /** 提取行唯一标识，未提供时使用行索引 */
  getRowId?: (row: TData, index: number) => string;
  /** 表格标题 */
  title?: ReactNode;
  /** 表格副标题 */
  description?: ReactNode;
  /** 容器外观风格 */
  variant?: DataTableVariant;
  /** 行高与单元格内边距密度 */
  density?: DataTableDensity;
  /** 是否开启斑马纹交替底色 */
  striped?: boolean;
  /** 是否吸顶表头（配合固定高度容器垂直滚动） */
  stickyHeader?: boolean;
  /** 顶部工具栏右侧扩展槽 */
  toolbarActions?: ReactNode;
  /** 点击行回调（自动忽略复选框与内部按钮点击） */
  onRowClick?: (row: TData) => void;
  /** 是否显示全局搜索输入框 */
  searchable?: boolean;
  /** 搜索输入框占位符，缺省使用 labels.searchPlaceholder */
  searchPlaceholder?: string;
  /** 是否开启多选复选框列 */
  selectable?: boolean;
  /** 选中行变化回调 */
  onSelectionChange?: (rows: TData[]) => void;
  /** 每页条数，默认 5 */
  pageSize?: number;
  /** 展开行自定义详情渲染（传入时自动在左侧展示展开/收起按钮列） */
  renderSubRow?: (row: TData) => ReactNode;
  /** 空数据文案快捷项，推荐使用 labels.empty */
  emptyMessage?: string;
  /** 受控搜索关键字 */
  query?: string;
  /** 非受控初始搜索关键字 */
  defaultQuery?: string;
  /** 搜索关键字变化回调 */
  onQueryChange?: (query: string) => void;
  /** 受控排序状态 */
  sorting?: DataTableSorting;
  /** 非受控初始排序状态 */
  defaultSorting?: DataTableSorting;
  /** 排序状态变化回调 */
  onSortingChange?: (sorting: DataTableSorting) => void;
  /** 受控已选行 ID 列表 */
  selectedRowIds?: string[];
  /** 非受控初始已选行 ID 列表 */
  defaultSelectedRowIds?: string[];
  /** 已选行 ID 变化回调 */
  onSelectedRowIdsChange?: (ids: string[]) => void;
  /** 受控已展开行 ID 列表 */
  expandedRowIds?: string[];
  /** 非受控初始已展开行 ID 列表 */
  defaultExpandedRowIds?: string[];
  /** 已展开行 ID 变化回调 */
  onExpandedRowIdsChange?: (ids: string[]) => void;
  /** 受控页码（从 0 开始） */
  pageIndex?: number;
  /** 非受控初始页码（从 0 开始） */
  defaultPageIndex?: number;
  /** 页码变化回调 */
  onPageIndexChange?: (pageIndex: number) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<DataTableLabels>;
}

export type DataTableProps<TData, TSource = TData[]> = DataTableBaseProps<TData> &
  DataSourceProps<TData[], TSource>;
