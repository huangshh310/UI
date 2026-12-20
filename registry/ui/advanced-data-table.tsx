// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * AdvancedDataTable：内置多选分面筛选弹层、毛玻璃列显隐控制、行密度切换、斑马纹、
 * 批量操作栏与 CSV 导出钩子的高级数据表格。行数据由使用者提供（data，可经 adapter 转换），
 * 搜索、密度、列显隐、筛选、排序、行选择与分页均支持受控与非受控。
 */

import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { type DataTableColumn } from "@/components/ui/data-table";
import { DrawCheckbox } from "@/components/ui/draw-checkbox";
import { cn } from "@/lib/utils";
import { Popover } from "@base-ui/react/popover";
import {
  columnFilteringFeature,
  columnVisibilityFeature,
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
  type ColumnFiltersState,
  type ColumnVisibilityState,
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
  Check,
  ChevronLeft,
  ChevronRight,
  ChevronsUpDown,
  Columns3,
  Download,
  Inbox,
  PlusCircle,
  Search,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type KeyboardEvent,
  type MouseEvent,
  type ReactNode,
  useId,
  useMemo,
  useState,
} from "react";

export const advancedTableShellVariants = cva(
  "w-full overflow-hidden font-sans text-card-foreground",
  {
    variants: {
      variant: {
        default:
          "rounded-xl border border-solid border-border bg-card shadow-xs dark:border-white/10 dark:shadow-[0_12px_30px_-10px_rgba(0,0,0,0.45)]",
        minimal:
          "rounded-xl border border-solid border-border/80 bg-background shadow-none dark:border-white/10 dark:bg-card/60",
        elevated:
          "rounded-xl border border-solid border-border bg-card shadow-[0_12px_32px_-12px_rgba(0,0,0,0.08),0_2px_6px_-1px_rgba(0,0,0,0.04)] dark:border-white/12 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export const ADV_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

/** 工具栏统一 32px（h-8）发丝描边按钮，与 Button outline 保持一致 */
export const ADV_CTRL_BTN =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium whitespace-nowrap text-foreground shadow-xs transition-[background-color,border-color,color] duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-accent/60 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/12 dark:bg-card/90 dark:hover:border-white/22 dark:hover:bg-accent";

/** 分面筛选虚线触发按钮样式 */
export const ADV_FACET_BTN =
  "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg border border-dashed border-border bg-background px-2.5 font-sans text-xs font-medium whitespace-nowrap text-foreground shadow-xs transition-[background-color,border-color,color] duration-(--ui-duration-fast) hover:border-foreground/25 hover:bg-accent/55 outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset dark:border-white/15 dark:bg-card/75 dark:hover:border-white/25 dark:hover:bg-accent";

export const ADV_POPOVER_CLASSES =
  "min-w-48 origin-(--transform-origin) rounded-xl border border-solid border-border bg-popover/98 p-1.5 text-popover-foreground backdrop-blur-xl shadow-[0_10px_30px_-8px_rgba(0,0,0,0.12),0_2px_6px_-1px_rgba(0,0,0,0.04)] outline-none transition-[transform,opacity] duration-(--ui-duration-normal) ease-[cubic-bezier(0.34,1.56,0.64,1)] data-starting-style:-translate-y-1 data-starting-style:scale-[0.97] data-starting-style:opacity-0 data-ending-style:-translate-y-0.5 data-ending-style:scale-[0.98] data-ending-style:opacity-0 dark:border-white/10 dark:bg-popover/96 dark:shadow-[0_18px_40px_-10px_rgba(0,0,0,0.65)]";

export const DENSITY_CELL_PADDING: Record<AdvancedDataTableDensity, string> = {
  compact: "py-2 text-xs",
  normal: "py-3 text-[13px]",
  comfortable: "py-3.5 text-sm",
};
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
export const DEFAULT_ADVANCED_DATA_TABLE_LABELS: AdvancedDataTableLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  table: "高级数据表格",
  search: "搜索高级表格",
  searchPlaceholder: "搜索关键字…",
  clearSearch: "清除搜索",
  densityGroup: "行密度",
  densityCompact: "紧凑",
  densityNormal: "标准",
  densityComfortable: "宽松",
  columns: "列显隐",
  visibleColumns: "显示列",
  exportCsv: "导出 CSV",
  selectedCount: (count) => `已选 ${count} 项`,
  clearSelection: "取消选择",
  selectAllRows: "选择当前页全部行",
  selectRow: (rowNumber) => `选择第 ${rowNumber} 行`,
  filterBy: (facet) => `按${facet}筛选`,
  clearFacet: "清除此项筛选",
  resetFilters: "重置",
  noResults: "暂无匹配记录",
  clearFilters: "清空搜索与筛选",
  range: (start, end, total) => `显示 ${start}–${end} 条，共 ${total} 条`,
  noMatches: "共 0 条匹配记录",
  page: (page, pageCount) => `第 ${page} / ${pageCount} 页`,
  previousPage: "上一页",
  nextPage: "下一页",
};

/** TanStack 状态更新器：值或基于上一值的函数 */
type Updater<T> = T | ((prev: T) => T);

/** 受控值优先；未受控时写入内部状态。每次变化都通知 onChange */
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
const filterFn_facetMatch = (
  row: { getValue: (columnId: string) => unknown },
  columnId: string,
  filterValue: unknown,
) => {
  if (!Array.isArray(filterValue) || filterValue.length === 0) return true;
  return filterValue.includes(String(row.getValue(columnId) ?? ""));
};

const ADV_TABLE_FEATURES = tableFeatures({
  columnFilteringFeature,
  columnVisibilityFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  rowSelectionFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: { includesString: filterFn_includesString, facetMatch: filterFn_facetMatch },
  sortFns: { alphanumeric: sortFn_alphanumeric, basic: sortFn_basic },
});

type AdvTableFeatures = typeof ADV_TABLE_FEATURES;

const ALIGN_MAP = { left: "text-left", center: "text-center", right: "text-right" } as const;

const isInteractiveTarget = (target: EventTarget | null) =>
  target instanceof Element &&
  Boolean(
    target.closest(
      "button,a,input,select,textarea,label,[role='checkbox'],[role='switch'],[role='menuitem'],[contenteditable='true']",
    ),
  );

const AdvHeaderCell = <TData extends object>({
  col,
  sorted,
  onSort,
}: {
  col: AdvancedTableColumn<TData>;
  sorted: false | "asc" | "desc";
  onSort: () => void;
}) => {
  const align = col.align ?? "left";
  return (
    <th
      scope="col"
      aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}
      className={cn(
        "h-10 px-4 text-xs font-medium whitespace-nowrap text-muted-foreground first:pl-5 last:pr-5",
        ALIGN_MAP[align],
      )}
    >
      {col.sortable ? (
        <button
          type="button"
          onClick={onSort}
          className={cn(
            "group -mx-1.5 inline-flex cursor-pointer items-center gap-1 rounded-md border border-solid border-transparent bg-transparent px-1.5 py-1 font-sans text-xs font-medium text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-accent/70 hover:text-foreground",
            ADV_FOCUS_RING,
            align === "right" && "ml-auto flex-row-reverse",
            sorted && "text-foreground",
          )}
        >
          <span>{col.header}</span>
          {sorted === "asc" ? (
            <ArrowUp aria-hidden="true" className="size-3.5 text-signal" />
          ) : sorted === "desc" ? (
            <ArrowDown aria-hidden="true" className="size-3.5 text-signal" />
          ) : (
            <ChevronsUpDown
              aria-hidden="true"
              className="size-3.5 opacity-40 transition-opacity group-hover:opacity-80"
            />
          )}
        </button>
      ) : (
        col.header
      )}
    </th>
  );
};

const AdvHead = <TData extends object>({
  headers,
  colMap,
  selectable,
  allSelected,
  someSelected,
  selectAllLabel,
  onToggleAll,
}: {
  headers: Header<AdvTableFeatures, TData, unknown>[];
  colMap: Map<string, AdvancedTableColumn<TData>>;
  selectable: boolean;
  allSelected: boolean;
  someSelected: boolean;
  selectAllLabel: string;
  onToggleAll: (checked: boolean) => void;
}) => (
  <thead>
    <tr className="border-b border-solid border-border/80 bg-muted/50 dark:border-white/10 dark:bg-white/[0.03]">
      {selectable && (
        <th scope="col" className="h-10 w-11 pr-2 pl-5 text-left">
          <DrawCheckbox
            tone="signal"
            aria-label={selectAllLabel}
            checked={allSelected}
            indeterminate={someSelected}
            onCheckedChange={onToggleAll}
          />
        </th>
      )}
      {headers.map((header) => {
        const col = colMap.get(header.column.id);
        if (!col) return null;
        return (
          <AdvHeaderCell
            key={header.id}
            col={col}
            sorted={header.column.getIsSorted()}
            onSort={() => header.column.toggleSorting()}
          />
        );
      })}
    </tr>
  </thead>
);

const AdvRowCells = <TData extends object>({
  row,
  colMap,
  padClass,
}: {
  row: Row<AdvTableFeatures, TData>;
  colMap: Map<string, AdvancedTableColumn<TData>>;
  padClass: string;
}) => (
  <>
    {row.getVisibleCells().map((cell) => {
      const col = colMap.get(cell.column.id);
      if (!col) return null;
      const align = col.align ?? "left";
      return (
        <td
          key={cell.id}
          className={cn(
            "px-4 text-foreground first:pl-5 last:pr-5",
            padClass,
            ALIGN_MAP[align],
            align === "right" && "tabular-nums",
          )}
        >
          {flexRender(cell.column.columnDef.cell, cell.getContext())}
        </td>
      );
    })}
  </>
);

const createAdvRowHandlers = <TData,>(original: TData, onRowClick?: (row: TData) => void) => ({
  onClick: onRowClick
    ? (event: MouseEvent<HTMLTableRowElement>) => {
        if (!isInteractiveTarget(event.target)) onRowClick(original);
      }
    : undefined,
  onKeyDown: onRowClick
    ? (event: KeyboardEvent<HTMLTableRowElement>) => {
        if (!isInteractiveTarget(event.target) && (event.key === "Enter" || event.key === " ")) {
          event.preventDefault();
          onRowClick(original);
        }
      }
    : undefined,
});

const AdvRow = <TData extends object>({
  row,
  rowNumber,
  colMap,
  selectable,
  striped,
  padClass,
  selectRowLabel,
  onRowClick,
}: {
  row: Row<AdvTableFeatures, TData>;
  rowNumber: number;
  selectRowLabel: (rowNumber: number) => string;
  colMap: Map<string, AdvancedTableColumn<TData>>;
  selectable: boolean;
  striped: boolean;
  padClass: string;
  onRowClick?: (row: TData) => void;
}) => {
  const { onClick, onKeyDown } = createAdvRowHandlers(row.original, onRowClick);
  return (
    <tr
      data-selected={row.getIsSelected() ? "" : undefined}
      tabIndex={onRowClick ? 0 : undefined}
      onClick={onClick}
      onKeyDown={onKeyDown}
      className={cn(
        "transition-colors duration-(--ui-duration-instant) hover:bg-muted/50 data-selected:bg-signal/[0.06] dark:hover:bg-white/[0.03] dark:data-selected:bg-signal/12",
        striped && "even:bg-muted/35 dark:even:bg-white/[0.02]",
        onRowClick &&
          "cursor-pointer outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset",
      )}
    >
      {selectable && (
        <td className={cn("w-11 pr-2 pl-5", padClass)}>
          <DrawCheckbox
            tone="signal"
            aria-label={selectRowLabel(rowNumber)}
            checked={row.getIsSelected()}
            onCheckedChange={(checked) => row.toggleSelected(checked)}
          />
        </td>
      )}
      <AdvRowCells row={row} colMap={colMap} padClass={padClass} />
    </tr>
  );
};

interface AdvRowsProps<TData extends object> {
  rows: Row<AdvTableFeatures, TData>[];
  visibleCols: AdvancedTableColumn<TData>[];
  colMap: Map<string, AdvancedTableColumn<TData>>;
  selectable: boolean;
  striped: boolean;
  padClass: string;
  labels: AdvancedDataTableLabels;
  hasActiveFilters: boolean;
  onClearAllFilters: () => void;
  onRowClick?: (row: TData) => void;
}

const AdvRows = <TData extends object>(p: AdvRowsProps<TData>) => {
  const colSpan = p.visibleCols.length + (p.selectable ? 1 : 0);
  if (p.rows.length === 0) {
    return (
      <AdvEmptyRow
        colSpan={colSpan}
        emptyMessage={p.labels.noResults}
        clearLabel={p.labels.clearFilters}
        hasActiveFilters={p.hasActiveFilters}
        onClearAllFilters={p.onClearAllFilters}
      />
    );
  }
  return (
    <>
      {p.rows.map((row, idx) => (
        <AdvRow
          key={row.id}
          row={row}
          rowNumber={idx + 1}
          colMap={p.colMap}
          selectable={p.selectable}
          striped={p.striped}
          padClass={p.padClass}
          selectRowLabel={p.labels.selectRow}
          onRowClick={p.onRowClick}
        />
      ))}
    </>
  );
};
const AdvSearchInput = ({
  query,
  labels,
  onChange,
}: {
  query: string;
  labels: AdvancedDataTableLabels;
  onChange: (next: string) => void;
}) => (
  <div className="relative w-full min-w-0 sm:w-44 xl:w-52">
    <Search
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground"
    />
    <input
      type="search"
      aria-label={labels.search}
      value={query}
      onChange={(event) => onChange(event.target.value)}
      placeholder={labels.searchPlaceholder}
      className="h-8 w-full rounded-lg border border-solid border-border bg-background pr-7 pl-8 font-sans text-xs text-foreground shadow-xs outline-none transition-[border-color,box-shadow,background-color] duration-(--ui-duration-fast) placeholder:text-muted-foreground/80 hover:border-foreground/20 focus:border-ring focus:bg-card focus:ring-1 focus:ring-ring focus:ring-inset dark:border-white/12 dark:bg-card/85 dark:hover:border-white/22"
    />
    {query.length > 0 && (
      <button
        type="button"
        aria-label={labels.clearSearch}
        onClick={() => onChange("")}
        className={cn(
          "absolute top-1/2 right-1.5 inline-flex size-5 -translate-y-1/2 cursor-pointer items-center justify-center rounded-md border border-solid border-transparent bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
          ADV_FOCUS_RING,
        )}
      >
        <X aria-hidden="true" className="size-3" />
      </button>
    )}
  </div>
);

const ExportButton = ({ label, onExport }: { label: string; onExport?: () => void }) =>
  onExport ? (
    <button type="button" onClick={onExport} className={ADV_CTRL_BTN}>
      <Download aria-hidden="true" className="size-3.5 text-muted-foreground" />
      {label}
    </button>
  ) : null;

/** 卡片标题层：仅在存在 title 或 description 时呈现，承载主操作以防工具栏拥挤 */
const AdvancedHeaderBar = ({
  title,
  titleId,
  description,
  toolbarActions,
  exportLabel,
  onExport,
}: {
  title?: ReactNode;
  titleId: string;
  description?: ReactNode;
  toolbarActions?: ReactNode;
  exportLabel: string;
  onExport?: () => void;
}) => {
  if (!title && !description) return null;
  const hasActions = Boolean(toolbarActions || onExport);
  return (
    <div
      data-slot="advanced-table-header"
      className="flex flex-wrap items-start justify-between gap-3 border-b border-solid border-border/75 px-5 py-4 dark:border-white/10"
    >
      <div className="min-w-0">
        {title && (
          <p id={titleId} className="m-0 text-sm font-semibold tracking-tight text-foreground">
            {title}
          </p>
        )}
        {description && (
          <p className="m-0 mt-1 text-xs leading-relaxed text-muted-foreground">{description}</p>
        )}
      </div>
      {hasActions && (
        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <ExportButton label={exportLabel} onExport={onExport} />
          {toolbarActions}
        </div>
      )}
    </div>
  );
};

interface AdvancedControlBarProps<TData> {
  hasHeader: boolean;
  searchable: boolean;
  labels: AdvancedDataTableLabels;
  showDensityToggle: boolean;
  toolbarActions?: ReactNode;
  facetControls?: ReactNode;
  query: string;
  onQueryChange: (next: string) => void;
  density: AdvancedDataTableDensity;
  onDensityChange: (next: AdvancedDataTableDensity) => void;
  columns: AdvancedTableColumn<TData>[];
  hiddenIds: string[];
  onToggleColumn: (id: string, visible: boolean) => void;
  onExport?: () => void;
}

const ControlBarRight = <TData extends object>(
  p: AdvancedControlBarProps<TData> & { showFallbackActions: boolean },
) => (
  <div className="flex shrink-0 flex-wrap items-center gap-2">
    {p.showDensityToggle && (
      <DensityToggle value={p.density} labels={p.labels} onChange={p.onDensityChange} />
    )}
    <ColumnVisibilityPopover
      columns={p.columns}
      hiddenIds={p.hiddenIds}
      labels={p.labels}
      onToggle={p.onToggleColumn}
    />
    {p.showFallbackActions && (
      <>
        <ExportButton label={p.labels.exportCsv} onExport={p.onExport} />
        {p.toolbarActions}
      </>
    )}
  </div>
);

const ControlBarLeft = <TData extends object>(p: AdvancedControlBarProps<TData>) => (
  <div className="flex min-w-0 flex-1 flex-wrap items-center gap-2">
    {p.searchable && (
      <AdvSearchInput query={p.query} labels={p.labels} onChange={p.onQueryChange} />
    )}
    {p.facetControls}
  </div>
);

/** 操作工具栏层：左侧搜索与分面筛选，右侧视图控制（密度、列显隐） */
const AdvancedControlBar = <TData extends object>(p: AdvancedControlBarProps<TData>) => {
  const showFallbackActions = !p.hasHeader && Boolean(p.onExport || p.toolbarActions);
  const hasLeft = Boolean(p.searchable || p.facetControls);
  const hasRight =
    p.showDensityToggle || showFallbackActions || p.columns.some((c) => c.hideable !== false);
  if (!hasLeft && !hasRight) return null;

  return (
    <div
      data-slot="advanced-table-toolbar"
      className="flex flex-wrap items-start justify-between gap-2.5 border-b border-solid border-border/75 px-5 py-3 dark:border-white/10"
    >
      {hasLeft && <ControlBarLeft {...p} />}
      {hasRight && <ControlBarRight {...p} showFallbackActions={showFallbackActions} />}
    </div>
  );
};
const FORMULA_PREFIX = /^[=+\-@\t\r]/;

const escapeCsv = (value: unknown): string => {
  const raw = String(value ?? "");
  const safe = FORMULA_PREFIX.test(raw) ? `'${raw}` : raw;
  return /[",\r\n]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
};

const buildCsv = <TData extends object>(
  columns: { header: string; accessor?: (row: TData) => unknown }[],
  rows: TData[],
): string => {
  const header = columns.map((col) => escapeCsv(col.header)).join(",");
  const lines = rows.map((row) =>
    columns.map((col) => escapeCsv(col.accessor ? col.accessor(row) : "")).join(","),
  );
  return [header, ...lines].join("\n");
};
const countOptionMatches = <TData extends object>(
  data: TData[],
  facets: AdvancedTableFacet<TData>[],
  activeFacets: AdvancedTableFilters,
  targetFacet: AdvancedTableFacet<TData>,
) => {
  const counts = new Map<string, number>();
  for (const row of data) {
    const passesOthers = facets.every((f) => {
      if (f.id === targetFacet.id) return true;
      const picked = activeFacets[f.id];
      return !picked?.length || picked.includes(f.getValue(row));
    });
    if (!passesOthers) continue;
    const val = targetFacet.getValue(row);
    counts.set(val, (counts.get(val) ?? 0) + 1);
  }
  return counts;
};

const SelectedBadges = ({
  options,
  selected,
  labels,
}: {
  options: { value: string; label: string }[];
  selected: string[];
  labels: AdvancedDataTableLabels;
}) => {
  if (selected.length === 0) return null;
  const picked = options.filter((o) => selected.includes(o.value));
  return (
    <>
      <span aria-hidden="true" className="mx-0.5 h-3.5 w-px bg-border dark:bg-white/15" />
      {picked.length > 2 ? (
        <span className="inline-flex items-center rounded bg-secondary px-1.5 py-0.5 text-[11px] leading-none font-medium text-secondary-foreground tabular-nums">
          {labels.selectedCount(picked.length)}
        </span>
      ) : (
        <span className="inline-flex items-center gap-1">
          {picked.map((opt) => (
            <span
              key={opt.value}
              className="inline-flex items-center rounded bg-secondary px-1.5 py-0.5 text-[11px] leading-none font-medium text-secondary-foreground"
            >
              {opt.label}
            </span>
          ))}
        </span>
      )}
    </>
  );
};

const FacetOptionRow = ({
  label,
  checked,
  count,
  onSelect,
}: {
  label: string;
  checked: boolean;
  count: number;
  onSelect: () => void;
}) => (
  <button
    type="button"
    aria-pressed={checked}
    onClick={onSelect}
    className={cn(
      "flex w-full cursor-pointer items-center justify-between gap-3 rounded-lg border border-solid border-transparent bg-transparent px-2 py-1.5 text-left font-sans text-xs text-foreground transition-colors duration-(--ui-duration-instant) hover:bg-accent/70",
      ADV_FOCUS_RING,
    )}
  >
    <span className="flex min-w-0 items-center gap-2">
      <span
        aria-hidden="true"
        className={cn(
          "inline-flex size-3.5 shrink-0 items-center justify-center rounded-[4px] border border-solid transition-colors duration-(--ui-duration-instant)",
          checked ? "border-signal bg-signal text-signal-foreground" : "border-input bg-card",
        )}
      >
        {checked && <Check className="size-2.5 stroke-[2.75]" />}
      </span>
      <span className="truncate font-medium">{label}</span>
    </span>
    <span className="shrink-0 font-mono text-[11px] text-muted-foreground tabular-nums">
      {count}
    </span>
  </button>
);

const FacetClearFooter = ({ label, onClear }: { label: string; onClear: () => void }) => (
  <div className="mt-1.5 border-t border-solid border-border/80 pt-1.5 dark:border-white/10">
    <button
      type="button"
      onClick={onClear}
      className={cn(
        "flex w-full cursor-pointer items-center justify-center rounded-lg border border-solid border-transparent bg-transparent py-1.5 font-sans text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/70 hover:text-foreground",
        ADV_FOCUS_RING,
      )}
    >
      {label}
    </button>
  </div>
);

const FacetPopoverItem = <TData extends object>(p: {
  facet: AdvancedTableFacet<TData>;
  selected: string[];
  counts: Map<string, number>;
  labels: AdvancedDataTableLabels;
  onToggle: (value: string) => void;
  onClearFacet: () => void;
}) => (
  <Popover.Root>
    <Popover.Trigger
      className={cn(
        ADV_FACET_BTN,
        p.selected.length > 0 && "border-solid border-foreground/20 bg-card dark:border-white/20",
      )}
    >
      <PlusCircle aria-hidden="true" className="size-3.5 text-muted-foreground" />
      <span>{p.facet.label}</span>
      <SelectedBadges options={p.facet.options} selected={p.selected} labels={p.labels} />
    </Popover.Trigger>
    <Popover.Portal>
      <Popover.Positioner sideOffset={6} align="start" className="z-(--ui-z-popover) outline-none">
        <Popover.Popup className={ADV_POPOVER_CLASSES}>
          <p className="m-0 px-2 pt-1 pb-1.5 text-[11px] font-medium text-muted-foreground">
            {p.labels.filterBy(p.facet.label)}
          </p>
          <div className="flex flex-col gap-0.5">
            {p.facet.options.map((opt) => (
              <FacetOptionRow
                key={opt.value}
                label={opt.label}
                checked={p.selected.includes(opt.value)}
                count={p.counts.get(opt.value) ?? 0}
                onSelect={() => p.onToggle(opt.value)}
              />
            ))}
          </div>
          {p.selected.length > 0 && (
            <FacetClearFooter label={p.labels.clearFacet} onClear={p.onClearFacet} />
          )}
        </Popover.Popup>
      </Popover.Positioner>
    </Popover.Portal>
  </Popover.Root>
);

const FacetFilterGroup = <TData extends object>(p: {
  data: TData[];
  facets: AdvancedTableFacet<TData>[];
  activeFacets: AdvancedTableFilters;
  labels: AdvancedDataTableLabels;
  onToggle: (facetId: string, optionValue: string) => void;
  onClearFacet: (facetId: string) => void;
  onResetAll: () => void;
}) => {
  const countsByFacet = useMemo(() => {
    const map = new Map<string, Map<string, number>>();
    for (const facet of p.facets) {
      map.set(facet.id, countOptionMatches(p.data, p.facets, p.activeFacets, facet));
    }
    return map;
  }, [p.data, p.facets, p.activeFacets]);

  if (p.facets.length === 0) return null;
  const hasActive = Object.values(p.activeFacets).some((list) => list.length > 0);
  return (
    <>
      {p.facets.map((facet) => (
        <FacetPopoverItem
          key={facet.id}
          facet={facet}
          selected={p.activeFacets[facet.id] ?? []}
          counts={countsByFacet.get(facet.id) ?? new Map()}
          labels={p.labels}
          onToggle={(val) => p.onToggle(facet.id, val)}
          onClearFacet={() => p.onClearFacet(facet.id)}
        />
      ))}
      {hasActive && (
        <button
          type="button"
          onClick={p.onResetAll}
          className={cn(
            "inline-flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-solid border-transparent bg-transparent px-2 font-sans text-xs font-medium text-muted-foreground transition-colors hover:bg-accent/60 hover:text-foreground",
            ADV_FOCUS_RING,
          )}
        >
          {p.labels.resetFilters}
          <X aria-hidden="true" className="size-3.5" />
        </button>
      )}
    </>
  );
};
const PAGE_BTN = cn(
  "inline-flex size-7 cursor-pointer items-center justify-center rounded-lg border border-solid border-border bg-card text-muted-foreground shadow-xs transition-colors duration-(--ui-duration-fast) hover:border-foreground/20 hover:bg-accent/60 hover:text-foreground disabled:pointer-events-none disabled:opacity-40 dark:border-white/12",
  ADV_FOCUS_RING,
);

const AdvFooterSummary = ({
  start,
  end,
  totalCount,
  selectedCount,
  labels,
}: {
  start: number;
  end: number;
  totalCount: number;
  selectedCount: number;
  labels: AdvancedDataTableLabels;
}) => (
  <div className="flex items-center gap-2 tabular-nums">
    <span>{totalCount > 0 ? labels.range(start, end, totalCount) : labels.noMatches}</span>
    {selectedCount > 0 && (
      <span className="rounded bg-signal/12 px-1.5 py-0.5 text-[11px] font-medium text-foreground">
        {labels.selectedCount(selectedCount)}
      </span>
    )}
  </div>
);

interface AdvFooterProps {
  pageIndex: number;
  pageCount: number;
  pageSize: number;
  totalCount: number;
  selectedCount: number;
  canPrev: boolean;
  canNext: boolean;
  onPrev: () => void;
  onNext: () => void;
  labels: AdvancedDataTableLabels;
}

const AdvPager = (props: AdvFooterProps) => (
  <div className="flex items-center gap-1.5">
    <span className="pr-1.5 font-mono text-xs tabular-nums">
      {props.labels.page(props.pageIndex + 1, Math.max(1, props.pageCount))}
    </span>
    <button
      type="button"
      aria-label={props.labels.previousPage}
      disabled={!props.canPrev}
      onClick={props.onPrev}
      className={PAGE_BTN}
    >
      <ChevronLeft aria-hidden="true" className="size-3.5" />
    </button>
    <button
      type="button"
      aria-label={props.labels.nextPage}
      disabled={!props.canNext}
      onClick={props.onNext}
      className={PAGE_BTN}
    >
      <ChevronRight aria-hidden="true" className="size-3.5" />
    </button>
  </div>
);

const AdvFooter = (props: AdvFooterProps) => {
  const start = props.totalCount === 0 ? 0 : props.pageIndex * props.pageSize + 1;
  const end = Math.min(props.totalCount, (props.pageIndex + 1) * props.pageSize);

  return (
    <div
      data-slot="advanced-table-footer"
      className="flex flex-wrap items-center justify-between gap-3 border-t border-solid border-border/75 bg-muted/25 px-5 py-3 text-xs text-muted-foreground dark:border-white/10 dark:bg-white/[0.015]"
    >
      <AdvFooterSummary
        start={start}
        end={end}
        totalCount={props.totalCount}
        selectedCount={props.selectedCount}
        labels={props.labels}
      />
      <AdvPager {...props} />
    </div>
  );
};
const AdvEmptyRow = ({
  colSpan,
  emptyMessage,
  clearLabel,
  hasActiveFilters,
  onClearAllFilters,
}: {
  colSpan: number;
  emptyMessage: string;
  clearLabel: string;
  hasActiveFilters: boolean;
  onClearAllFilters: () => void;
}) => (
  <tr>
    <td colSpan={Math.max(1, colSpan)} className="px-5 py-12 text-center">
      <div className="mx-auto flex max-w-xs flex-col items-center gap-2">
        <span className="inline-flex size-9 items-center justify-center rounded-full border border-solid border-border bg-muted/60 text-muted-foreground">
          <Inbox aria-hidden="true" className="size-4" />
        </span>
        <p className="m-0 text-sm font-medium text-foreground">{emptyMessage}</p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={onClearAllFilters}
            className={cn(
              "mt-1 inline-flex h-7 cursor-pointer items-center rounded-lg border border-solid border-border bg-card px-2.5 font-sans text-xs font-medium text-foreground shadow-xs hover:bg-accent/60",
              ADV_FOCUS_RING,
            )}
          >
            {clearLabel}
          </button>
        )}
      </div>
    </td>
  </tr>
);
const DENSITIES = [
  { id: "compact", label: "densityCompact" },
  { id: "normal", label: "densityNormal" },
  { id: "comfortable", label: "densityComfortable" },
] as const satisfies readonly {
  id: AdvancedDataTableDensity;
  label: keyof AdvancedDataTableLabels;
}[];

const DensityToggle = ({
  value,
  labels,
  onChange,
}: {
  value: AdvancedDataTableDensity;
  labels: AdvancedDataTableLabels;
  onChange: (next: AdvancedDataTableDensity) => void;
}) => (
  <fieldset
    data-slot="advanced-table-density"
    className="m-0 inline-flex h-8 min-w-0 shrink-0 items-center gap-0.5 rounded-lg border border-solid border-border bg-muted/70 p-0.5 dark:border-white/10 dark:bg-white/[0.05]"
  >
    <legend className="sr-only">{labels.densityGroup}</legend>
    {DENSITIES.map((item) => (
      <button
        key={item.id}
        type="button"
        aria-pressed={value === item.id}
        onClick={() => onChange(item.id)}
        className={cn(
          "inline-flex h-full cursor-pointer items-center rounded-md border border-solid border-transparent px-2 font-sans text-xs font-medium whitespace-nowrap transition-[background-color,color,box-shadow] duration-(--ui-duration-fast)",
          ADV_FOCUS_RING,
          value === item.id
            ? "bg-card text-foreground shadow-xs dark:border-white/10 dark:bg-card"
            : "bg-transparent text-muted-foreground hover:text-foreground",
        )}
      >
        {labels[item.label]}
      </button>
    ))}
  </fieldset>
);

const ColumnToggleList = <TData extends object>({
  columns,
  toggleable,
  hiddenIds,
  onToggle,
}: {
  columns: AdvancedTableColumn<TData>[];
  toggleable: AdvancedTableColumn<TData>[];
  hiddenIds: string[];
  onToggle: (id: string, visible: boolean) => void;
}) => {
  const visibleTotal = columns.filter((col) => !hiddenIds.includes(col.id)).length;
  return (
    <div className="flex flex-col gap-2">
      {toggleable.map((col) => {
        const isVisible = !hiddenIds.includes(col.id);
        return (
          <DrawCheckbox
            key={col.id}
            tone="signal"
            label={col.header}
            checked={isVisible}
            disabled={isVisible && visibleTotal <= 1}
            onCheckedChange={(checked) => onToggle(col.id, checked)}
          />
        );
      })}
    </div>
  );
};

const ColumnVisibilityPopover = <TData extends object>({
  columns,
  hiddenIds,
  labels,
  onToggle,
}: {
  columns: AdvancedTableColumn<TData>[];
  hiddenIds: string[];
  labels: AdvancedDataTableLabels;
  onToggle: (id: string, visible: boolean) => void;
}) => {
  const toggleable = columns.filter((col) => col.hideable !== false);
  if (toggleable.length === 0) return null;
  const hiddenCount = toggleable.filter((col) => hiddenIds.includes(col.id)).length;

  return (
    <Popover.Root>
      <Popover.Trigger className={ADV_CTRL_BTN}>
        <Columns3 aria-hidden="true" className="size-3.5 text-muted-foreground" />
        <span>{labels.columns}</span>
        {hiddenCount > 0 && (
          <span className="inline-flex h-4 min-w-4 items-center justify-center rounded bg-secondary px-1 font-mono text-[10px] font-semibold text-secondary-foreground tabular-nums">
            -{hiddenCount}
          </span>
        )}
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Positioner sideOffset={6} align="end" className="z-(--ui-z-popover) outline-none">
          <Popover.Popup className={cn(ADV_POPOVER_CLASSES, "p-2.5")}>
            <p className="m-0 mb-2 px-0.5 text-[11px] font-medium text-muted-foreground">
              {labels.visibleColumns}
            </p>
            <ColumnToggleList
              columns={columns}
              toggleable={toggleable}
              hiddenIds={hiddenIds}
              onToggle={onToggle}
            />
          </Popover.Popup>
        </Popover.Positioner>
      </Popover.Portal>
    </Popover.Root>
  );
};

const BatchActionBar = <TData extends object>(p: {
  selectedRows: TData[];
  actions: AdvancedTableBatchAction<TData>[];
  labels: AdvancedDataTableLabels;
  onClear: () => void;
}) => {
  if (p.selectedRows.length === 0 || p.actions.length === 0) return null;
  return (
    <div
      data-slot="advanced-table-batch-bar"
      className="flex flex-wrap items-center justify-between gap-2 border-b border-solid border-signal/20 bg-signal/[0.06] px-5 py-2.5 dark:border-signal/30 dark:bg-signal/12"
    >
      <div className="flex items-center gap-2 text-xs text-foreground">
        <span className="inline-flex size-5 items-center justify-center rounded-full bg-signal font-mono text-[11px] font-semibold text-signal-foreground tabular-nums">
          {p.selectedRows.length}
        </span>
        <span className="font-medium">{p.labels.selectedCount(p.selectedRows.length)}</span>
        <button
          type="button"
          onClick={p.onClear}
          className={cn(
            "cursor-pointer rounded border border-solid border-transparent bg-transparent px-1 text-xs text-muted-foreground underline decoration-border underline-offset-4 hover:text-foreground",
            ADV_FOCUS_RING,
          )}
        >
          {p.labels.clearSelection}
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-1.5">
        {p.actions.map((action) => (
          <button
            key={action.id}
            type="button"
            onClick={() => action.onAction(p.selectedRows)}
            className={cn(
              "inline-flex h-7 cursor-pointer items-center rounded-lg border border-solid px-2.5 font-sans text-xs font-medium transition-colors duration-(--ui-duration-fast)",
              ADV_FOCUS_RING,
              action.tone === "destructive"
                ? "border-destructive/40 bg-destructive/10 text-destructive hover:bg-destructive/18 dark:border-destructive/60"
                : "border-border bg-card text-foreground shadow-xs hover:border-foreground/20 hover:bg-accent/60 dark:border-white/12",
            )}
          >
            {action.label}
          </button>
        ))}
      </div>
    </div>
  );
};
const FACET_COL_PREFIX = "__facet_";

const toggleFacetOption = (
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

const resolveUpdater = <T,>(updater: Updater<T>, prev: T): T =>
  typeof updater === "function" ? (updater as (value: T) => T)(prev) : updater;

const useAdvancedTable = <TData extends object>(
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
      className="w-full overflow-x-auto outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset"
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
