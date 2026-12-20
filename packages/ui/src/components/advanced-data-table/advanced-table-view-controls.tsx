"use client";

/**
 * AdvancedDataTable 视图控制部件：行密度切换、列显隐毛玻璃弹层与批量操作栏。
 */
import { Popover } from "@base-ui/react/popover";
import { cn } from "@matt-ui/utils";
import { Columns3 } from "lucide-react";
import { DrawCheckbox } from "../draw-checkbox/index.js";
import type {
  AdvancedDataTableDensity,
  AdvancedDataTableLabels,
  AdvancedTableBatchAction,
  AdvancedTableColumn,
} from "./advanced-data-table.types.js";
import {
  ADV_CTRL_BTN,
  ADV_FOCUS_RING,
  ADV_POPOVER_CLASSES,
} from "./advanced-data-table.variants.js";

const DENSITIES = [
  { id: "compact", label: "densityCompact" },
  { id: "normal", label: "densityNormal" },
  { id: "comfortable", label: "densityComfortable" },
] as const satisfies readonly {
  id: AdvancedDataTableDensity;
  label: keyof AdvancedDataTableLabels;
}[];

export const DensityToggle = ({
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

export const ColumnVisibilityPopover = <TData extends object>({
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

export const BatchActionBar = <TData extends object>(p: {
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
