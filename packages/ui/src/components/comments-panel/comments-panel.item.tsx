"use client";

/** CommentsPanel 的单条评论：作者行、/edit 指令、运行编辑与解决切换。 */
import { Check, CircleAlert, CircleCheck, LoaderCircle, Play } from "lucide-react";
import { cn } from "@matt-ui/utils";
import { Avatar } from "../avatar/index.js";
import { formatCommentTime, type CommentsPanelView } from "./comments-panel.model.js";
import type {
  CommentsPanelAuthor,
  CommentsPanelComment,
  CommentsPanelLabels,
} from "./comments-panel.types.js";
import { isEditComment, splitCommentCommand } from "./comments-panel.utils.js";
import { COMMENTS_PANEL_FOCUS } from "./comments-panel.variants.js";

type CommentTime = { label: string; dateTime?: string };

const RunEditButton = ({
  running,
  failed,
  labels,
  onClick,
}: {
  running: boolean;
  failed: boolean;
  labels: CommentsPanelLabels;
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
    {running ? labels.running : failed ? labels.retryEdit : labels.runEdit}
  </button>
);

const ResolveButton = ({
  resolved,
  labels,
  onResolve,
}: {
  resolved: boolean;
  labels: CommentsPanelLabels;
  onResolve: () => void;
}) => (
  <button
    type="button"
    aria-pressed={resolved}
    aria-label={resolved ? labels.reopen : labels.resolve}
    title={resolved ? labels.reopenHint : labels.resolveHint}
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
  labels,
  onResolve,
}: {
  author: CommentsPanelAuthor;
  time: CommentTime | null;
  resolved: boolean;
  labels: CommentsPanelLabels;
  onResolve?: () => void;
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
      {onResolve && <ResolveButton resolved={resolved} labels={labels} onResolve={onResolve} />}
    </span>
  </div>
);

const CommentAction = ({
  applied,
  running,
  failed,
  labels,
  onRun,
  onUndo,
}: {
  applied: boolean;
  running: boolean;
  failed: boolean;
  labels: CommentsPanelLabels;
  onRun?: () => void;
  onUndo?: () => void;
}) => {
  if (onRun) {
    return (
      <div className="mt-2 pl-7">
        <RunEditButton running={running} failed={failed} labels={labels} onClick={onRun} />
      </div>
    );
  }
  if (!applied) return null;
  return (
    <div className="mt-2 flex h-7 items-center gap-1 pl-7">
      <span className="inline-flex h-6 items-center gap-1 rounded-md border border-solid border-success/20 bg-success/10 px-2 text-[12px] font-medium text-success">
        <Check aria-hidden="true" className="size-3.5" />
        {labels.editApplied}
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
          {labels.undo}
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
  view,
  running,
  failed,
  onResolve,
  onRun,
  onUndo,
}: {
  comment: CommentsPanelComment;
  now: number;
  view: CommentsPanelView;
  running: boolean;
  failed: boolean;
  onResolve?: (comment: CommentsPanelComment) => void;
  onRun?: (comment: CommentsPanelComment) => void;
  onUndo?: (comment: CommentsPanelComment) => void;
}) => {
  const time = formatCommentTime(comment, now, view);
  const resolved = Boolean(comment.resolved);
  const applied = Boolean(comment.applied);
  const canRun = isEditComment(comment.text) && !resolved && !applied;

  return (
    <li
      data-slot="comments-panel-comment"
      data-comment-id={comment.id}
      data-resolved={resolved || undefined}
      className="group/comment px-4 pt-3 pb-3.5"
    >
      <CommentMeta
        author={comment.author}
        time={time}
        resolved={resolved}
        labels={view.labels}
        onResolve={onResolve && (() => onResolve(comment))}
      />
      <CommentContent text={comment.text} resolved={resolved} />
      <CommentAction
        applied={applied}
        running={running}
        failed={failed}
        labels={view.labels}
        onRun={canRun && onRun ? () => onRun(comment) : undefined}
        onUndo={onUndo && (() => onUndo(comment))}
      />
    </li>
  );
};
