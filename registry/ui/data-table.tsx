// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * DataTable：支持排序、全局搜索、分页、行选择、可展开子行与统一数据状态的声明式数据表格。
 */

import { Button } from "@/components/ui/button";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { DrawCheckbox } from "@/components/ui/draw-checkbox";
import { cn } from "@/lib/utils";
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  flexRender,
  globalFilteringFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_alphanumeric,
  sortFn_basic,
  tableFeatures,
  type ColumnDef,
  type Header,
  type PaginationState,
  type Row,
  type RowSelectionState,
  useTable,
} from "@tanstack/react-table";
import { cva } from "class-variance-authority";
import {
  ArrowDown,
  ArrowUp,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Inbox,
  Search,
  X,
} from "lucide-react";
import {
  Fragment,
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useMemo,
  useState,
} from "react";

export const dataTableShellVariants = cva("w-full overflow-hidden font-sans text-card-foreground", {
  variants: {
    variant: {
      default:
        "rounded-xl border border-solid border-border bg-card shadow-xs dark:border-white/10",
      minimal:
        "rounded-xl border border-solid border-border/80 bg-background shadow-none dark:border-white/10 dark:bg-card/60",
      ghost: "border-0 bg-transparent shadow-none",
    },
  },
  defaultVariants: {
    variant: "default",
  },
});

export const dataTableCellVariants = cva("text-foreground first:pl-5 last:pr-5", {
  variants: {
    density: {
      compact: "px-3.5 py-2 text-xs",
      normal: "px-4 py-3 text-[13px]",
      comfortable: "px-4 py-3.5 text-sm",
    },
  },
  defaultVariants: {
    density: "normal",
  },
});

export const dataTableHeadCellVariants = cva(
  "font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
  {
    variants: {
      density: {
        compact: "h-9 px-3.5 text-[11px]",
        normal: "h-10 px-4 text-xs",
        comfortable: "h-11 px-4 text-xs",
      },
    },
    defaultVariants: {
      density: "normal",
    },
  },
);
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
const DATA_TABLE_FEATURES = tableFeatures({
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

type DataTableFeatures = typeof DATA_TABLE_FEATURES;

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

interface DataTableHeadProps<TData extends object> {
  headers: Header<DataTableFeatures, TData, unknown>[];
  columns: DataTableColumn<TData>[];
  density: DataTableDensity;
  stickyHeader: boolean;
  expandable: boolean;
  selectable: boolean;
  allSelected: boolean;
  someSelected: boolean;
  labels: DataTableLabels;
  onToggleAll: (checked: boolean) => void;
}

const DataTableHead = <TData extends object>({
  headers,
  columns,
  density,
  stickyHeader,
  expandable,
  selectable,
  allSelected,
  someSelected,
  labels,
  onToggleAll,
}: DataTableHeadProps<TData>) => (
  <thead className={cn(stickyHeader && "sticky top-0 z-(--ui-z-sticky) backdrop-blur-md")}>
    <tr className="border-b border-solid border-border/80 bg-muted/50 dark:border-white/10 dark:bg-white/[0.03]">
      {expandable && (
        <th scope="col" className={cn("w-10 pr-1 pl-4", dataTableHeadCellVariants({ density }))}>
          <span className="sr-only">{labels.expandColumn}</span>
        </th>
      )}
      {selectable && (
        <th
          scope="col"
          className={cn("w-11 pr-2 pl-5 text-left", dataTableHeadCellVariants({ density }))}
        >
          <DrawCheckbox
            aria-label={labels.selectAllRows}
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

const DataTableNoResultsRow = ({
  colSpan,
  labels,
  onClearSearch,
}: {
  colSpan: number;
  labels: DataTableLabels;
  onClearSearch?: () => void;
}) => (
  <tr>
    {/* oxlint-disable-next-line jsx-a11y/control-has-associated-label */}
    <td colSpan={Math.max(1, colSpan)} className="px-5 py-12 text-center">
      <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
        <span className="inline-flex size-9 items-center justify-center rounded-full border border-solid border-border bg-muted/60 text-muted-foreground">
          <Inbox aria-hidden="true" className="size-4" />
        </span>
        <p className="m-0 text-sm font-medium text-foreground">{labels.noResults}</p>
        {onClearSearch && (
          <Button variant="outline" size="sm" onClick={onClearSearch}>
            {labels.clearSearchAction}
          </Button>
        )}
      </div>
    </td>
  </tr>
);

interface DataTableBodyProps<TData extends object> {
  rows: Row<DataTableFeatures, TData>[];
  columns: DataTableColumn<TData>[];
  density: DataTableDensity;
  striped: boolean;
  selectable: boolean;
  expandedIds: Set<string>;
  labels: DataTableLabels;
  onToggleExpand: (rowId: string) => void;
  onClearSearch?: () => void;
  renderSubRow?: (row: TData) => ReactNode;
  onRowClick?: (row: TData) => void;
}

const DataTableBody = <TData extends object>(props: DataTableBodyProps<TData>) => {
  const colSpan = props.columns.length + (props.selectable ? 1 : 0) + (props.renderSubRow ? 1 : 0);
  if (props.rows.length === 0) {
    return (
      <DataTableNoResultsRow
        colSpan={colSpan}
        labels={props.labels}
        onClearSearch={props.onClearSearch}
      />
    );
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
          labels={props.labels}
          onToggleExpand={() => props.onToggleExpand(row.id)}
          renderSubRow={props.renderSubRow}
          onRowClick={props.onRowClick}
        />
      ))}
    </>
  );
};
const FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring";

const PAGE_BTN_CLASSES = cn(
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-border bg-card text-muted-foreground shadow-xs dark:border-white/12",
  "transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-accent/60 hover:text-foreground",
  FOCUS_RING,
  "disabled:pointer-events-none disabled:opacity-40",
);

const ALIGN_CLASS = {
  left: "text-left",
  center: "text-center",
  right: "text-right",
} as const;

const TableSearchInput = ({
  query,
  placeholder,
  labels,
  onChange,
}: {
  query: string;
  placeholder: string;
  labels: DataTableLabels;
  onChange: (next: string) => void;
}) => (
  <div className="relative w-full min-w-0 sm:w-56">
    <Search
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
    />
    <input
      type="search"
      aria-label={labels.search}
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={placeholder}
      className={cn(
        "h-8 w-full rounded-lg border border-solid border-border bg-background pr-7 pl-8 font-sans text-xs text-foreground shadow-xs transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) placeholder:text-muted-foreground/80 hover:border-foreground/20 dark:border-white/12 dark:bg-card/85 dark:hover:border-white/22",
        "outline-none focus:border-ring focus:bg-card focus:ring-1 focus:ring-ring focus:ring-inset",
      )}
    />
    {query.length > 0 && (
      <button
        type="button"
        aria-label={labels.clearSearch}
        onClick={() => onChange("")}
        className={cn(
          "absolute top-1/2 right-1.5 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
          FOCUS_RING,
        )}
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    )}
  </div>
);

const ToolbarTitle = ({ title, description }: { title?: ReactNode; description?: ReactNode }) => {
  if (!title && !description) return null;
  return (
    <div className="min-w-0">
      {title && <p className="m-0 text-sm font-semibold tracking-tight text-foreground">{title}</p>}
      {description && (
        <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
      )}
    </div>
  );
};

interface TableToolbarProps {
  title?: ReactNode;
  description?: ReactNode;
  searchable: boolean;
  searchPlaceholder: string;
  query: string;
  onQueryChange: (next: string) => void;
  totalCount: number;
  settled: boolean;
  toolbarActions?: ReactNode;
  labels: DataTableLabels;
}

const SplitTableToolbar = (p: TableToolbarProps) => (
  <div data-slot="data-table-toolbar">
    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-solid border-border/75 px-5 py-4 dark:border-white/10">
      <ToolbarTitle title={p.title} description={p.description} />
      <div className="flex shrink-0 flex-wrap items-center gap-2">{p.toolbarActions}</div>
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-solid border-border/75 px-5 py-3 dark:border-white/10">
      <TableSearchInput
        query={p.query}
        placeholder={p.searchPlaceholder}
        labels={p.labels}
        onChange={p.onQueryChange}
      />
      {p.settled && (
        <span className="shrink-0 font-mono text-xs text-muted-foreground tabular-nums">
          {p.labels.totalCount(p.totalCount)}
        </span>
      )}
    </div>
  </div>
);

const ToolbarControls = (p: TableToolbarProps) => (
  <div className="flex shrink-0 flex-wrap items-center gap-2.5">
    {p.searchable && (
      <>
        <TableSearchInput
          query={p.query}
          placeholder={p.searchPlaceholder}
          labels={p.labels}
          onChange={p.onQueryChange}
        />
        {p.settled && (
          <span className="shrink-0 rounded-md bg-muted px-2 py-1 font-mono text-[11px] font-medium text-muted-foreground tabular-nums">
            {p.labels.compactTotalCount(p.totalCount)}
          </span>
        )}
      </>
    )}
    {p.toolbarActions}
  </div>
);

const TableToolbar = (p: TableToolbarProps) => {
  const hasHeading = Boolean(p.title || p.description);
  const hasControls = Boolean(p.searchable || p.toolbarActions);
  if (!hasHeading && !hasControls) return null;
  if (hasHeading && p.searchable && p.toolbarActions) return <SplitTableToolbar {...p} />;

  return (
    <div
      data-slot="data-table-toolbar"
      className="flex flex-col gap-3 border-b border-solid border-border/75 px-5 py-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10"
    >
      <ToolbarTitle title={p.title} description={p.description} />
      {hasControls && <ToolbarControls {...p} />}
    </div>
  );
};

const SortHeaderButton = ({
  label,
  sorted,
  align,
  onToggle,
}: {
  label: string;
  sorted: false | "asc" | "desc";
  align: "left" | "center" | "right";
  onToggle: () => void;
}) => (
  <button
    type="button"
    onClick={onToggle}
    className={cn(
      "group -mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-solid border-transparent bg-transparent px-1.5 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent/70 hover:text-foreground",
      FOCUS_RING,
      align === "right" && "ml-auto flex-row-reverse",
      sorted && "text-foreground",
    )}
  >
    <span>{label}</span>
    {sorted === "asc" ? (
      <ArrowUp aria-hidden="true" className="size-3.5 text-foreground" />
    ) : sorted === "desc" ? (
      <ArrowDown aria-hidden="true" className="size-3.5 text-foreground" />
    ) : (
      <ChevronsUpDown
        aria-hidden="true"
        className="size-3.5 opacity-40 transition-opacity group-hover:opacity-80"
      />
    )}
  </button>
);

interface TablePaginationProps {
  pageIndex: number;
  pageCount: number;
  pageSize: number;
  totalCount: number;
  selectedCount: number;
  canPrev: boolean;
  canNext: boolean;
  labels: DataTableLabels;
  onPrev: () => void;
  onNext: () => void;
}

const TablePagination = (props: TablePaginationProps) => {
  if (props.totalCount <= props.pageSize && props.pageCount <= 1) return null;
  const start = props.totalCount === 0 ? 0 : props.pageIndex * props.pageSize + 1;
  const end = Math.min(props.totalCount, (props.pageIndex + 1) * props.pageSize);

  return (
    <div
      data-slot="data-table-pagination"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-solid border-border/75 bg-muted/25 px-5 py-3 text-xs text-muted-foreground dark:border-white/10 dark:bg-white/[0.015]"
    >
      <div className="flex items-center gap-2 tabular-nums">
        <span>{props.labels.range(start, end, props.totalCount)}</span>
        {props.selectedCount > 0 && (
          <span className="rounded bg-secondary px-1.5 py-0.5 text-[11px] font-medium text-foreground dark:bg-accent">
            {props.labels.selectedCount(props.selectedCount)}
          </span>
        )}
      </div>
      <div className="flex items-center gap-1.5">
        <span className="pr-1.5 font-mono text-xs tabular-nums">
          {props.labels.page(props.pageIndex + 1, Math.max(1, props.pageCount))}
        </span>
        <button
          type="button"
          aria-label={props.labels.previousPage}
          disabled={!props.canPrev}
          onClick={props.onPrev}
          className={PAGE_BTN_CLASSES}
        >
          <ChevronLeft aria-hidden="true" className="size-3.5" />
        </button>
        <button
          type="button"
          aria-label={props.labels.nextPage}
          disabled={!props.canNext}
          onClick={props.onNext}
          className={PAGE_BTN_CLASSES}
        >
          <ChevronRight aria-hidden="true" className="size-3.5" />
        </button>
      </div>
    </div>
  );
};
const isRowInteractiveTarget = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(
    target.closest(
      "button,a,input,select,textarea,label,[role='checkbox'],[role='switch'],[role='menuitem'],[contenteditable='true']",
    ),
  );

const createDataRowInteraction = <TData,>(original: TData, onRowClick?: (row: TData) => void) => ({
  onClick: onRowClick
    ? (event: MouseEvent<HTMLTableRowElement>) => {
        if (!isRowInteractiveTarget(event.target)) onRowClick(original);
      }
    : undefined,
  onKeyDown: onRowClick
    ? (event: KeyboardEvent<HTMLTableRowElement>) => {
        if (!isRowInteractiveTarget(event.target) && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onRowClick(original);
        }
      }
    : undefined,
});

const DataTableRowCells = <TData extends object>({
  row,
  columns,
  density,
}: {
  row: Row<DataTableFeatures, TData>;
  columns: DataTableColumn<TData>[];
  density: DataTableDensity;
}) => (
  <>
    {row.getAllCells().map((cell, idx) => {
      const align = columns[idx]?.align ?? "left";
      return (
        <td
          key={cell.id}
          className={cn(
            dataTableCellVariants({ density }),
            ALIGN_CLASS[align],
            align === "right" && "tabular-nums",
          )}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      );
    })}
  </>
);

const ExpandToggleCell = ({
  rowNumber,
  expanded,
  density,
  labels,
  onToggle,
}: {
  rowNumber: number;
  expanded: boolean;
  density: DataTableDensity;
  labels: DataTableLabels;
  onToggle: () => void;
}) => (
  <td className={cn("w-10 pr-1 pl-4", dataTableCellVariants({ density }))}>
    <button
      type="button"
      aria-expanded={expanded}
      aria-label={expanded ? labels.collapseRow(rowNumber) : labels.expandRow(rowNumber)}
      onClick={onToggle}
      className="inline-flex size-6 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent hover:text-foreground outline-none focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
    >
      <ChevronRight
        aria-hidden="true"
        className={cn(
          "size-3.5 transition-transform duration-(--ui-duration-fast) motion-reduce:transition-none",
          expanded && "rotate-90 text-foreground",
        )}
      />
    </button>
  </td>
);

interface DataTableRowProps<TData extends object> {
  row: Row<DataTableFeatures, TData>;
  rowNumber: number;
  columns: DataTableColumn<TData>[];
  density: DataTableDensity;
  striped: boolean;
  selectable: boolean;
  colSpan: number;
  expanded: boolean;
  labels: DataTableLabels;
  onToggleExpand?: () => void;
  renderSubRow?: (row: TData) => ReactNode;
  onRowClick?: (row: TData) => void;
}

const SelectRowCell = <TData extends object>({
  row,
  rowNumber,
  density,
  labels,
}: {
  row: Row<DataTableFeatures, TData>;
  rowNumber: number;
  density: DataTableDensity;
  labels: DataTableLabels;
}) => (
  <td className={cn("w-11 pr-2 pl-5", dataTableCellVariants({ density }))}>
    <DrawCheckbox
      aria-label={labels.selectRow(rowNumber)}
      checked={row.getIsSelected()}
      onCheckedChange={(checked) => row.toggleSelected(checked)}
    />
  </td>
);

const buildRowClassName = (striped: boolean, clickable: boolean) =>
  cn(
    "transition-colors duration-(--ui-duration-instant) hover:bg-muted/50 data-selected:bg-secondary/65 dark:hover:bg-white/[0.03] dark:data-selected:bg-white/[0.05]",
    striped && "even:bg-muted/35 dark:even:bg-white/[0.02]",
    clickable &&
      "cursor-pointer outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring",
  );

const DataTableRow = <TData extends object>(props: DataTableRowProps<TData>) => {
  const { row, rowNumber, columns, density, striped, selectable, expanded, renderSubRow, labels } =
    props;
  const { onClick, onKeyDown } = createDataRowInteraction(row.original, props.onRowClick);

  return (
    <Fragment>
      <tr
        data-selected={row.getIsSelected() ? "" : undefined}
        data-expanded={expanded ? "" : undefined}
        tabIndex={props.onRowClick ? 0 : undefined}
        onClick={onClick}
        onKeyDown={onKeyDown}
        className={buildRowClassName(striped, Boolean(props.onRowClick))}
      >
        {renderSubRow && props.onToggleExpand && (
          <ExpandToggleCell
            rowNumber={rowNumber}
            expanded={expanded}
            density={density}
            labels={labels}
            onToggle={props.onToggleExpand}
          />
        )}
        {selectable && (
          <SelectRowCell row={row} rowNumber={rowNumber} density={density} labels={labels} />
        )}
        <DataTableRowCells row={row} columns={columns} density={density} />
      </tr>
      {renderSubRow && expanded && (
        <tr className="bg-muted/30 dark:bg-white/[0.02]">
          <td colSpan={props.colSpan} className="px-6 py-4 text-xs text-foreground">
            {renderSubRow(row.original)}
          </td>
        </tr>
      )}
    </Fragment>
  );
};
export const DEFAULT_DATA_TABLE_LABELS: DataTableLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  table: "数据表格",
  search: "搜索表格",
  searchPlaceholder: "搜索记录…",
  clearSearch: "清除搜索",
  totalCount: (count) => `共 ${count} 条`,
  compactTotalCount: (count) => `${count} 条`,
  expandColumn: "展开详情",
  expandRow: (rowNumber) => `展开第 ${rowNumber} 行详情`,
  collapseRow: (rowNumber) => `收起第 ${rowNumber} 行详情`,
  selectAllRows: "选择当前页全部行",
  selectRow: (rowNumber) => `选择第 ${rowNumber} 行`,
  noResults: "暂无匹配记录",
  clearSearchAction: "清空搜索",
  range: (start, end, total) => `显示 ${start}–${end} 条，共 ${total} 条`,
  selectedCount: (count) => `已选 ${count} 项`,
  page: (page, pageCount) => `第 ${page} / ${pageCount} 页`,
  previousPage: "上一页",
  nextPage: "下一页",
};

type Updater<T> = T | ((prev: T) => T);

const useControllable = <T,>(
  value: T | undefined,
  defaultValue: T,
  onChange?: (next: T) => void,
) => {
  const [inner, setInner] = useState(defaultValue);
  const current = value === undefined ? inner : value;
  const set = (updater: Updater<T>) => {
    const next = typeof updater === "function" ? (updater as (prev: T) => T)(current) : updater;
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [current, set] as const;
};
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

function useDataTable<TData extends object>(props: DataTableBaseProps<TData>, rows: TData[]) {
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
