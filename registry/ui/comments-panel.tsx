// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
"use client";

/**
 * CommentsPanel：400px 评论浮窗。评论由使用者经 data 提供（可经 adapter 转换），
 * 组件负责筛选页签、排序菜单、/edit 运行与撤销、逐条解决与固定底部输入区；
 * 新增、运行、撤销与解决只回调使用者，未提供回调时不渲染对应入口。
 */

import { Avatar } from "@/components/ui/avatar";
import {
  DEFAULT_DATA_STATE_LABELS,
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatus,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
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
  type FormEvent,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const commentsPanelVariants = cva(
  "flex h-[min(396px,85dvh)] min-h-64 w-full min-w-0 max-w-[400px] flex-col overflow-hidden rounded-xl bg-card font-sans text-[13px] leading-5 text-card-foreground shadow-xs ring-1 ring-border",
);

export const COMMENTS_PANEL_FOCUS =
  "outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring";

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
  /** 是否已解决；由使用者在 onResolveChange 后更新 */
  resolved?: boolean;
  /** /edit 是否已应用；由使用者在 onRunEdit / onUndoEdit 完成后更新 */
  applied?: boolean;
}

/** 组件数据模型：面板中的全部评论，由使用者提供并维护 */
export type CommentsPanelData = CommentsPanelComment[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface CommentsPanelLabels extends DataStateLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 输入框默认占位 */
  placeholder: string;
  close: string;
  filterGroup: string;
  filterAll: string;
  filterQuestions: string;
  filterEdits: string;
  /** 编辑页签带计数时的无障碍名称 */
  editCount: (label: string, count: number) => string;
  /** 当前筛选下没有评论时的文案 */
  noMatches: string;
  sort: string;
  sortNewest: string;
  sortOldest: string;
  addComment: string;
  send: string;
  runEdit: string;
  running: string;
  retryEdit: string;
  editApplied: string;
  undo: string;
  resolve: string;
  reopen: string;
  resolveHint: string;
  reopenHint: string;
  resolvedAnnouncement: string;
  reopenedAnnouncement: string;
  editAppliedAnnouncement: string;
  editFailedAnnouncement: string;
  editUndoneAnnouncement: string;
  justNow: string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
}

export interface CommentsPanelBaseProps
  extends Omit<ComponentProps<"article">, "title">, DataStatusProps {
  /** 输入框的当前用户头像；缺省时不显示头像 */
  currentUser?: CommentsPanelAuthor;
  /** 标题，默认 labels.title */
  title?: ReactNode;
  /** 输入框占位文案，默认 labels.placeholder */
  placeholder?: string;
  /** 受控筛选页签 */
  filter?: CommentsPanelFilter;
  /** 非受控初始筛选页签，默认 all */
  defaultFilter?: CommentsPanelFilter;
  onFilterChange?: (filter: CommentsPanelFilter) => void;
  /** 受控排序 */
  sort?: CommentsPanelSort;
  /** 非受控初始排序，默认 newest */
  defaultSort?: CommentsPanelSort;
  onSortChange?: (sort: CommentsPanelSort) => void;
  /** 提交新评论时回调正文；新评论由使用者追加到 data。未提供时不渲染输入区 */
  onAdd?: (text: string) => void;
  /** 运行 /edit 评论；Promise 完成前按钮显示运行中，拒绝时显示重试。未提供时不渲染运行按钮 */
  onRunEdit?: (comment: CommentsPanelComment) => Promise<void> | void;
  /** 撤销已应用的 /edit；未提供时不渲染撤销按钮 */
  onUndoEdit?: (comment: CommentsPanelComment) => Promise<void> | void;
  /** 切换解决状态时回调；未提供时不渲染解决按钮 */
  onResolveChange?: (comment: CommentsPanelComment, resolved: boolean) => void;
  /** 提供后显示关闭按钮 */
  onClose?: () => void;
  /** 覆盖超过 30 天的评论日期格式 */
  formatDate?: (date: Date) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<CommentsPanelLabels>;
}

export type CommentsPanelProps<TSource = CommentsPanelData> = CommentsPanelBaseProps &
  DataSourceProps<CommentsPanelData, TSource>;
const withFlag = (set: ReadonlySet<string>, id: string, on: boolean) => {
  const next = new Set(set);
  if (on) next.add(id);
  else next.delete(id);
  return next;
};

type ActionProps = Pick<CommentsPanelBaseProps, "onRunEdit" | "onUndoEdit" | "onResolveChange">;

const useCommentsPanelActions = (props: ActionProps, view: CommentsPanelView) => {
  const [runningId, setRunningId] = useState<string | null>(null);
  const [failed, setFailed] = useState<ReadonlySet<string>>(() => new Set());
  const [announcement, setAnnouncement] = useState("");
  const runningRef = useRef(false);
  const { onRunEdit, onUndoEdit, onResolveChange } = props;
  const { labels } = view;

  const settleRun = (id: string, ok: boolean) => {
    runningRef.current = false;
    setRunningId(null);
    setFailed((previous) => withFlag(previous, id, !ok));
    setAnnouncement(ok ? labels.editAppliedAnnouncement : labels.editFailedAnnouncement);
  };

  const runEdit =
    onRunEdit &&
    ((comment: CommentsPanelComment) => {
      if (runningRef.current) return;
      runningRef.current = true;
      setRunningId(comment.id);
      void Promise.resolve()
        .then(() => onRunEdit(comment))
        .then(
          () => settleRun(comment.id, true),
          () => settleRun(comment.id, false),
        );
    });

  const undoEdit =
    onUndoEdit &&
    ((comment: CommentsPanelComment) => {
      setFailed((previous) => withFlag(previous, comment.id, false));
      setAnnouncement(labels.editUndoneAnnouncement);
      void onUndoEdit(comment);
    });

  const toggleResolve =
    onResolveChange &&
    ((comment: CommentsPanelComment) => {
      const next = !comment.resolved;
      setAnnouncement(next ? labels.resolvedAnnouncement : labels.reopenedAnnouncement);
      onResolveChange(comment, next);
    });

  return { runningId, failed, announcement, runEdit, undoEdit, toggleResolve };
};
const ComposerInput = ({
  inputId,
  label,
  placeholder,
  value,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
}: {
  inputId: string;
  label: string;
  placeholder: string;
  value: string;
  onValueChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
}) => (
  <>
    <label htmlFor={inputId} className="sr-only">
      {label}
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

const SendButton = ({ label, disabled }: { label: string; disabled: boolean }) => (
  <button
    type="submit"
    aria-label={label}
    disabled={disabled}
    className={cn(
      "grid size-7 shrink-0 cursor-pointer place-items-center rounded-md border-0 bg-foreground text-background transition-opacity duration-(--ui-duration-fast) disabled:cursor-not-allowed disabled:opacity-30 pointer-coarse:size-11",
      COMMENTS_PANEL_FOCUS,
    )}
  >
    <ArrowUp aria-hidden="true" className="size-4" strokeWidth={2.25} />
  </button>
);

const CurrentUserAvatar = ({ user }: { user?: CommentsPanelAuthor }) =>
  user ? (
    <Avatar
      name={user.name}
      src={user.avatarUrl}
      alt=""
      size="sm"
      className="size-5 border-0 text-[10px]"
    />
  ) : null;

const ComposerForm = ({
  inputId,
  currentUser,
  placeholder,
  labels,
  value,
  composing,
  onValueChange,
  onCompositionStart,
  onCompositionEnd,
  onKeyDown,
  onSubmit,
}: {
  inputId: string;
  currentUser?: CommentsPanelAuthor;
  placeholder: string;
  labels: CommentsPanelLabels;
  value: string;
  composing: boolean;
  onValueChange: (value: string) => void;
  onCompositionStart: () => void;
  onCompositionEnd: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
}) => (
  <form
    data-slot="comments-panel-composer"
    onSubmit={onSubmit}
    className="flex shrink-0 items-center gap-2 border-t border-solid border-border py-2 pr-2 pl-4"
  >
    <CurrentUserAvatar user={currentUser} />
    <ComposerInput
      inputId={inputId}
      label={labels.addComment}
      placeholder={placeholder}
      value={value}
      onValueChange={onValueChange}
      onCompositionStart={onCompositionStart}
      onCompositionEnd={onCompositionEnd}
      onKeyDown={onKeyDown}
    />
    <SendButton label={labels.send} disabled={!value.trim() || composing} />
  </form>
);

const CommentsPanelComposer = ({
  currentUser,
  placeholder,
  labels,
  onSubmit,
}: {
  currentUser?: CommentsPanelAuthor;
  placeholder: string;
  labels: CommentsPanelLabels;
  onSubmit: (text: string) => void;
}) => {
  const inputId = useId();
  const [draft, setDraft] = useState("");
  const [composing, setComposing] = useState(false);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text) return;
    onSubmit(text);
    setDraft("");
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
      labels={labels}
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

const CommentsPanelItem = ({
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
export const DEFAULT_COMMENTS_PANEL_LABELS: CommentsPanelLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "还没有评论",
  title: "评论",
  placeholder: "添加评论，或输入 /edit…",
  close: "关闭评论",
  filterGroup: "筛选评论",
  filterAll: "全部",
  filterQuestions: "提问",
  filterEdits: "编辑",
  editCount: (label, count) => `${label}，${count} 个`,
  noMatches: "没有符合条件的评论",
  sort: "排序评论",
  sortNewest: "最新优先",
  sortOldest: "最早优先",
  addComment: "添加评论",
  send: "发送评论",
  runEdit: "运行编辑",
  running: "运行中…",
  retryEdit: "重试",
  editApplied: "编辑已应用",
  undo: "撤销",
  resolve: "解决评论",
  reopen: "重新打开评论",
  resolveHint: "解决",
  reopenHint: "重新打开",
  resolvedAnnouncement: "已解决评论",
  reopenedAnnouncement: "已重新打开评论",
  editAppliedAnnouncement: "编辑已应用，可撤销",
  editFailedAnnouncement: "编辑运行失败，请重试",
  editUndoneAnnouncement: "已撤销编辑，可重新运行",
  justNow: "刚刚",
  minutesAgo: (minutes) => `${minutes} 分钟前`,
  hoursAgo: (hours) => `${hours} 小时前`,
  daysAgo: (days) => `${days} 天前`,
};

/** 各部件共享的展示配置：文案与日期格式 */
interface CommentsPanelView {
  labels: CommentsPanelLabels;
  formatDate: (date: Date) => string;
}

const DAY_FORMAT = new Intl.DateTimeFormat(undefined, { month: "long", day: "numeric" });

const defaultFormatCommentsDate = (date: Date) => DAY_FORMAT.format(date);

const relativeLabel = (seconds: number, labels: CommentsPanelLabels) => {
  if (seconds < 45) return labels.justNow;
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return labels.minutesAgo(minutes);
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return labels.hoursAgo(hours);
  const days = Math.floor(hours / 24);
  return days < 30 ? labels.daysAgo(days) : null;
};

/** 返回显示文案与 datetime 属性；显式 time 优先 */
const formatCommentTime = (comment: CommentsPanelComment, now: number, view: CommentsPanelView) => {
  const date = comment.createdAt === undefined ? null : new Date(comment.createdAt);
  if (!date || Number.isNaN(date.getTime())) {
    return comment.time ? { label: comment.time, dateTime: undefined } : null;
  }
  const dateTime = date.toISOString();
  if (comment.time) return { label: comment.time, dateTime };
  const label = relativeLabel(Math.max(0, Math.round((now - date.getTime()) / 1000)), view.labels);
  return { label: label ?? view.formatDate(date), dateTime };
};
const FILTERS = [
  { value: "all", label: "filterAll" },
  { value: "questions", label: "filterQuestions" },
  { value: "edits", label: "filterEdits" },
] as const;

const isSort = (value: unknown): value is CommentsPanelSort =>
  value === "newest" || value === "oldest";

const SortMenu = ({
  sort,
  labels,
  onSortChange,
}: {
  sort: CommentsPanelSort;
  labels: CommentsPanelLabels;
  onSortChange: (sort: CommentsPanelSort) => void;
}) => {
  const items: MenuItemNode[] = [
    {
      type: "radio-group",
      id: "comments-panel-sort",
      value: sort,
      onValueChange: (value) => {
        if (isSort(value)) onSortChange(value);
      },
      items: [
        { id: "newest", label: labels.sortNewest, radioValue: "newest" },
        { id: "oldest", label: labels.sortOldest, radioValue: "oldest" },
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
          aria-label={labels.sort}
          title={labels.sort}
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
  labels,
  onSelect,
}: {
  value: CommentsPanelFilter;
  label: string;
  active: boolean;
  editCount: number;
  labels: CommentsPanelLabels;
  panelId: string;
  tabIdPrefix: string;
  onSelect: () => void;
}) => {
  const hasEditCount = value === "edits" && editCount > 0;
  return (
    <button
      type="button"
      role="tab"
      id={`${tabIdPrefix}-tab-${value}`}
      aria-selected={active}
      aria-controls={panelId}
      onClick={onSelect}
      className={cn(commentsPanelTabVariants({ active }), COMMENTS_PANEL_FOCUS)}
    >
      {hasEditCount ? (
        <>
          <span className="sr-only">{labels.editCount(label, editCount)}</span>
          <span aria-hidden="true">{label}</span>
          <span
            aria-hidden="true"
            className={cn(
              "inline-flex h-4 min-w-4 items-center justify-center rounded-[5px] px-1 text-[11px] leading-none tabular-nums",
              active ? "bg-background text-muted-foreground" : "bg-secondary text-muted-foreground",
            )}
          >
            {editCount}
          </span>
        </>
      ) : (
        label
      )}
    </button>
  );
};

const CommentsPanelToolbar = ({
  filter,
  onFilterChange,
  sort,
  onSortChange,
  editCount,
  panelId,
  tabIdPrefix,
  labels,
}: {
  filter: CommentsPanelFilter;
  onFilterChange: (filter: CommentsPanelFilter) => void;
  sort: CommentsPanelSort;
  onSortChange: (sort: CommentsPanelSort) => void;
  editCount: number;
  panelId: string;
  tabIdPrefix: string;
  labels: CommentsPanelLabels;
}) => (
  <div
    data-slot="comments-panel-toolbar"
    className="flex shrink-0 items-center justify-between px-4 pt-2.5 pb-3"
  >
    <div role="tablist" aria-label={labels.filterGroup} className="flex items-center gap-2">
      {FILTERS.map((item) => (
        <FilterTab
          key={item.value}
          value={item.value}
          label={labels[item.label]}
          active={filter === item.value}
          editCount={editCount}
          panelId={panelId}
          tabIdPrefix={tabIdPrefix}
          labels={labels}
          onSelect={() => onFilterChange(item.value)}
        />
      ))}
    </div>
    <SortMenu sort={sort} labels={labels} onSortChange={onSortChange} />
  </div>
);
/** text 是否以 /edit 开头 */
const isEditComment = (text: string) => /^\/edit(?:\s|$)/i.test(text.trim());

/** text 是否以问号结尾 */
const isQuestionComment = (text: string) => /[?？]\s*$/.test(text.trim());

/** 拆出开头的 /edit 指令与剩余正文 */
const splitCommentCommand = (text: string) => {
  const match = text.trim().match(/^(\/edit)(?:\s+|$)([\s\S]*)$/i);
  return match ? { command: match[1], body: match[2] } : { command: null, body: text };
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
const filterComments = (comments: CommentsPanelComment[], filter: CommentsPanelFilter) =>
  comments.filter((comment) => {
    if (filter === "all") return true;
    if (comment.resolved) return false;
    return filter === "edits" ? isEditComment(comment.text) : isQuestionComment(comment.text);
  });

/** 可运行的编辑数量：未解决且未应用 */
const countEdits = (comments: CommentsPanelComment[]) =>
  comments.filter((comment) => isEditComment(comment.text) && !comment.resolved && !comment.applied)
    .length;
const findComment = (list: HTMLElement | null, id: string) =>
  Array.from(list?.querySelectorAll<HTMLElement>("[data-comment-id]") ?? []).find(
    (element) => element.dataset.commentId === id,
  );

const prefersReducedMotion = () =>
  window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false;

const useCommentsPanelScroll = (
  listRef: RefObject<HTMLElement | null>,
  items: CommentsPanelComment[],
) => {
  const knownRef = useRef<ReadonlySet<string> | null>(null);

  useEffect(() => {
    const known = knownRef.current;
    knownRef.current = new Set(items.map((comment) => comment.id));
    // 首批数据只作为基线
    if (!known || known.size === 0) return;
    const added = items.find((comment) => !known.has(comment.id));
    if (!added) return;
    findComment(listRef.current, added.id)?.scrollIntoView?.({
      block: "nearest",
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [items, listRef]);
};
type CommentsPanelState = ReturnType<typeof useCommentsPanel>;

/** 受控优先；非受控时写入内部状态，两种模式都回调 onChange */
const useControllable = <T,>(value: T | undefined, defaultValue: T, onChange?: (v: T) => void) => {
  const [inner, setInner] = useState(defaultValue);
  const set = (next: T) => {
    if (value === undefined) setInner(next);
    onChange?.(next);
  };
  return [value ?? inner, set] as const;
};

const useClock = () => {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(timer);
  }, []);
  return now;
};

const useCommentsPanel = (
  items: CommentsPanelComment[],
  props: CommentsPanelBaseProps,
  view: CommentsPanelView,
) => {
  const [filter, setFilter] = useControllable<CommentsPanelFilter>(
    props.filter,
    props.defaultFilter ?? "all",
    props.onFilterChange,
  );
  const [sort, setSort] = useControllable<CommentsPanelSort>(
    props.sort,
    props.defaultSort ?? "newest",
    props.onSortChange,
  );
  const visible = useMemo(
    () => sortComments(filterComments(items, filter), sort),
    [items, filter, sort],
  );
  const editCount = useMemo(() => countEdits(items), [items]);
  const actions = useCommentsPanelActions(props, view);

  return { visible, filter, setFilter, sort, setSort, editCount, now: useClock(), ...actions };
};
const EMPTY: CommentsPanelComment[] = [];

/** 去掉组件自身的属性，剩余原生属性透传到根节点 */
function nativeArticleProps<TSource>(props: CommentsPanelProps<TSource>) {
  const {
    data: _data,
    adapter: _adapter,
    status: _status,
    error: _error,
    onRetry: _onRetry,
    loadingState: _loadingState,
    emptyState: _emptyState,
    errorState: _errorState,
    currentUser: _currentUser,
    title: _title,
    placeholder: _placeholder,
    filter: _filter,
    defaultFilter: _defaultFilter,
    onFilterChange: _onFilterChange,
    sort: _sort,
    defaultSort: _defaultSort,
    onSortChange: _onSortChange,
    onAdd: _onAdd,
    onRunEdit: _onRunEdit,
    onUndoEdit: _onUndoEdit,
    onResolveChange: _onResolveChange,
    onClose: _onClose,
    formatDate: _formatDate,
    labels: _labels,
    className: _className,
    ...rest
  } = props;
  return rest;
}

const CommentsPanelEmpty = ({ label }: { label: string }) => (
  <div className="flex h-full flex-col items-center justify-center gap-2 px-6 text-center">
    <span className="grid size-9 place-items-center rounded-full bg-secondary text-muted-foreground">
      <MessagesSquare aria-hidden="true" className="size-4" />
    </span>
    <p className="m-0 text-[13px] text-muted-foreground">{label}</p>
  </div>
);

const CommentRows = ({ state, view }: { state: CommentsPanelState; view: CommentsPanelView }) =>
  state.visible.length === 0 ? (
    <CommentsPanelEmpty label={view.labels.noMatches} />
  ) : (
    <ul aria-live="polite" className="m-0 list-none divide-y divide-border p-0">
      {state.visible.map((comment) => (
        <CommentsPanelItem
          key={comment.id}
          comment={comment}
          now={state.now}
          view={view}
          running={state.runningId === comment.id}
          failed={state.failed.has(comment.id)}
          onResolve={state.toggleResolve}
          onRun={state.runEdit}
          onUndo={state.undoEdit}
        />
      ))}
    </ul>
  );

interface ListProps {
  props: CommentsPanelBaseProps;
  status: DataStatus;
  state: CommentsPanelState;
  view: CommentsPanelView;
  listRef: RefObject<HTMLDivElement | null>;
  panelId: string;
}

const CommentsPanelList = ({ props, status, state, view, listRef, panelId }: ListProps) => (
  <div
    id={panelId}
    ref={listRef}
    role="tabpanel"
    aria-labelledby={`${panelId}-tab-${state.filter}`}
    tabIndex={0}
    data-slot="comments-panel-list"
    className="min-h-0 flex-1 overflow-y-auto overscroll-contain outline-none [scrollbar-width:thin] focus-visible:outline-2 focus-visible:outline-solid focus-visible:-outline-offset-2 focus-visible:outline-ring"
  >
    <DataState
      status={status}
      error={props.error}
      onRetry={props.onRetry}
      loadingState={props.loadingState}
      emptyState={props.emptyState ?? <CommentsPanelEmpty label={view.labels.empty} />}
      errorState={props.errorState}
      labels={view.labels}
      className="h-full"
    >
      <CommentRows state={state} view={view} />
    </DataState>
  </div>
);

const useView = ({ labels, formatDate }: CommentsPanelBaseProps) =>
  useMemo<CommentsPanelView>(
    () => ({
      labels: { ...DEFAULT_COMMENTS_PANEL_LABELS, ...labels },
      formatDate: formatDate ?? defaultFormatCommentsDate,
    }),
    [labels, formatDate],
  );

export function CommentsPanel<TSource = CommentsPanelData>(props: CommentsPanelProps<TSource>) {
  const items = useAdaptedData(props) ?? EMPTY;
  const status = resolveDataStatus(props.status, items.length === 0);
  const view = useView(props);
  const state = useCommentsPanel(items, props, view);
  const titleId = useId();
  const panelId = useId();
  const listRef = useRef<HTMLDivElement>(null);
  useCommentsPanelScroll(listRef, items);

  return (
    <article
      {...nativeArticleProps(props)}
      data-slot="comments-panel"
      data-status={status}
      aria-labelledby={titleId}
      aria-busy={status === "loading" || undefined}
      className={cn(commentsPanelVariants(), props.className)}
    >
      <CommentsPanelHeader
        titleId={titleId}
        title={props.title ?? view.labels.title}
        closeLabel={view.labels.close}
        onClose={props.onClose}
      />
      <CommentsPanelToolbar
        filter={state.filter}
        onFilterChange={state.setFilter}
        sort={state.sort}
        onSortChange={state.setSort}
        editCount={state.editCount}
        panelId={panelId}
        tabIdPrefix={panelId}
        labels={view.labels}
      />
      <CommentsPanelList {...{ props, status, state, view, listRef, panelId }} />
      {props.onAdd && (
        <CommentsPanelComposer
          currentUser={props.currentUser}
          placeholder={props.placeholder ?? view.labels.placeholder}
          labels={view.labels}
          onSubmit={props.onAdd}
        />
      )}
      <output className="sr-only">{state.announcement}</output>
    </article>
  );
}
