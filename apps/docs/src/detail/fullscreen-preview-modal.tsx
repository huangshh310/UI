"use client";

import { X } from "lucide-react";
import { useEffect, type ReactNode } from "react";

export type StageTheme = "inherit" | "light" | "dark";

export const FullscreenPreviewModal = ({
  open,
  stageTheme,
  onClose,
  children,
}: {
  open: boolean;
  stageTheme: StageTheme;
  onClose: () => void;
  children: ReactNode;
}) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <dialog
      open
      aria-label="全屏预览"
      className="fixed inset-0 z-(--ui-z-modal) m-0 flex size-full max-h-none max-w-none flex-col border-0 bg-background/95 p-3 backdrop-blur-sm sm:p-5"
    >
      <div className="mb-2 flex items-center justify-end">
        <button
          type="button"
          onClick={onClose}
          aria-label="退出全屏预览"
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-full border-0 bg-card px-3 text-xs font-medium text-foreground shadow-xs outline-none hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="size-3.5" aria-hidden="true" />
          <span>退出全屏</span>
        </button>
      </div>
      <div
        data-theme={stageTheme === "inherit" ? undefined : stageTheme}
        className="min-h-0 flex-1 overflow-auto rounded-2xl bg-background shadow-md"
      >
        {children}
      </div>
    </dialog>
  );
};
