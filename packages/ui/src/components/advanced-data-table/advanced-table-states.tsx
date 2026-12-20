"use client";

/**
 * AdvancedDataTable 搜索或筛选后无匹配行时的空结果行。
 */
import { cn } from "@matt-ui/utils";
import { Inbox } from "lucide-react";
import { ADV_FOCUS_RING } from "./advanced-data-table.variants.js";

export const AdvEmptyRow = ({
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
