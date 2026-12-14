// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CommentsPanel：400px 评论浮窗，包含筛选页签、排序菜单、可运行 /edit 指令、
 * 逐条解决切换与固定底部输入区。
 */

import { Avatar } from "@/components/ui/avatar";
import { Menu, type MenuItemNode } from "@/components/ui/menu";
import { cn } from "@/lib/utils";
import { cva } from "class-variance-authority";
import {
  ArrowUp,
  ArrowUpDown,
  Check,
  CircleAlert,
  CircleCheck,
  LoaderCircle,
  MessagesSquare,
  Play,
  X,
} from "lucide-react";
import {
  type ComponentProps,
  type Dispatch,
  type FormEvent,
  type KeyboardEvent,
  type RefObject,
  useEffect,
  useId,
  useReducer,
  useRef,
  useState,
} from "react";

export const commentsPanelVariants = cva(
  "flex h-[min(396px,85dvh)] min-h-64 w-full min-w-0 max-w-[400px] flex-col overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border",
);

export const COMMENTS_PANEL_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export const COMMENTS_PANEL_ICON_BUTTON =
  "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md text-muted-foreground transition-colors duration-(--ui-duration-fast) hover:bg-secondary hover:text-foreground";

export const commentsPanelTabVariants = cva(
  "inline-flex h-7 shrink-0 cursor-pointer items-center gap-1 rounded-md px-2.5 text-[13px] font-medium transition-colors duration-(--ui-duration-fast)",
  {
    variants: {
      active: {
        true: "bg-secondary text-foreground",
        false: "text-muted-foreground hover:bg-secondary/60 hover:text-foreground",
      },
    },
    defaultVariants: { active: false },
  },
);
/** 评论作者 */
export interface CommentsPanelAuthor {
  /** 显示名称 */
  name: string;
  /** 头像图片地址；缺省时使用姓名首字母 */
  avatarUrl?: string;
}

/** 评论筛选页签 */
export type CommentsPanelFilter = "all" | "questions" | "edits";

/** 评论排序方式 */
export type CommentsPanelSort = "newest" | "oldest";

/** 一条评论；text 以 /edit 开头时渲染为可运行编辑 */
export interface CommentsPanelComment {
  /** 稳定标识 */
  id: string;
  /** 作者 */
  author: CommentsPanelAuthor;
  /** 创建时间；与 time 同时提供时 time 作为显示文案 */
  createdAt?: Date | number;
  /** 显式时间文案，例如「3 分钟前」 */
  time?: string;
  /** 评论文本；以 /edit 开头时识别为编辑指令 */
  text: string;
  /** 初始是否已解决 */
  resolved?: boolean;
}

export interface CommentsPanelProps extends Omit<ComponentProps<"article">, "title"> {
  /** 初始评论列表；组件内部维护新增、解决与已运行状态 */
  comments?: CommentsPanelComment[];
  /** 当前回复者，默认「你」 */
  currentUser?: CommentsPanelAuthor;
  /** 标题，默认「评论」 */
  title?: string;
  /** 输入框占位文案，默认「添加评论，或输入 /edit…」 */
  placeholder?: string;
  /** 初始筛选页签，默认 all */
  defaultFilter?: CommentsPanelFilter;
  /** 初始排序，默认 newest */
  defaultSort?: CommentsPanelSort;
  /** 新增评论后回调，携带新评论 */
  onAdd?: (comment: CommentsPanelComment) => void;
  /** 运行 /edit 评论；Promise 完成前按钮显示运行中 */
  onRunEdit?: (comment: CommentsPanelComment) => Promise<void> | void;
  /** 撤销已应用的 /edit；不提供时仅恢复组件内部状态 */
  onUndoEdit?: (comment: CommentsPanelComment) => Promise<void> | void;
  /** 解决状态切换时回调 */
  onResolveChange?: (comment: CommentsPanelComment, resolved: boolean) => void;
  /** 提供后显示关闭按钮 */
  onClose?: () => void;
}
const beginRunEdit = (
  comment: CommentsPanelComment,
  {
    dispatch,
    runningRef,
    onRunEdit,
  }: {
    dispatch: Dispatch<CommentsPanelAction>;
    runningRef: { current: boolean };
    onRunEdit?: CommentsPanelProps["onRunEdit"];
  },
) => {
  if (!onRunEdit || runningRef.current) return;
  runningRef.current = true;
  dispatch({ type: "run-start", id: comment.id });
  void Promise.resolve()
    .then(() => onRunEdit(comment))
    .then(() => dispatch({ type: "run-success", id: comment.id }))
    .catch(() => dispatch({ type: "run-failure", id: comment.id }))
    .finally(() => {
      runningRef.current = false;
    });
};

const useCommentsPanelActions = ({
  dispatch,
  currentUser,
  onAdd,
  onRunEdit,
  onUndoEdit,
  onResolveChange,
}: {
  dispatch: Dispatch<CommentsPanelAction>;
  currentUser: CommentsPanelAuthor;
  onAdd?: CommentsPanelProps["onAdd"];
  onRunEdit?: CommentsPanelProps["onRunEdit"];
  onUndoEdit?: CommentsPanelProps["onUndoEdit"];
  onResolveChange?: CommentsPanelProps["onResolveChange"];
}) => {
  const sequenceRef = useRef(0);
  const runningRef = useRef(false);
  const addComment = (text: string) => {
    const value = text.trim();
    if (!value) return false;
    const comment: CommentsPanelComment = {
      id: `local-${Date.now()}-${sequenceRef.current++}`,
      author: currentUser,
      createdAt: Date.now(),
      text: value,
    };
    dispatch({ type: "add", comment });
    onAdd?.(comment);
    return true;
  };

  const runEdit = (comment: CommentsPanelComment) => {
    beginRunEdit(comment, { dispatch, runningRef, onRunEdit });
  };

  const undoEdit = (comment: CommentsPanelComment) => {
    dispatch({ type: "undo", id: comment.id });
    void onUndoEdit?.(comment);
  };

  const toggleResolve = (comment: CommentsPanelComment, resolved: boolean) => {
    dispatch({ type: "resolve", id: comment.id, resolved });
    onResolveChange?.(comment, resolved);
  };

  return { addComment, runEdit, undoEdit, toggleResolve };
};
const ComposerInput = ({
  inputId,
  placeholder,
  value,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
}: {
  inputId: string;
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) => (
  <>
    <label htmlFor={inputId} className="sr-only">
      添加评论
    </label>
    <input
      id={inputId}
      type="text"
      value={value}
      autoComplete="off"
      enterKeyHint="send"
      placeholder={placeholder}
      onChange={(event) => onValueChange(event.target.value)}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onKeyDown={onKeyDown}
      className={cn(
        "h-7 min-w-0 flex-1 rounded-sm bg-transparent text-[13px] leading-5 text-foreground placeholder:text-muted-foreground pointer-coarse:h-11 pointer-coarse:text-base",
        COMMENTS_PANEL_FOCUS,
      )}
    />
  </>
);

const SendButton = ({ disabled }: { disabled: boolean }) => (
  <button
    type="submit"
    aria-label="发送评论"
    disabled={disabled}
    className={cn(
      "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-foreground text-background transition-opacity duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-30 pointer-coarse:size-11",
      COMMENTS_PANEL_FOCUS,
    )}
  >
    <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.25} />
  </button>
);

const ComposerForm = ({
  inputId,
  currentUser,
  placeholder,
  value,
  composing,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onSubmit,
}: {
  inputId: string;
  currentUser: CommentsPanelAuthor;
  placeholder: string;
  value: string;
  composing: boolean;
  onValueChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) => (
  <form
    onSubmit={onSubmit}
    className="flex shrink-0 items-center gap-2 border-t border-solid border-border py-2 pr-2 pl-4"
  >
    <Avatar
      name={currentUser.name}
      src={currentUser.avatarUrl}
      alt=""
      size="sm"
      className="size-5 border-0 text-[10px]"
    />
    <ComposerInput
      inputId={inputId}
      placeholder={placeholder}
      value={value}
      onValueChange={onValueChange}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onKeyDown={onKeyDown}
    />
    <SendButton disabled={!value.trim() || composing} />
  </form>
);

const CommentsPanelComposer = ({
  currentUser,
  placeholder,
  onSubmit,
}: {
  currentUser: CommentsPanelAuthor;
  placeholder: string;
  onSubmit: (text: string) => boolean;
}) => {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [composing, setComposing] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.trim()) return;
    if (onSubmit(draft)) setDraft("");
  };

  const guardComposition = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" && (composing || event.nativeEvent.isComposing)) {
      event.preventDefault();
    }
  };

  return (
    <ComposerForm
      inputId={inputId}
      currentUser={currentUser}
      placeholder={placeholder}
      value={draft}
      composing={composing}
      onValueChange={setDraft}
      onCompositionStart={() => setComposing(true)}
      onCompositionEnd={() => setComposing(false)}
      onKeyDown={guardComposition}
      onSubmit={submit}
    />
  );
};
const CommentsPanelHeader = ({
  titleId,
  title,
  onClose,
}: {
  titleId: string;
  title: string;
  onClose?: () => void;
}) => (
  <header className="flex h-10 shrink-0 items-center gap-2 pr-3 pl-4">
    <h2
      id={titleId}
      title={title}
      className="m-0 min-w-0 truncate text-[15px] leading-6 font-medium text-foreground"
    >
      {title}
    </h2>
    {onClose && (
      <button
        type="button"
        aria-label="关闭评论"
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

const CommentsPanelItem = ({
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
interface CommentsPanelStore {
  items: CommentsPanelComment[];
  resolved: ReadonlySet<string>;
  applied: ReadonlySet<string>;
  runningId: string | null;
  failed: ReadonlySet<string>;
  lastAddedId: string | null;
  announcement: string;
  filter: CommentsPanelFilter;
  sort: CommentsPanelSort;
}

type CommentsPanelAction =
  | { type: "filter"; filter: CommentsPanelFilter }
  | { type: "sort"; sort: CommentsPanelSort }
  | { type: "add"; comment: CommentsPanelComment }
  | { type: "resolve"; id: string; resolved: boolean }
  | { type: "run-start"; id: string }
  | { type: "run-success"; id: string }
  | { type: "run-failure"; id: string }
  | { type: "undo"; id: string };

const withFlag = (set: ReadonlySet<string>, id: string, on: boolean) => {
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
};

const createCommentsPanelStore = ({
  comments,
  defaultFilter,
  defaultSort,
}: {
  comments?: CommentsPanelComment[];
  defaultFilter: CommentsPanelFilter;
  defaultSort: CommentsPanelSort;
}): CommentsPanelStore => ({
  items: comments ?? [],
  resolved: new Set(
    (comments ?? []).filter((comment) => comment.resolved).map((comment) => comment.id),
  ),
  applied: new Set<string>(),
  runningId: null,
  failed: new Set<string>(),
  lastAddedId: null,
  announcement: "",
  filter: defaultFilter,
  sort: defaultSort,
});

const addCommentToStore = (state: CommentsPanelStore, comment: CommentsPanelComment) => ({
  ...state,
  items: [...state.items, comment],
  lastAddedId: comment.id,
  filter: commentMatchesFilter(comment, state.filter) ? state.filter : "all",
  announcement: "已添加评论",
});

const resolveInStore = (state: CommentsPanelStore, id: string, resolved: boolean) => ({
  ...state,
  resolved: withFlag(state.resolved, id, resolved),
  announcement: resolved ? "已解决评论" : "已重新打开评论",
});

const startRunInStore = (state: CommentsPanelStore, id: string) => ({
  ...state,
  runningId: id,
  failed: withFlag(state.failed, id, false),
});

const completeRunInStore = (state: CommentsPanelStore, id: string) => ({
  ...state,
  runningId: null,
  applied: withFlag(state.applied, id, true),
  announcement: "编辑已应用，可撤销",
});

const failRunInStore = (state: CommentsPanelStore, id: string) => ({
  ...state,
  runningId: null,
  failed: withFlag(state.failed, id, true),
  announcement: "编辑运行失败，请重试",
});

const undoInStore = (state: CommentsPanelStore, id: string) => ({
  ...state,
  runningId: state.runningId === id ? null : state.runningId,
  applied: withFlag(state.applied, id, false),
  failed: withFlag(state.failed, id, false),
  announcement: "已撤销编辑，可重新运行",
});

const commentsPanelReducer = (
  state: CommentsPanelStore,
  action: CommentsPanelAction,
): CommentsPanelStore => {
  switch (action.type) {
    case "filter":
      return { ...state, filter: action.filter };
    case "sort":
      return { ...state, sort: action.sort };
    case "add":
      return addCommentToStore(state, action.comment);
    case "resolve":
      return resolveInStore(state, action.id, action.resolved);
    case "run-start":
      return startRunInStore(state, action.id);
    case "run-success":
      return completeRunInStore(state, action.id);
    case "run-failure":
      return failRunInStore(state, action.id);
    case "undo":
      return undoInStore(state, action.id);
    default:
      return state;
  }
};
const FILTERS = [
  { value: "all", label: "全部" },
  { value: "questions", label: "提问" },
  { value: "edits", label: "编辑" },
] as const;

const SortMenu = ({
  sort,
  onSortChange,
}: {
  sort: CommentsPanelSort;
  onSortChange: (sort: CommentsPanelSort) => void;
}) => {
  const items: MenuItemNode[] = [
    {
      type: "radio-group",
      id: "comments-panel-sort",
      value: sort,
      onValueChange: (value) => onSortChange(value as CommentsPanelSort),
      items: [
        { id: "newest", label: "最新优先", radioValue: "newest" },
        { id: "oldest", label: "最早优先", radioValue: "oldest" },
      ],
    },
  ];

  return (
    <Menu
      align="end"
      className="min-w-40 rounded-lg shadow-sm backdrop-blur-none dark:shadow-sm"
      items={items}
      trigger={
        <button
          type="button"
          aria-label="排序评论"
          title="排序评论"
          className={cn(COMMENTS_PANEL_ICON_BUTTON, COMMENTS_PANEL_FOCUS)}
        >
          <ArrowUpDown aria-hidden="true" className="size-4" />
        </button>
      }
    />
  );
};

const FilterTab = ({
  value,
  label,
  active,
  editCount,
  panelId,
  tabIdPrefix,
  onSelect,
}: {
  value: CommentsPanelFilter;
  label: string;
  active: boolean;
  editCount: number;
  panelId: string;
  tabIdPrefix: string;
  onSelect: () => void;
}) => (
  <button
    type="button"
    role="tab"
    id={`${tabIdPrefix}-tab-${value}`}
    aria-label={value === "edits" && editCount > 0 ? `${label}，${editCount} 个` : undefined}
    aria-selected={active}
    aria-controls={panelId}
    onClick={onSelect}
    className={cn(commentsPanelTabVariants({ active }), COMMENTS_PANEL_FOCUS)}
  >
    {label}
    {value === "edits" && editCount > 0 && (
      <span
        className={cn(
          "inline-flex h-4 min-w-4 items-center justify-center rounded-[5px] px-1 text-[11px] leading-none tabular-nums",
          active ? "bg-background text-muted-foreground" : "bg-secondary text-muted-foreground",
        )}
      >
        {editCount}
      </span>
    )}
  </button>
);

const CommentsPanelToolbar = ({
  filter,
  onFilterChange,
  sort,
  onSortChange,
  editCount,
  panelId,
  tabIdPrefix,
}: {
  filter: CommentsPanelFilter;
  onFilterChange: (filter: CommentsPanelFilter) => void;
  sort: CommentsPanelSort;
  onSortChange: (sort: CommentsPanelSort) => void;
  editCount: number;
  panelId: string;
  tabIdPrefix: string;
}) => (
  <div className="flex shrink-0 items-center justify-between px-4 pt-2.5 pb-3">
    <div role="tablist" aria-label="筛选评论" className="flex items-center gap-2">
      {FILTERS.map((item) => (
        <FilterTab
          key={item.value}
          value={item.value}
          label={item.label}
          active={filter === item.value}
          editCount={editCount}
          panelId={panelId}
          tabIdPrefix={tabIdPrefix}
          onSelect={() => onFilterChange(item.value)}
        />
      ))}
    </div>
    <SortMenu sort={sort} onSortChange={onSortChange} />
  </div>
);
const DAY_FORMAT = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" });

/** text 是否以 /edit 开头 */
const isEditComment = (text: string) => /^\/edit(?:\s|$)/i.test(text.trim());

/** text 是否以问号结尾 */
const isQuestionComment = (text: string) => /[?？]\s*$/.test(text.trim());

/** 拆出开头的 /edit 指令与剩余正文 */
const splitCommentCommand = (text: string) => {
  const match = text.trim().match(/^(\/edit)(?:\s+|$)([\s\S]*)$/i);
  return match ? { command: match[1], body: match[2] } : { command: null, body: text };
};

const relativeLabel = (seconds: number) => {
  if (seconds < 45) return "刚刚";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} 分钟前`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} 小时前`;
  const days = Math.floor(hours / 24);
  return days < 30 ? `${days} 天前` : null;
};

/** 返回显示文案与 datetime 属性 */
const formatCommentTime = (comment: CommentsPanelComment, now: number) => {
  if (comment.createdAt === undefined) {
    return comment.time ? { label: comment.time, dateTime: undefined } : null;
  }
  const time = new Date(comment.createdAt).getTime();
  if (Number.isNaN(time)) {
    return comment.time ? { label: comment.time, dateTime: undefined } : null;
  }
  if (comment.time) return { label: comment.time, dateTime: new Date(time).toISOString() };
  const label = relativeLabel(Math.max(0, Math.round((now - time) / 1000)));
  return {
    label: label ?? DAY_FORMAT.format(time),
    dateTime: new Date(time).toISOString(),
  };
};

const stampOf = (comment: CommentsPanelComment) => {
  if (comment.createdAt === undefined) return 0;
  const value = new Date(comment.createdAt).getTime();
  return Number.isNaN(value) ? 0 : value;
};

const sortComments = (comments: CommentsPanelComment[], sort: CommentsPanelSort) => {
  // oxlint-disable-next-line unicorn/no-array-sort -- ES2022 不提供 toSorted，先克隆再排序
  return [...comments].sort((a, b) =>
    sort === "newest" ? stampOf(b) - stampOf(a) : stampOf(a) - stampOf(b),
  );
};

/** All 展示全部；Questions / Edits 排除已解决项，已应用的编辑仍留在 Edits 中 */
const filterComments = (
  comments: CommentsPanelComment[],
  filter: CommentsPanelFilter,
  resolved: ReadonlySet<string>,
) =>
  comments.filter((comment) => {
    if (filter === "all") return true;
    if (resolved.has(comment.id)) return false;
    return filter === "edits" ? isEditComment(comment.text) : isQuestionComment(comment.text);
  });

const commentMatchesFilter = (comment: CommentsPanelComment, filter: CommentsPanelFilter) =>
  filter === "all" ||
  (filter === "edits" ? isEditComment(comment.text) : isQuestionComment(comment.text));

/** 可运行的编辑数量：未解决且未运行 */
const countEdits = (
  comments: CommentsPanelComment[],
  resolved: ReadonlySet<string>,
  applied: ReadonlySet<string>,
) =>
  comments.filter(
    (comment) =>
      isEditComment(comment.text) && !resolved.has(comment.id) && !applied.has(comment.id),
  ).length;
const useCommentsPanelClock = () => {
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);

  return now;
};
const useCommentsPanelScroll = (
  listRef: RefObject<HTMLElement | null>,
  lastAddedId: string | null,
) => {
  const scrolledRef = useRef<string | null>(null);

  useEffect(() => {
    if (!lastAddedId || scrolledRef.current === lastAddedId) return;
    const target = listRef.current?.querySelector('[data-new="true"]');
    if (!target) return;
    scrolledRef.current = lastAddedId;
    const reduce = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;
    target.scrollIntoView?.({ block: "nearest", behavior: reduce ? "auto" : "smooth" });
  });
};
interface CommentsPanelState {
  visible: CommentsPanelComment[];
  filter: CommentsPanelFilter;
  setFilter: (filter: CommentsPanelFilter) => void;
  sort: CommentsPanelSort;
  setSort: (sort: CommentsPanelSort) => void;
  editCount: number;
  resolved: ReadonlySet<string>;
  applied: ReadonlySet<string>;
  runningId: string | null;
  failed: ReadonlySet<string>;
  lastAddedId: string | null;
  announcement: string;
  now: number;
  canRunEdits: boolean;
  addComment: (text: string) => boolean;
  runEdit: (comment: CommentsPanelComment) => void;
  undoEdit: (comment: CommentsPanelComment) => void;
  toggleResolve: (comment: CommentsPanelComment, resolved: boolean) => void;
}

interface CommentsPanelStateArgs {
  comments?: CommentsPanelComment[];
  currentUser: CommentsPanelAuthor;
  defaultFilter: CommentsPanelFilter;
  defaultSort: CommentsPanelSort;
  onAdd?: CommentsPanelProps["onAdd"];
  onRunEdit?: CommentsPanelProps["onRunEdit"];
  onUndoEdit?: CommentsPanelProps["onUndoEdit"];
  onResolveChange?: CommentsPanelProps["onResolveChange"];
}

const useCommentsPanel = ({
  comments,
  currentUser,
  defaultFilter,
  defaultSort,
  onAdd,
  onRunEdit,
  onUndoEdit,
  onResolveChange,
}: CommentsPanelStateArgs): CommentsPanelState => {
  const [store, dispatch] = useReducer(
    commentsPanelReducer,
    { comments, defaultFilter, defaultSort },
    createCommentsPanelStore,
  );
  const now = useCommentsPanelClock();
  const actions = useCommentsPanelActions({
    dispatch,
    currentUser,
    onAdd,
    onRunEdit,
    onUndoEdit,
    onResolveChange,
  });
  const visible = sortComments(
    filterComments(store.items, store.filter, store.resolved),
    store.sort,
  );
  const editCount = countEdits(store.items, store.resolved, store.applied);

  return {
    visible,
    filter: store.filter,
    setFilter: (filter) => dispatch({ type: "filter", filter }),
    sort: store.sort,
    setSort: (sort) => dispatch({ type: "sort", sort }),
    editCount,
    resolved: store.resolved,
    applied: store.applied,
    runningId: store.runningId,
    failed: store.failed,
    lastAddedId: store.lastAddedId,
    announcement: store.announcement,
    now,
    canRunEdits: Boolean(onRunEdit),
    ...actions,
  };
};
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
