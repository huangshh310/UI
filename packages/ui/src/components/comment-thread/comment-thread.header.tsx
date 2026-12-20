"use client";

/**
 * 评论浮窗标题、消息数、已解决切换与关闭。
 */
import { cn } from "@matt-ui/utils";
import { Check, X } from "lucide-react";
import type { ReactNode } from "react";
import type { CommentThreadLabels } from "./comment-thread.types.js";
import { COMMENT_THREAD_FOCUS } from "./comment-thread.variants.js";

const ResolveButton = ({
  resolved,
  labels,
  onToggle,
}: {
  resolved: boolean;
  labels: CommentThreadLabels;
  onToggle: () => void;
}) => (
  <button
    type="button"
    aria-pressed={resolved}
    onClick={onToggle}
    className={cn(
      "inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border border-solid px-2 text-[11px] font-medium transition-colors duration-(--ui-duration-fast) max-sm:h-8 max-sm:px-2.5",
      resolved
        ? "border-success/40 bg-success/10 text-success"
        : "border-border bg-transparent text-muted-foreground hover:bg-accent hover:text-foreground",
      COMMENT_THREAD_FOCUS,
    )}
  >
    <Check aria-hidden="true" className="size-3" />
    {resolved ? labels.resolved : labels.resolve}
  </button>
);

const CloseButton = ({ label, onClose }: { label: string; onClose: () => void }) => (
  <button
    type="button"
    aria-label={label}
    onClick={onClose}
    className={cn(
      "grid size-7 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground active:bg-accent pointer-coarse:-m-2 pointer-coarse:size-11",
      COMMENT_THREAD_FOCUS,
    )}
  >
    <X aria-hidden="true" className="size-3.5" />
  </button>
);

export const CommentThreadHeader = ({
  titleId,
  title,
  count,
  resolved,
  labels,
  onToggleResolved,
  onClose,
}: {
  titleId: string;
  title: ReactNode;
  /** 非成功态不展示消息数 */
  count: number | null;
  resolved: boolean;
  labels: CommentThreadLabels;
  /** 未提供时不渲染解决按钮 */
  onToggleResolved?: () => void;
  onClose?: () => void;
}) => (
  <header
    data-slot="comment-thread-header"
    className="flex
 min-h-[49px] shrink-0 items-center gap-2 border-b border-solid border-border py-2.5 pr-2.5 pl-4"
  >
    <h2
      id={titleId}
      className="m-0 min-w-0 truncate text-[13px] leading-5 font-medium text-foreground"
    >
      {title}
    </h2>
    {count !== null && (
      <span className="shrink-0 text-[12px] tabular-nums text-muted-foreground">
        {labels.messageCount(count)}
      </span>
    )}
    <div className="ml-auto flex shrink-0 items-center gap-0.5">
      {onToggleResolved && (
        <ResolveButton resolved={resolved} labels={labels} onToggle={onToggleResolved} />
      )}
      {onClose && <CloseButton label={labels.close} onClose={onClose} />}
    </div>
  </header>
);
