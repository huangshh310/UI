"use client";

/** CommentsPanel 标题栏：标题与可选关闭按钮。 */
import { X } from "lucide-react";
import { cn } from "@matt-ui/utils";
import type { ReactNode } from "react";
import { COMMENTS_PANEL_FOCUS } from "./comments-panel.variants.js";

export const CommentsPanelHeader = ({
  titleId,
  title,
  closeLabel,
  onClose,
}: {
  titleId: string;
  title: ReactNode;
  closeLabel: string;
  onClose?: () => void;
}) => (
  <header
    data-slot="comments-panel-header"
    className="flex h-10 shrink-0 items-center gap-2 pr-3 pl-4"
  >
    <h2
      id={titleId}
      title={typeof title === "string" ? title : undefined}
      className="m-0 min-w-0 truncate text-[15px] leading-6 font-medium text-foreground"
    >
      {title}
    </h2>
    {onClose && (
      <button
        type="button"
        aria-label={closeLabel}

        onClick={onClose}
        className={cn(
          "ml-auto grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground",
          COMMENTS_PANEL_FOCUS,
        )}
      >
        <X aria-hidden="true" className="size-4" />
      </button>
    )}
  </header>
);
