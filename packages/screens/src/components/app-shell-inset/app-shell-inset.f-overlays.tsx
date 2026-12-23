"use client";

/**
 * AppShell 移动端抽屉与默认页面插槽。
 */
import { FileText, X } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@matt-ui/utils";
import type { AppShellLabels } from "./app-shell-inset.types.js";

interface AppShellMobileDrawerProps {
  open: boolean;
  side: "left" | "right";
  label: string;
  closeLabel: string;
  onClose: () => void;
  children: ReactNode;
}

export const AppShellMobileDrawer = ({
  open,
  side,
  label,
  closeLabel,
  onClose,
  children,
}: AppShellMobileDrawerProps) => {
  if (!open) return null;
  return (
    <div
      data-slot="app-shell-drawer-backdrop"
      className="absolute inset-0 z-(--ui-z-overlay) flex @[780px]:hidden"
    >
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="absolute inset-0 cursor-default appearance-none border-0 bg-foreground/25 p-0"
      />
      {side === "right" && <div className="flex-1" />}
      <dialog
        open
        aria-label={label}
        className={cn(
          "relative z-(--ui-z-modal) m-0 flex h-full w-72 max-w-[85%] flex-col bg-card p-0 text-foreground shadow-xl",
          side === "left" ? "border-r border-border" : "border-l border-border",
        )}
      >
        <button
          type="button"
          aria-label={closeLabel}
          onClick={onClose}
          className="sr-only focus:not-sr-only focus:absolute focus:top-2 focus:right-2 focus:z-(--ui-z-popover) focus:rounded focus:bg-card focus:px-2 focus:py-1 focus:text-xs"
        >
          <X className="size-3.5" aria-hidden="true" />
        </button>
        {children}
      </dialog>
    </div>
  );
};

export const AppShellEmptySlot = ({ labels }: { labels: AppShellLabels }) => (
  <div
    data-slot="app-shell-placeholder"
    className="flex min-h-full flex-col items-center justify-center px-6 py-16 text-center"
  >
    <span className="inline-flex size-8 items-center justify-center rounded-lg bg-secondary/80 text-muted-foreground">
      <FileText className="size-4" aria-hidden="true" />
    </span>
    <p className="m-0 mt-3 text-[13px] font-semibold text-foreground">{labels.emptySlotTitle}</p>
    <p className="m-0 mt-1 max-w-xs text-xs leading-relaxed text-muted-foreground">
      {labels.emptySlotDescription}
    </p>
  </div>
);
