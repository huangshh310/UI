"use client";

/** CommentsPanel 的单条评论：作者行、/edit 指令、运行编辑与解决切换。 */
import { Check, CircleAlert, CircleCheck, LoaderCircle, Play } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { Avatar } from "../avatar/index.js";
import type { CommentsPanelAuthor, CommentsPanelComment } from "./comments-panel.types.js";
import { formatCommentTime, isEditComment, splitCommentCommand } from "./comments-panel.utils.js";
import { COMMENTS_PANEL_FOCUS } from "./comments-panel.variants.js";

type CommentTime = { label: string; dateTime?: string };

const RunEditButton = ({
  running,
  failed,
  onClick,
}: {
  running: boolean;
  failed: boolean;
  onClick: () => void;
}) => (
  <button
    type="button"
    disabled={running}
    onClick={onClick}
    className={cn(
      "inline-flex h-7 cursor-pointer items-center gap-1.5 rounded-md border border-solid px-2 text-[13px] font-medium transition-colors duration-(--ui-duration-fast) disabled:cursor-wait",
      failed
        ? "border-destructive/30 text-destructive hover:bg-destructive/10"
        : "border-border bg-card text-foreground hover:bg-secondary",
      COMMENTS_PANEL_FOCUS,
    )}
  >
    {running ? (
      <LoaderCircle
        aria-hidden="true"
        className="size-3.5 motion-safe:animate-spin motion-reduce:animate-none"
      />
    ) : failed ? (
      <CircleAlert aria-hidden="true" className="size-3.5" />
    ) : (
      <Play aria-hidden="true" className="size-3 fill-current" />
    )}
    {running ? "运行中…" : failed ? "重试" : "运行编辑"}
  </button>
);

const ResolveButton = ({ resolved, onResolve }: { resolved: boolean; onResolve: () => void }) => (
  <button
    type="button"
    aria-pressed={resolved}
    aria-label={resolved ? "重新打开评论" : "解决评论"}
    title={resolved ? "重新打开" : "解决"}
    onClick={onResolve}
    className={cn(
      "grid size-6 shrink-0 cursor-pointer place-items-center rounded-md transition-[opacity,background-color,color] duration-(--ui-duration-fast) hover:bg-secondary",
      resolved
        ? "text-success"
        : "text-muted-foreground opacity-0 group-hover/comment:opacity-100 focus-visible:opacity-100 pointer-coarse:opacity-100",
      COMMENTS_PANEL_FOCUS,
    )}
  >
    <CircleCheck aria-hidden="true" className="size-4" />
  </button>
);

const CommentMeta = ({
  author,
  time,
  resolved,
  onResolve,
}: {
  author: CommentsPanelAuthor;
  time: CommentTime | null;
  resolved: boolean;
  onResolve: () => void;
}) => (
  <div className="flex min-h-5 items-center gap-2">
    <Avatar
      name={author.name}
      src={author.avatarUrl}
      alt=""
      size="sm"
      className="size-5 border-0 text-[10px]"
    />
    <span className="min-w-0 truncate text-[13px] font-medium text-foreground" title={author.name}>
      {author.name}
    </span>
    <span className="ml-auto flex shrink-0 items-center gap-2">
      {time && (
        <time
          dateTime={time.dateTime}
          suppressHydrationWarning
          className="text-[12px] tabular-nums text-muted-foreground"
        >
          {time.label}
        </time>
      )}
      <ResolveButton resolved={resolved} onResolve={onResolve} />
    </span>
  </div>
);

const CommentAction = ({
  applied,
  running,
  failed,
  canRun,
  onRun,
  onUndo,
}: {
  applied: boolean;
  running: boolean;
  failed: boolean;
  canRun: boolean;
  onRun?: () => void;
  onUndo?: () => void;
}) => {
  if (canRun) {
    return (
      <div className="mt-2 pl-7">
        <RunEditButton running={running} failed={failed} onClick={() => onRun?.()} />
      </div>
    );
  }
  if (!applied) return null;
  return (
    <div className="mt-2 flex h-7 items-center gap-1 pl-7">
      <span className="inline-flex h-6 items-center gap-1 rounded-md border border-solid border-success/20 bg-success/10 px-2 text-[12px] font-medium text-success">
        <Check aria-hidden="true" className="size-3.5" />
        编辑已应用
      </span>
      {onUndo && (
        <button
          type="button"
          onClick={onUndo}
          className={cn(
            "h-7 cursor-pointer rounded-md px-2 text-[13px] text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground",
            COMMENTS_PANEL_FOCUS,
          )}
        >
          撤销
        </button>
      )}
    </div>
  );
};

const CommentContent = ({ text, resolved }: { text: string; resolved: boolean }) => {
  const { command, body } = splitCommentCommand(text);
  return (
    <p
      className={cn(
        "mt-1.5 pl-7 text-[13px] leading-5 [overflow-wrap:anywhere]",
        resolved
          ? "text-muted-foreground line-through decoration-muted-foreground/40"
          : "text-foreground/90",
      )}
    >
      {command && <span className="font-medium text-muted-foreground">{command}</span>}
      {command ? " " : null}
      {body}
    </p>
  );
};

export const CommentsPanelItem = ({
  comment,
  now,
  resolved,
  applied,
  running,
  failed,
  isNew,
  onResolve,
  onRun,
  onUndo,
}: {
  comment: CommentsPanelComment;
  now: number;
  resolved: boolean;
  applied: boolean;
  running: boolean;
  failed: boolean;
  isNew: boolean;
  onResolve: () => void;
  onRun?: () => void;
  onUndo?: () => void;
}) => {
  const time = formatCommentTime(comment, now);
  const canRun = Boolean(onRun) && isEditComment(comment.text) && !resolved && !applied;

  return (
    <li
      data-slot="comments-panel-comment"
      data-comment-id={comment.id}
      data-resolved={resolved || undefined}
      data-new={isNew || undefined}
      className="group/comment px-4 pt-3 pb-3.5"
    >
      <CommentMeta author={comment.author} time={time} resolved={resolved} onResolve={onResolve} />
      <CommentContent text={comment.text} resolved={resolved} />
      <CommentAction
        applied={applied}
        running={running}
        failed={failed}
        canRun={canRun}
        onRun={onRun}
        onUndo={onUndo}
      />
    </li>
  );
};
