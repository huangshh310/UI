"use client";

/**
 * AdvancedDataTable 顶部控制部件：卡片标题头与单行筛选 / 视图工具栏。
 */
import { cn } from "@matt-ui/utils";
import { Download, Search, X } from "lucide-react";
import type { ReactNode } from "react";
import type {
  AdvancedDataTableDensity,
  AdvancedDataTableLabels,
  AdvancedTableColumn,
} from "./advanced-data-table.types.js";
import { ADV_CTRL_BTN, ADV_FOCUS_RING } from "./advanced-data-table.variants.js";
import { ColumnVisibilityPopover, DensityToggle } from "./advanced-table-view-controls.js";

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
export const AdvancedHeaderBar = ({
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
export const AdvancedControlBar = <TData extends object>(p: AdvancedControlBarProps<TData>) => {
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
