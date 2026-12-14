"use client";

/**
 * CommentsPanel：400px 评论浮窗，包含筛选页签、排序菜单、可运行 /edit 指令、
 * 逐条解决切换与固定底部输入区。
 */
import { MessagesSquare } from "lucide-react";
import { useId, useRef } from "react";
import type { RefObject } from "react";
import { cn } from "@matt-ui/utils";
import type {
  CommentsPanelAuthor,
  CommentsPanelFilter,
  CommentsPanelProps,
} from "./comments-panel.types.js";
import { CommentsPanelComposer } from "./comments-panel.composer.js";
import { CommentsPanelHeader } from "./comments-panel.header.js";
import { CommentsPanelItem } from "./comments-panel.item.js";
import { CommentsPanelToolbar } from "./comments-panel.toolbar.js";
import { commentsPanelVariants } from "./comments-panel.variants.js";
import type { CommentsPanelState } from "./use-comments-panel.js";
import { useCommentsPanel } from "./use-comments-panel.js";
import { useCommentsPanelScroll } from "./use-comments-panel-scroll.js";

const DEFAULT_CURRENT_USER: CommentsPanelAuthor = { name: "你" };

const readProps = ({
  comments,
  currentUser = DEFAULT_CURRENT_USER,
  title = "评论",
  placeholder = "添加评论，或输入 /edit…",
  defaultFilter = "all",
  defaultSort = "newest",
  onAdd,
  onRunEdit,
  onUndoEdit,
  onResolveChange,
  onClose,
  className,
  ...sectionProps
}: CommentsPanelProps) => ({
  comments,
  currentUser,
  title,
  placeholder,
  defaultFilter,
  defaultSort,
  onAdd,
  onRunEdit,
  onUndoEdit,
  onResolveChange,
  onClose,
  className,
  sectionProps,
});

const CommentsPanelEmpty = ({ filter }: { filter: CommentsPanelFilter }) => (
  <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
    <span className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground">
      <MessagesSquare aria-hidden="true" className="size-4" />
    </span>
    <p className="m-0 text-[13px] text-muted-foreground">
      {filter === "all" ? "还没有评论" : "没有符合条件的评论"}
    </p>
  </div>
);

const CommentsPanelList = ({
  state,
  listRef,
  panelId,
}: {
  state: CommentsPanelState;
  listRef: RefObject<HTMLDivElement | null>;
  panelId: string;
}) => (
  <div
    id={panelId}
    ref={listRef}
    role="tabpanel"
    aria-labelledby={`${panelId}-tab-${state.filter}`}
    tabIndex={0}
    className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    {state.visible.length === 0 ? (
      <CommentsPanelEmpty filter={state.filter} />
    ) : (
      <ul aria-live="polite" className="m-0 list-none divide-y divide-border p-0">
        {state.visible.map((comment) => {
          const resolved = state.resolved.has(comment.id);
          return (
            <CommentsPanelItem
              key={comment.id}
              comment={comment}
              now={state.now}
              resolved={resolved}
              applied={state.applied.has(comment.id)}
              running={state.runningId === comment.id}
              failed={state.failed.has(comment.id)}
              isNew={state.lastAddedId === comment.id}
              onResolve={() => state.toggleResolve(comment, !resolved)}
              onRun={state.canRunEdits ? () => state.runEdit(comment) : undefined}
              onUndo={() => state.undoEdit(comment)}
            />
          );
        })}
      </ul>
    )}
  </div>
);

const CommentsPanelFrame = ({
  state,
  currentUser,
  title,
  placeholder,
  titleId,
  panelId,
  listRef,
  onClose,
}: {
  state: CommentsPanelState;
  currentUser: CommentsPanelAuthor;
  title: string;
  placeholder: string;
  titleId: string;
  panelId: string;
  listRef: RefObject<HTMLDivElement | null>;
  onClose?: () => void;
}) => (
  <>
    <CommentsPanelHeader titleId={titleId} title={title} onClose={onClose} />
    <CommentsPanelToolbar
      filter={state.filter}
      onFilterChange={state.setFilter}
      sort={state.sort}
      onSortChange={state.setSort}
      editCount={state.editCount}
      panelId={panelId}
      tabIdPrefix={panelId}
    />
    <CommentsPanelList state={state} listRef={listRef} panelId={panelId} />
    <CommentsPanelComposer
      currentUser={currentUser}
      placeholder={placeholder}
      onSubmit={state.addComment}
    />
    <output className="sr-only">{state.announcement}</output>
  </>
);

export const CommentsPanel = (props: CommentsPanelProps) => {
  const config = readProps(props);
  const state = useCommentsPanel(config);
  const titleId = useId();
  const panelId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  useCommentsPanelScroll(listRef, state.lastAddedId);

  return (
    <article
      {...config.sectionProps}
      data-slot="comments-panel"
      aria-labelledby={titleId}
      className={cn(commentsPanelVariants(), config.className)}
    >
      <CommentsPanelFrame
        state={state}
        currentUser={config.currentUser}
        title={config.title}
        placeholder={config.placeholder}
        titleId={titleId}
        panelId={panelId}
        listRef={listRef}
        onClose={config.onClose}
      />
    </article>
  );
};
