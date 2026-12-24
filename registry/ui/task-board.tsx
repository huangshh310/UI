// 本文件由 scripts/generate-registry.mjs 从组件源码生成，请勿手工修改。
import {
  DataState,
  resolveDataStatus,
  type DataSourceProps,
  type DataStateLabels,
  type DataStatusProps,
  useAdaptedData,
} from "@/components/ui/data-state";
import { cn } from "@/lib/utils";
import {
  Check,
  ChevronRight,
  Clock,
  GitPullRequest,
  ListFilter,
  Plus,
  Rows3,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import {
  type ComponentProps,
  type DragEvent as ReactDragEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  type MutableRefObject,
  type ReactNode,
  type RefObject,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";

export const taskBoardRootClass = (variant: TaskBoardStyleVariant) =>
  cn(
    "@container relative box-border flex w-full min-w-0 flex-col overflow-hidden bg-card text-[13px] leading-5 text-foreground antialiased",
    variant === "classic"
      ? "rounded-[20px] border border-border shadow-[0_1px_2px_rgba(0,0,0,0.05)]"
      : "rounded-[12px] shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.1),0_1px_2px_0_rgba(0,0,0,0.05)]",
  );

export const taskBoardToolBtnClass = (variant: TaskBoardStyleVariant, active: boolean) =>
  cn(
    "box-border inline-flex h-[30px] shrink-0 cursor-pointer appearance-none items-center justify-center gap-1.5 rounded-lg border-0 px-2.5 text-xs font-medium transition-colors duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring motion-reduce:transition-none [@media(pointer:coarse)]:h-9",
    variant === "classic"
      ? active
        ? "bg-info-soft text-info shadow-[inset_0_0_0_1px_var(--ui-signal)]"
        : "bg-secondary/65 text-muted-foreground hover:bg-secondary hover:text-foreground"
      : active
        ? "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-border-strong)]"
        : "bg-transparent text-muted-foreground hover:bg-secondary/70 hover:text-foreground",
  );

export const taskBoardColumnClass = (variant: TaskBoardStyleVariant, isOver: boolean) =>
  cn(
    "group/col box-border flex min-h-[300px] min-w-[216px] flex-1 basis-[216px] flex-col p-2 transition-colors duration-(--ui-duration-fast) @[1180px]:max-w-[340px] motion-reduce:transition-none",
    variant === "classic" ? "rounded-2xl" : "rounded-[14px]",
    isOver
      ? "bg-secondary/90 shadow-[inset_0_0_0_1px_var(--ui-signal)]"
      : variant === "classic"
        ? "bg-secondary/60"
        : "bg-secondary/35",
  );

export const taskBoardCardClass = (
  variant: TaskBoardStyleVariant,
  dragging: boolean,
  compact: boolean,
) =>
  cn(
    "group/card relative box-border flex w-full cursor-grab flex-col rounded-[10px] border-0 bg-card text-left transition-shadow duration-(--ui-duration-fast) outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring active:cursor-grabbing motion-reduce:transition-none",
    compact ? "px-3 py-2.5" : "px-3.5 pt-3 pb-2.5",
    variant === "classic"
      ? "border border-border shadow-[0_1px_2px_rgba(0,0,0,0.04)] hover:border-border-strong"
      : "shadow-[0_0_0_0.5px_var(--ui-border),0_1px_1px_-1px_rgba(0,0,0,0.08),0_1px_2px_0_rgba(0,0,0,0.04)] hover:shadow-[0_0_0_0.5px_var(--ui-border-strong),0_2px_6px_-1px_rgba(0,0,0,0.08)]",
    dragging && "opacity-40",
  );

export const dueBadgeClass = (tone: "normal" | "soon" | "late") =>
  cn(
    "inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] leading-3.5 font-medium tabular-nums",
    tone === "late" && "bg-destructive-soft text-destructive",
    tone === "soon" && "bg-warning-soft text-warning",
    tone === "normal" && "text-muted-foreground",
  );
export type TaskBoardStyleVariant = "clean" | "classic";
export type TaskPriorityLevel = 0 | 1 | 2 | 3 | 4;
export type TaskStatusIconKind = "todo" | "review" | "progress" | "done";

export interface TaskStatusColumn {
  id: string;
  label: string;
  icon?: TaskStatusIconKind;
}

export interface TaskLabelDef {
  id: string;
  label: string;
  color: string;
}

export interface TaskPerson {
  id: string;
  name: string;
  avatar?: string;
  tint?: string;
}

export interface TaskSubtasks {
  done: number;
  total: number;
}

export interface TaskItem {
  id: string;
  key: string;
  title: string;
  status: string;
  priority: TaskPriorityLevel;
  estimate?: string;
  labels: readonly string[];
  assignee?: string;
  dueIn?: number;
  subtasks?: TaskSubtasks;
  pullRequest?: string;
  created: string;
}

export interface TaskBoardData {
  path?: readonly string[];
  statuses: readonly TaskStatusColumn[];
  labels?: readonly TaskLabelDef[];
  people?: readonly TaskPerson[];
  tasks: readonly TaskItem[];
}

export interface TaskBoardTextLabels extends DataStateLabels {
  regionLabel: string;
  favoriteAddLabel: string;
  favoriteRemoveLabel: string;
  searchPlaceholder: string;
  searchAriaLabel: string;
  filterButtonLabel: string;
  clearFilterLabel: string;
  compactButtonLabel: string;
  countSummary: (visible: number, total: number, filtered: boolean) => string;
  addTaskAriaLabel: (columnLabel: string) => string;
  newTaskPlaceholder: string;
  emptyColumnLabel: string;
  emptyBoardLabel: string;
  showMoreLabel: (remaining: number) => string;
  noLabelsText: string;
  estimatePrefix: string;
  createdPrefix: string;
  dueTodayLabel: string;
  dueDaysLabel: (days: number) => string;
  dueLateLabel: (days: number) => string;
  panelCloseLabel: string;
  panelTitleAriaLabel: string;
  propStatus: string;
  propPriority: string;
  propLabels: string;
  propAssignee: string;
  deleteTaskAction: string;
  priorityNames: Record<TaskPriorityLevel, string>;
}

export interface TaskBoardBaseProps
  extends Omit<ComponentProps<"section">, "title" | "onChange">, DataStatusProps {
  variant?: TaskBoardStyleVariant;
  path?: readonly string[];
  statuses?: readonly TaskStatusColumn[];
  labels?: readonly TaskLabelDef[];
  people?: readonly TaskPerson[];
  tasks?: readonly TaskItem[];
  defaultCompact?: boolean;
  defaultFavorite?: boolean;
  pageSize?: number;
  textLabels?: Partial<TaskBoardTextLabels>;
  onChange?: (tasks: TaskItem[]) => void;
  onFavoriteChange?: (favorite: boolean) => void;
}

export type TaskBoardProps<TSource = TaskBoardData> = TaskBoardBaseProps &
  DataSourceProps<TaskBoardData, TSource>;
function StatusGlyph({
  icon = "todo",
  variant = "clean",
}: {
  icon?: TaskStatusIconKind;
  variant?: TaskBoardStyleVariant;
}) {
  const accent = variant === "classic" && icon !== "todo" ? "text-signal" : "text-muted-foreground";
  if (icon === "done") {
    return (
      <svg aria-hidden="true" viewBox="0 0 16 16" className={`size-3.5 shrink-0 ${accent}`}>
        <rect x="2" y="2" width="12" height="12" rx="3.5" className="fill-current" />
        <path
          d="M5.2 8.2 7.1 10.1 11 6.1"
          fill="none"
          stroke="var(--ui-card)"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    );
  }
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 16 16"
      className={`size-3.5 shrink-0 fill-none stroke-current ${accent}`}
      strokeWidth="1.4"
    >
      {icon === "review" ? (
        <>
          <circle cx="8" cy="8" r="5.5" strokeDasharray="2.2 2.2" />
          <circle cx="8" cy="8" r="2.2" className="fill-current stroke-none" />
        </>
      ) : icon === "progress" ? (
        <>
          <circle cx="8" cy="8" r="5.5" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 5v3.2l2.1 1.3" />
        </>
      ) : (
        <rect x="2.5" y="2.5" width="11" height="11" rx="3" />
      )}
    </svg>
  );
}

const priorityActiveColor = (level: TaskPriorityLevel, variant: TaskBoardStyleVariant): string => {
  if (variant === "classic") return "text-foreground";
  if (level === 3) return "text-palette-red";
  if (level === 2) return "text-palette-amber";
  if (level === 1) return "text-palette-blue";
  return "text-muted-foreground";
};

function PriorityGlyph({
  priority,
  variant = "clean",
}: {
  priority: TaskPriorityLevel;
  variant?: TaskBoardStyleVariant;
}) {
  if (priority === 4) {
    return (
      <svg
        aria-hidden="true"
        viewBox="0 0 16 16"
        className={`size-3.5 shrink-0 ${variant === "classic" ? "text-foreground" : "text-palette-red"}`}
      >
        <rect x="2" y="2" width="12" height="12" rx="3" className="fill-current" />
        <path d="M8 5v4" stroke="var(--ui-card)" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="8" cy="11.3" r="0.9" fill="var(--ui-card)" />
      </svg>
    );
  }
  const activeColor = priorityActiveColor(priority, variant);
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" className="size-3.5 shrink-0">
      <rect
        x="2.2"
        y="9.5"
        width="2.6"
        height="4"
        rx="0.7"
        className={priority >= 1 ? `fill-current ${activeColor}` : "fill-border-strong"}
      />
      <rect
        x="6.7"
        y="6.5"
        width="2.6"
        height="7"
        rx="0.7"
        className={priority >= 2 ? `fill-current ${activeColor}` : "fill-border-strong"}
      />
      <rect
        x="11.2"
        y="3.5"
        width="2.6"
        height="10"
        rx="0.7"
        className={priority >= 3 ? `fill-current ${activeColor}` : "fill-border-strong"}
      />
    </svg>
  );
}

function SubtaskProgressRing({ done, total }: { done: number; total: number }) {
  const ratio = total > 0 ? Math.min(1, Math.max(0, done / total)) : 0;
  const r = 5;
  const circ = 2 * Math.PI * r;
  return (
    <svg aria-hidden="true" viewBox="0 0 14 14" className="size-3 shrink-0 -rotate-90">
      <circle cx="7" cy="7" r={r} fill="none" stroke="var(--ui-border-strong)" strokeWidth="1.6" />
      <circle
        cx="7"
        cy="7"
        r={r}
        fill="none"
        stroke="var(--ui-signal)"
        strokeWidth="1.6"
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - ratio)}
        strokeLinecap="round"
      />
    </svg>
  );
}

function TaskAvatar({ person, size = "sm" }: { person?: TaskPerson; size?: "sm" | "xs" }) {
  const [failed, setFailed] = useState(false);
  if (!person) return null;
  const dim = size === "xs" ? "size-4 text-[9px]" : "size-5 text-[10px]";
  const safeSrc = !failed ? sanitizeAvatarSrc(person.avatar) : undefined;
  if (safeSrc) {
    return (
      <img
        src={safeSrc}
        alt={person.name}
        title={person.name}
        onError={() => setFailed(true)}
        className={`${dim} shrink-0 rounded-full object-cover shadow-[0_0_0_0.5px_var(--ui-border)]`}
      />
    );
  }
  return (
    <span
      title={person.name}
      aria-label={person.name}
      style={person.tint ? { backgroundColor: person.tint } : undefined}
      className={`${dim} inline-flex shrink-0 items-center justify-center rounded-full font-semibold text-white ${
        person.tint ? "" : "bg-signal"
      }`}
    >
      {extractInitials(person.name)}
    </span>
  );
}
const PRIORITY_LEVELS: readonly TaskPriorityLevel[] = [4, 3, 2, 1, 0];

const DEFAULT_TASK_BOARD_TEXT: TaskBoardTextLabels = {
  loading: "正在加载看板任务",
  empty: "暂无看板任务",
  error: "看板任务加载失败",
  retry: "重试",
  regionLabel: "迭代任务看板",
  favoriteAddLabel: "添加到收藏",
  favoriteRemoveLabel: "取消收藏",
  searchPlaceholder: "搜索任务",
  searchAriaLabel: "搜索任务",
  filterButtonLabel: "筛选",
  clearFilterLabel: "清除筛选",
  compactButtonLabel: "紧凑",
  countSummary: (visible, total, filtered) =>
    filtered ? `${visible} / ${total} 项任务` : `${total} 项任务`,
  addTaskAriaLabel: (columnLabel) => `向「${columnLabel}」新建任务`,
  newTaskPlaceholder: "输入任务标题并回车",
  emptyColumnLabel: "无匹配任务",
  emptyBoardLabel: "没有符合当前筛选条件的任务",
  showMoreLabel: (remaining) => `显示更多（剩余 ${remaining} 项）`,
  noLabelsText: "无标签",
  estimatePrefix: "估算",
  createdPrefix: "创建于",
  dueTodayLabel: "今天",
  dueDaysLabel: (days) => `${days}天`,
  dueLateLabel: (days) => `逾期 ${days}天`,
  panelCloseLabel: "关闭任务详情",
  panelTitleAriaLabel: "任务标题",
  propStatus: "状态",
  propPriority: "优先级",
  propLabels: "标签",
  propAssignee: "负责人",
  deleteTaskAction: "删除任务",
  priorityNames: {
    4: "紧急",
    3: "高",
    2: "中",
    1: "低",
    0: "无优先级",
  },
};

const DEFAULT_STATUS_COLUMNS: readonly TaskStatusColumn[] = [
  { id: "todo", label: "待办", icon: "todo" },
  { id: "review", label: "评审中", icon: "review" },
  { id: "progress", label: "进行中", icon: "progress" },
  { id: "done", label: "已完成", icon: "done" },
];

const formatColumnCount = (count: number): string => (count > 999 ? "999+" : String(count));

const extractInitials = (name: string): string => {
  const chars = Array.from(name.trim());
  return chars[0] ? chars[0].toUpperCase() : "?";
};

const sanitizeAvatarSrc = (src?: string): string | undefined => {
  if (!src) return undefined;
  const trimmed = src.trim();
  if (trimmed.length === 0 || trimmed.length > 2048) return undefined;
  if (trimmed.startsWith("/") || trimmed.startsWith("./")) return trimmed;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:"
      ? parsed.toString()
      : undefined;
  } catch {
    return undefined;
  }
};

const formatDueBadge = (
  dueIn: number | undefined,
  text: TaskBoardTextLabels,
): { label: string; tone: "normal" | "soon" | "late" } | undefined => {
  if (typeof dueIn !== "number" || !Number.isFinite(dueIn)) return undefined;
  if (dueIn < 0) return { label: text.dueLateLabel(Math.abs(dueIn)), tone: "late" };
  if (dueIn === 0) return { label: text.dueTodayLabel, tone: "soon" };
  if (dueIn <= 2) return { label: text.dueDaysLabel(dueIn), tone: "soon" };
  return { label: text.dueDaysLabel(dueIn), tone: "normal" };
};

const filterBoardTasks = (
  tasks: readonly TaskItem[],
  query: string,
  selectedLabels: ReadonlySet<string>,
  labelLookup: ReadonlyMap<string, TaskLabelDef>,
): TaskItem[] => {
  const q = query.trim().toLowerCase();
  return tasks.filter((task) => {
    if (selectedLabels.size > 0 && !task.labels.some((id) => selectedLabels.has(id))) {
      return false;
    }
    if (!q) return true;
    if (task.title.toLowerCase().includes(q) || task.key.toLowerCase().includes(q)) return true;
    return task.labels.some((id) => labelLookup.get(id)?.label.toLowerCase().includes(q));
  });
};

const generateNextTaskKey = (tasks: readonly TaskItem[]): string => {
  let prefix = "TSK";
  let maxNum = 100;
  for (const task of tasks) {
    const dash = task.key.lastIndexOf("-");
    if (dash <= 0) continue;
    const p = task.key.slice(0, dash);
    const num = Number.parseInt(task.key.slice(dash + 1), 10);
    if (p) prefix = p;
    if (Number.isFinite(num) && num > maxNum) maxNum = num;
  }
  return `${prefix}-${maxNum + 1}`;
};

const moveTaskToColumn = (
  tasks: readonly TaskItem[],
  taskId: string,
  targetStatus: string,
  beforeTaskId: string | null,
): TaskItem[] => {
  const moving = tasks.find((task) => task.id === taskId);
  if (!moving) return [...tasks];
  const updated: TaskItem = { ...moving, status: targetStatus };
  const without = tasks.filter((task) => task.id !== taskId);
  if (beforeTaskId) {
    const idx = without.findIndex((task) => task.id === beforeTaskId);
    if (idx >= 0) {
      return [...without.slice(0, idx), updated, ...without.slice(idx)];
    }
  }
  return [...without, updated];
};
interface TaskBoardBarProps {
  path: readonly string[];
  variant: TaskBoardStyleVariant;
  favorite: boolean;
  query: string;
  compact: boolean;
  visibleCount: number;
  totalCount: number;
  filtered: boolean;
  labels: readonly TaskLabelDef[];
  selectedLabels: ReadonlySet<string>;
  text: TaskBoardTextLabels;
  onToggleFavorite: () => void;
  onQueryChange: (next: string) => void;
  onToggleLabel: (labelId: string) => void;
  onClearLabels: () => void;
  onToggleCompact: () => void;
}

function BreadcrumbNav({
  path,
  variant,
}: {
  path: readonly string[];
  variant: TaskBoardStyleVariant;
}) {
  return (
    <nav aria-label="看板路径" className="flex min-w-0 items-center gap-1 text-xs">
      {path.map((segment, index) => {
        const isLast = index === path.length - 1;
        const hiddenOnTiny = path.length > 2 && index === 0;
        return (
          <span
            key={`${segment}-${index}`}
            className={`inline-flex min-w-0 items-center gap-1 ${
              hiddenOnTiny ? "hidden @[420px]:inline-flex" : ""
            }`}
          >
            {index > 0 ? (
              variant === "classic" ? (
                <ChevronRight
                  aria-hidden="true"
                  className="size-3 shrink-0 text-muted-foreground"
                />
              ) : (
                <span aria-hidden="true" className="text-muted-foreground">
                  /
                </span>
              )
            ) : null}
            <span
              title={segment}
              aria-current={isLast ? "page" : undefined}
              className={`truncate ${isLast ? "font-medium text-foreground" : "text-muted-foreground"}`}
            >
              {segment}
            </span>
          </span>
        );
      })}
    </nav>
  );
}

function BreadcrumbGroup({
  path,
  variant,
  favorite,
  text,
  onToggleFavorite,
}: Pick<TaskBoardBarProps, "path" | "variant" | "favorite" | "text" | "onToggleFavorite">) {
  return (
    <div className="flex min-w-0 items-center gap-1.5">
      {variant === "classic" ? (
        <span aria-hidden="true" className="mr-1 inline-flex items-end gap-[2px] text-signal">
          <span className="h-3 w-[3px] rounded-full bg-current" />
          <span className="h-2.5 w-[3px] rounded-full bg-current opacity-80" />
          <span className="h-3.5 w-[3px] rounded-full bg-current" />
        </span>
      ) : null}
      <BreadcrumbNav path={path} variant={variant} />
      <button
        type="button"
        aria-pressed={favorite}
        aria-label={favorite ? text.favoriteRemoveLabel : text.favoriteAddLabel}
        onClick={onToggleFavorite}
        className="inline-flex size-6.5 shrink-0 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors duration-(--ui-duration-fast) outline-none hover:bg-secondary/70 hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-1 focus-visible:outline-ring motion-reduce:transition-none"
      >
        <Star
          aria-hidden="true"
          strokeWidth={1.6}
          className={`size-3.5 ${favorite ? "fill-palette-amber text-palette-amber" : ""}`}
        />
      </button>
    </div>
  );
}

function SearchField({
  query,
  variant,
  text,
  onQueryChange,
}: Pick<TaskBoardBarProps, "query" | "variant" | "text" | "onQueryChange">) {
  return (
    <label className="relative flex flex-1 items-center @[600px]:w-[168px] @[600px]:flex-initial">
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-2.5 size-3.5 text-muted-foreground"
        strokeWidth={1.6}
      />
      <input
        type="search"
        value={query}
        aria-label={text.searchAriaLabel}
        placeholder={text.searchPlaceholder}
        onChange={(event) => onQueryChange(event.target.value)}
        className={`box-border h-[30px] w-full rounded-lg border-0 pr-2.5 pl-8 text-xs text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-0 focus-visible:outline-ring [@media(pointer:coarse)]:h-9 ${
          variant === "classic"
            ? "bg-secondary/75"
            : "bg-card shadow-[0_0_0_0.5px_var(--ui-border)] focus-visible:shadow-[0_0_0_1px_var(--ui-border-strong)]"
        }`}
      />
    </label>
  );
}

function ToolbarControls(props: TaskBoardBarProps) {
  const { variant, compact, text, onToggleCompact } = props;
  return (
    <div className="flex flex-1 items-center justify-end gap-1.5 @[600px]:flex-initial">
      {variant === "clean" ? (
        <span className="mr-1 hidden text-xs text-muted-foreground tabular-nums @[520px]:inline">
          {text.countSummary(props.visibleCount, props.totalCount, props.filtered)}
        </span>
      ) : null}
      <SearchField
        query={props.query}
        variant={variant}
        text={text}
        onQueryChange={props.onQueryChange}
      />
      {props.labels.length > 0 ? (
        <LabelFilterPopover
          labels={props.labels}
          selectedLabels={props.selectedLabels}
          variant={variant}
          text={text}
          onToggleLabel={props.onToggleLabel}
          onClearLabels={props.onClearLabels}
        />
      ) : null}
      <button
        type="button"
        aria-pressed={compact}
        aria-label={text.compactButtonLabel}
        onClick={onToggleCompact}
        className={taskBoardToolBtnClass(variant, compact)}
      >
        <Rows3 aria-hidden="true" className="size-3.5" strokeWidth={1.6} />
        {variant === "clean" ? (
          <span className="hidden @[420px]:inline">{text.compactButtonLabel}</span>
        ) : null}
      </button>
    </div>
  );
}

function TaskBoardBar(props: TaskBoardBarProps) {
  if (props.variant === "classic") {
    return (
      <header className="flex flex-col">
        <div className="flex h-12 items-center justify-between gap-2 border-b border-border px-4">
          <BreadcrumbGroup
            path={props.path}
            variant={props.variant}
            favorite={props.favorite}
            text={props.text}
            onToggleFavorite={props.onToggleFavorite}
          />
        </div>
        <div className="flex min-h-[46px] flex-wrap items-center justify-between gap-2 px-4 py-1.5">
          <span className="text-xs text-muted-foreground tabular-nums">
            {props.text.countSummary(props.visibleCount, props.totalCount, props.filtered)}
          </span>
          <ToolbarControls {...props} />
        </div>
      </header>
    );
  }

  return (
    <header className="flex min-h-[52px] flex-wrap items-center justify-between gap-2.5 px-4 py-2">
      <BreadcrumbGroup
        path={props.path}
        variant={props.variant}
        favorite={props.favorite}
        text={props.text}
        onToggleFavorite={props.onToggleFavorite}
      />
      <ToolbarControls {...props} />
    </header>
  );
}
interface LabelFilterPopoverProps {
  labels: readonly TaskLabelDef[];
  selectedLabels: ReadonlySet<string>;
  variant: TaskBoardStyleVariant;
  text: TaskBoardTextLabels;
  onToggleLabel: (labelId: string) => void;
  onClearLabels: () => void;
}

const nextMenuIndex = (key: string, index: number, count: number): number | undefined => {
  if (key === "ArrowDown") return (index + 1) % count;
  if (key === "ArrowUp") return (index - 1 + count) % count;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  return undefined;
};

function useDismissPopover(
  open: boolean,
  wrapRef: MutableRefObject<HTMLDivElement | null>,
  triggerRef: MutableRefObject<HTMLButtonElement | null>,
  onClose: () => void,
) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(event.target as Node)) onClose();
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape") return;
      onClose();
      triggerRef.current?.focus();
    };
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [onClose, open, triggerRef, wrapRef]);
}

function FilterMenuOption({
  item,
  checked,
  onMountEl,
  onToggle,
  onKeyDown,
}: {
  item: TaskLabelDef;
  checked: boolean;
  onMountEl: (el: HTMLButtonElement | null) => void;
  onToggle: () => void;
  onKeyDown: (event: ReactKeyboardEvent<HTMLButtonElement>) => void;
}) {
  return (
    <button
      ref={onMountEl}
      type="button"
      role="menuitemcheckbox"
      aria-checked={checked}
      onClick={onToggle}
      onKeyDown={onKeyDown}
      className="flex w-full cursor-pointer appearance-none items-center justify-between gap-2 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-xs text-foreground transition-colors outline-none hover:bg-secondary/80 focus-visible:bg-secondary/80 [@media(pointer:coarse)]:py-2.5"
    >
      <span className="inline-flex items-center gap-2 truncate">
        <span
          aria-hidden="true"
          style={{ backgroundColor: item.color }}
          className="size-2 shrink-0 rounded-full"
        />
        <span className="truncate">{item.label}</span>
      </span>
      <Check
        aria-hidden="true"
        className={`size-3.5 shrink-0 ${checked ? "text-signal opacity-100" : "opacity-0"}`}
        strokeWidth={2}
      />
    </button>
  );
}

function FilterMenuList({
  labels,
  selectedLabels,
  text,
  onToggleLabel,
  onClearLabels,
}: Omit<LabelFilterPopoverProps, "variant">) {
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLButtonElement>, index: number) => {
    const nextIdx = nextMenuIndex(event.key, index, labels.length);
    if (nextIdx === undefined) return;
    event.preventDefault();
    itemRefs.current[nextIdx]?.focus();
  };

  return (
    <div
      role="menu"
      aria-label={text.filterButtonLabel}
      className="absolute right-0 z-(--ui-z-dropdown) mt-1.5 min-w-[200px] rounded-xl bg-popover p-1.5 text-popover-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_8px_24px_-4px_rgba(0,0,0,0.12)]"
    >
      {labels.map((item, index) => (
        <FilterMenuOption
          key={item.id}
          item={item}
          checked={selectedLabels.has(item.id)}
          onMountEl={(el) => {
            itemRefs.current[index] = el;
          }}
          onToggle={() => onToggleLabel(item.id)}
          onKeyDown={(event) => onMenuKeyDown(event, index)}
        />
      ))}
      {selectedLabels.size > 0 ? (
        <div className="mt-1 border-t border-border pt-1">
          <button
            type="button"
            onClick={onClearLabels}
            className="flex w-full cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent px-2 py-1.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-secondary/70 hover:text-foreground"
          >
            {text.clearFilterLabel}
          </button>
        </div>
      ) : null}
    </div>
  );
}

function LabelFilterPopover(props: LabelFilterPopoverProps) {
  const { labels, selectedLabels, variant, text, onToggleLabel, onClearLabels } = props;
  const [open, setOpen] = useState(false);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  useDismissPopover(open, wrapRef, triggerRef, () => setOpen(false));

  return (
    <div ref={wrapRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={text.filterButtonLabel}
        onClick={() => setOpen((prev) => !prev)}
        onKeyDown={(event) => {
          if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
          event.preventDefault();
          setOpen(true);
        }}
        className={taskBoardToolBtnClass(variant, selectedLabels.size > 0 || open)}
      >
        <ListFilter aria-hidden="true" className="size-3.5" strokeWidth={1.6} />
        {variant === "clean" ? (
          <span className="hidden @[420px]:inline">{text.filterButtonLabel}</span>
        ) : null}
        {selectedLabels.size > 0 ? (
          <span className="inline-flex size-4 items-center justify-center rounded-full bg-signal text-[10px] leading-none font-semibold text-white tabular-nums">
            {selectedLabels.size}
          </span>
        ) : null}
      </button>
      {open ? (
        <FilterMenuList
          labels={labels}
          selectedLabels={selectedLabels}
          text={text}
          onToggleLabel={onToggleLabel}
          onClearLabels={onClearLabels}
        />
      ) : null}
    </div>
  );
}
function InlineQuickAdd({
  placeholder,
  onSubmit,
  onCancel,
}: {
  placeholder: string;
  onSubmit: (title: string) => void;
  onCancel: () => void;
}) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement | null>(null);
  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  const commit = () => {
    const trimmed = value.trim();
    if (trimmed) onSubmit(trimmed);
    else onCancel();
  };

  const onKeyDown = (event: ReactKeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter") {
      event.preventDefault();
      commit();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onCancel();
    }
  };

  return (
    <div className="mb-2 rounded-[10px] bg-card p-2 shadow-[0_0_0_1px_var(--ui-signal),0_2px_6px_rgba(0,0,0,0.06)]">
      <input
        ref={inputRef}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
        className="box-border w-full border-0 bg-transparent px-1 py-0.5 text-[13px] leading-5 text-foreground outline-none placeholder:text-muted-foreground"
      />
    </div>
  );
}

function ColumnHeader({
  column,
  count,
  variant,
  addAriaLabel,
  onStartAdd,
}: {
  column: TaskStatusColumn;
  count: number;
  variant: TaskBoardStyleVariant;
  addAriaLabel: string;
  onStartAdd: () => void;
}) {
  const badge = formatColumnCount(count);
  if (variant === "classic") {
    return (
      <div className="mb-2 flex h-9 items-center justify-between gap-2 px-1.5">
        <div className="flex min-w-0 items-center gap-2">
          <StatusGlyph icon={column.icon} variant="classic" />
          <h3 title={column.label} className="m-0 truncate text-[13px] font-medium text-foreground">
            {column.label}
          </h3>
          <span className="text-xs text-muted-foreground tabular-nums">{badge}</span>
        </div>
        <button
          type="button"
          aria-label={addAriaLabel}
          onClick={onStartAdd}
          className="inline-flex size-6 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors outline-none hover:bg-card hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          <Plus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        </button>
      </div>
    );
  }
  return (
    <div className="mb-2 grid h-9 grid-cols-[20px_minmax(0,1fr)_auto] items-center gap-2 px-1.5">
      <StatusGlyph icon={column.icon} variant="clean" />
      <h3
        title={column.label}
        className="m-0 truncate text-center text-[11px] leading-4 font-medium tracking-[0.08em] text-muted-foreground uppercase"
      >
        {column.label}
      </h3>
      <span className="inline-flex h-5 min-w-5 items-center justify-center rounded-md bg-secondary/90 px-1.5 text-[11px] leading-none font-medium text-muted-foreground tabular-nums">
        {badge}
      </span>
    </div>
  );
}

function ColumnFooterActions({
  remaining,
  variant,
  columnLabel,
  showMoreLabel,
  addAriaLabel,
  addBtnRef,
  onShowMore,
  onStartAdd,
}: {
  remaining: number;
  variant: TaskBoardStyleVariant;
  columnLabel: string;
  showMoreLabel: string;
  addAriaLabel: string;
  addBtnRef: RefObject<HTMLButtonElement | null>;
  onShowMore: () => void;
  onStartAdd: () => void;
}) {
  return (
    <>
      {remaining > 0 ? (
        <button
          type="button"
          onClick={onShowMore}
          className="mt-2 w-full cursor-pointer appearance-none rounded-lg border-0 bg-transparent py-1.5 text-xs font-medium text-muted-foreground transition-colors outline-none hover:bg-card hover:text-foreground"
        >
          {showMoreLabel}
        </button>
      ) : null}
      {variant === "clean" ? (
        <button
          ref={addBtnRef}
          type="button"
          aria-label={addAriaLabel}
          title={columnLabel}
          onClick={onStartAdd}
          className="mt-2 inline-flex h-[26px] w-full cursor-pointer appearance-none items-center justify-center rounded-lg border-0 bg-transparent text-muted-foreground opacity-0 transition-opacity duration-(--ui-duration-fast) outline-none group-focus-within/col:opacity-100 group-hover/col:opacity-100 hover:bg-card hover:text-foreground focus-visible:opacity-100 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring motion-reduce:transition-none [@media(hover:none)]:opacity-100 [@media(pointer:coarse)]:h-9"
        >
          <Plus aria-hidden="true" className="size-3.5" strokeWidth={1.8} />
        </button>
      ) : null}
    </>
  );
}
interface TaskColumnProps {
  column: TaskStatusColumn;
  tasks: readonly TaskItem[];
  variant: TaskBoardStyleVariant;
  compact: boolean;
  pageSize: number;
  draggingTaskId: string | null;
  dropTarget: { status: string; beforeId: string | null } | null;
  labelMap: ReadonlyMap<string, TaskLabelDef>;
  personMap: ReadonlyMap<string, TaskPerson>;
  text: TaskBoardTextLabels;
  onRegisterCardRef: (taskId: string, el: HTMLDivElement | null) => void;
  onOpenTask: (taskId: string) => void;
  onCreateTask: (statusId: string, title: string) => void;
  onDragStart: (taskId: string, event: ReactDragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDragOverColumn: (
    statusId: string,
    beforeId: string | null,
    event: ReactDragEvent<HTMLDivElement>,
  ) => void;
  onDropColumn: (statusId: string, event: ReactDragEvent<HTMLDivElement>) => void;
}

function ColumnEmptyState({ variant, label }: { variant: TaskBoardStyleVariant; label: string }) {
  if (variant === "classic") {
    return (
      <div className="flex h-20 items-center justify-center rounded-xl border border-dashed border-border-strong text-xs text-muted-foreground">
        {label}
      </div>
    );
  }
  return <p className="m-0 px-1.5 py-2 text-xs text-muted-foreground">{label}</p>;
}

function ColumnCardSlot({
  task,
  showDropLine,
  props,
  onDragOverCard,
}: {
  task: TaskItem;
  showDropLine: boolean;
  props: TaskColumnProps;
  onDragOverCard: (taskId: string, event: ReactDragEvent<HTMLDivElement>) => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      {showDropLine ? (
        <span aria-hidden="true" className="h-0.5 w-full rounded-full bg-signal" />
      ) : null}
      <TaskCard
        task={task}
        statusCol={props.column}
        variant={props.variant}
        compact={props.compact}
        dragging={props.draggingTaskId === task.id}
        labelMap={props.labelMap}
        personMap={props.personMap}
        text={props.text}
        onMountEl={(el) => props.onRegisterCardRef(task.id, el)}
        onOpen={props.onOpenTask}
        onDragStart={props.onDragStart}
        onDragEnd={props.onDragEnd}
        onDragOverCard={onDragOverCard}
      />
    </div>
  );
}

function ColumnCardList({
  props,
  visibleTasks,
  adding,
  isOver,
}: {
  props: TaskColumnProps;
  visibleTasks: readonly TaskItem[];
  adding: boolean;
  isOver: boolean;
}) {
  if (visibleTasks.length === 0 && !adding) {
    return <ColumnEmptyState variant={props.variant} label={props.text.emptyColumnLabel} />;
  }
  const onDragOverCard = (taskId: string, event: ReactDragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    const rect = event.currentTarget.getBoundingClientRect();
    props.onDragOverColumn(
      props.column.id,
      event.clientY < rect.top + rect.height / 2 ? taskId : null,
      event,
    );
  };

  return (
    <div className="flex flex-1 flex-col gap-2">
      {visibleTasks.map((task) => (
        <ColumnCardSlot
          key={task.id}
          task={task}
          showDropLine={isOver && props.dropTarget?.beforeId === task.id}
          props={props}
          onDragOverCard={onDragOverCard}
        />
      ))}
      {isOver && props.dropTarget?.beforeId === null ? (
        <span aria-hidden="true" className="mt-0.5 h-0.5 w-full rounded-full bg-signal" />
      ) : null}
    </div>
  );
}

function useColumnLocalState(props: TaskColumnProps) {
  const [adding, setAdding] = useState(false);
  const [limit, setLimit] = useState(props.pageSize);
  const addBtnRef = useRef<HTMLButtonElement | null>(null);
  const visibleTasks = props.tasks.slice(0, limit);
  const closeAdd = () => {
    setAdding(false);
    addBtnRef.current?.focus();
  };
  const submitAdd = (title: string) => {
    setAdding(false);
    props.onCreateTask(props.column.id, title);
  };
  const showMore = () => setLimit((prev) => prev + props.pageSize);
  return {
    adding,
    setAdding,
    addBtnRef,
    visibleTasks,
    remaining: props.tasks.length - visibleTasks.length,
    closeAdd,
    submitAdd,
    showMore,
  };
}

function TaskColumn(props: TaskColumnProps) {
  const local = useColumnLocalState(props);
  const isOver = props.dropTarget?.status === props.column.id;
  const addAriaLabel = props.text.addTaskAriaLabel(props.column.label);

  return (
    <div
      data-tb-column={props.column.id}
      data-over={isOver ? "true" : undefined}
      onDragOver={(e) => {
        e.preventDefault();
        props.onDragOverColumn(props.column.id, null, e);
      }}
      onDrop={(e) => props.onDropColumn(props.column.id, e)}
      className={taskBoardColumnClass(props.variant, isOver)}
    >
      <ColumnHeader
        column={props.column}
        count={props.tasks.length}
        variant={props.variant}
        addAriaLabel={addAriaLabel}
        onStartAdd={() => local.setAdding(true)}
      />
      {local.adding ? (
        <InlineQuickAdd
          placeholder={props.text.newTaskPlaceholder}
          onSubmit={local.submitAdd}
          onCancel={local.closeAdd}
        />
      ) : null}
      <ColumnCardList
        props={props}
        visibleTasks={local.visibleTasks}
        adding={local.adding}
        isOver={isOver}
      />
      <ColumnFooterActions
        remaining={local.remaining}
        variant={props.variant}
        columnLabel={props.column.label}
        showMoreLabel={props.text.showMoreLabel(local.remaining)}
        addAriaLabel={addAriaLabel}
        addBtnRef={local.addBtnRef}
        onShowMore={local.showMore}
        onStartAdd={() => local.setAdding(true)}
      />
    </div>
  );
}
interface TaskCardProps {
  task: TaskItem;
  statusCol: TaskStatusColumn;
  variant: TaskBoardStyleVariant;
  compact: boolean;
  dragging: boolean;
  labelMap: ReadonlyMap<string, TaskLabelDef>;
  personMap: ReadonlyMap<string, TaskPerson>;
  text: TaskBoardTextLabels;
  onMountEl: (el: HTMLDivElement | null) => void;
  onOpen: (taskId: string) => void;
  onDragStart: (taskId: string, event: ReactDragEvent<HTMLDivElement>) => void;
  onDragEnd: () => void;
  onDragOverCard: (taskId: string, event: ReactDragEvent<HTMLDivElement>) => void;
}

function CardLabelRow({
  labelIds,
  labelMap,
  noLabelsText,
}: {
  labelIds: readonly string[];
  labelMap: ReadonlyMap<string, TaskLabelDef>;
  noLabelsText: string;
}) {
  const resolved = labelIds
    .map((id) => labelMap.get(id))
    .filter((item): item is TaskLabelDef => Boolean(item));
  if (resolved.length === 0) {
    return <span className="text-[11px] leading-4 text-muted-foreground">{noLabelsText}</span>;
  }
  const visible = resolved.slice(0, 3);
  const overflow = resolved.length - visible.length;
  return (
    <div className="flex min-w-0 items-center gap-2 overflow-hidden text-[11px] leading-4 text-muted-foreground">
      {visible.map((item) => (
        <span key={item.id} title={item.label} className="inline-flex min-w-0 items-center gap-1">
          <span
            aria-hidden="true"
            style={{ backgroundColor: item.color }}
            className="size-2 shrink-0 rounded-full"
          />
          <span className="truncate">{item.label}</span>
        </span>
      ))}
      {overflow > 0 ? <span className="shrink-0 tabular-nums">+{overflow}</span> : null}
    </div>
  );
}

function CardCounters({ task, text }: { task: TaskItem; text: TaskBoardTextLabels }) {
  const due = formatDueBadge(task.dueIn, text);
  return (
    <div className="flex items-center gap-1.5 text-[11px] leading-4 text-muted-foreground tabular-nums">
      {due ? (
        <span className={dueBadgeClass(due.tone)}>
          <Clock aria-hidden="true" className="size-3 shrink-0" strokeWidth={1.6} />
          <span>{due.label}</span>
        </span>
      ) : null}
      {task.subtasks && task.subtasks.total > 0 ? (
        <span className="inline-flex items-center gap-1">
          <SubtaskProgressRing done={task.subtasks.done} total={task.subtasks.total} />
          <span>
            {task.subtasks.done}/{task.subtasks.total}
          </span>
        </span>
      ) : null}
      {task.pullRequest ? (
        <span className="inline-flex items-center gap-0.5">
          <GitPullRequest aria-hidden="true" className="size-3 shrink-0" strokeWidth={1.6} />
          <span>{task.pullRequest}</span>
        </span>
      ) : null}
    </div>
  );
}

interface CardBodyProps {
  task: TaskItem;
  statusCol: TaskStatusColumn;
  compact: boolean;
  labelMap: ReadonlyMap<string, TaskLabelDef>;
  person?: TaskPerson;
  text: TaskBoardTextLabels;
}

function CleanCardBody({ task, statusCol, compact, labelMap, person, text }: CardBodyProps) {
  const metaLine = [
    task.key,
    task.estimate ? `${text.estimatePrefix} ${task.estimate}` : "",
    `${text.createdPrefix} ${task.created}`,
  ]
    .filter(Boolean)
    .join(" · ");

  return (
    <>
      <div className="flex items-start gap-2">
        <span className="mt-[3px] inline-flex size-[15px] shrink-0 items-center justify-center">
          <PriorityGlyph priority={task.priority} variant="clean" />
        </span>
        <span
          className={`line-clamp-2 min-w-0 flex-1 text-[13px] leading-5 font-medium text-foreground ${
            compact ? "" : "min-h-10"
          }`}
        >
          {task.title}
        </span>
      </div>
      {!compact ? (
        <div className="mt-1.5 flex flex-col gap-0.5 pl-6">
          <span
            title={metaLine}
            className="truncate text-[11px] leading-4 text-muted-foreground tabular-nums"
          >
            {metaLine}
          </span>
          <CardLabelRow
            labelIds={task.labels}
            labelMap={labelMap}
            noLabelsText={text.noLabelsText}
          />
        </div>
      ) : null}
      <div className="mt-2.5 flex items-center justify-between gap-2 pl-6">
        <span className="inline-flex min-w-0 items-center gap-1.5 text-[11px] leading-4 text-muted-foreground">
          <StatusGlyph icon={statusCol.icon} variant="clean" />
          <span className="truncate">{statusCol.label}</span>
        </span>
        <div className="flex shrink-0 items-center gap-2">
          <CardCounters task={task} text={text} />
          <TaskAvatar person={person} />
        </div>
      </div>
    </>
  );
}

function ClassicCardBody({ task, statusCol, compact, labelMap, person, text }: CardBodyProps) {
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <span className="text-[11px] font-medium text-muted-foreground tabular-nums">
          {task.key}
        </span>
        <TaskAvatar person={person} />
      </div>
      <div className="mt-1.5 flex items-start gap-1.5">
        <span className="mt-0.5">
          <StatusGlyph icon={statusCol.icon} variant="classic" />
        </span>
        <span className="line-clamp-3 min-w-0 flex-1 text-[13px] leading-5 font-medium text-foreground">
          {task.title}
        </span>
      </div>
      {!compact ? (
        <>
          <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
            <span className="inline-flex items-center gap-1 rounded-md border border-border px-1.5 py-0.5 text-[11px] text-muted-foreground">
              <PriorityGlyph priority={task.priority} variant="classic" />
              <span>{text.priorityNames[task.priority]}</span>
            </span>
            <CardCounters task={task} text={text} />
          </div>
          <div className="mt-2 flex items-center justify-between gap-2 text-[11px] text-muted-foreground">
            <CardLabelRow
              labelIds={task.labels}
              labelMap={labelMap}
              noLabelsText={text.noLabelsText}
            />
            <span className="shrink-0 tabular-nums">
              {text.createdPrefix} {task.created}
            </span>
          </div>
        </>
      ) : null}
    </>
  );
}

function TaskCard(props: TaskCardProps) {
  const { task, statusCol, variant, compact, dragging, labelMap, personMap, text, onMountEl } =
    props;
  const bodyProps: CardBodyProps = {
    task,
    statusCol,
    compact,
    labelMap,
    person: task.assignee ? personMap.get(task.assignee) : undefined,
    text,
  };

  return (
    <div
      ref={onMountEl}
      data-tb-card={task.key}
      data-dragging={dragging ? "true" : undefined}
      draggable
      onDragStart={(event) => props.onDragStart(task.id, event)}
      onDragEnd={props.onDragEnd}
      onDragOver={(event) => props.onDragOverCard(task.id, event)}
      className={taskBoardCardClass(variant, dragging, compact)}
    >
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={`${task.key} ${task.title}`}
        onClick={() => props.onOpen(task.id)}
        onKeyDown={(event: ReactKeyboardEvent<HTMLButtonElement>) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          props.onOpen(task.id);
        }}
        className="absolute inset-0 z-10 cursor-pointer appearance-none rounded-[inherit] border-0 bg-transparent p-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-offset-2 focus-visible:outline-ring"
      />
      {variant === "classic" ? (
        <ClassicCardBody {...bodyProps} />
      ) : (
        <CleanCardBody {...bodyProps} />
      )}
    </div>
  );
}
const pillClass = (active: boolean, variant: TaskBoardStyleVariant) =>
  `inline-flex cursor-pointer items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors duration-(--ui-duration-fast) motion-reduce:transition-none [@media(pointer:coarse)]:py-2 ${
    variant === "classic"
      ? active
        ? "border border-signal bg-info-soft text-info"
        : "border border-border bg-card text-muted-foreground hover:text-foreground"
      : active
        ? "bg-secondary text-foreground shadow-[0_0_0_0.5px_var(--ui-border-strong)]"
        : "bg-secondary/40 text-muted-foreground hover:bg-secondary/75 hover:text-foreground"
  }`;

function StatusRadioGroup({
  value,
  statuses,
  variant,
  label,
  onChange,
}: {
  value: string;
  statuses: readonly TaskStatusColumn[];
  variant: TaskBoardStyleVariant;
  label: string;
  onChange: (status: string) => void;
}) {
  const groupId = useId();
  return (
    <fieldset aria-label={label} className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
      {statuses.map((col) => (
        <label key={col.id} className={pillClass(value === col.id, variant)}>
          <input
            type="radio"
            name={`tb-status-${groupId}`}
            value={col.id}
            checked={value === col.id}
            onChange={() => onChange(col.id)}
            className="peer sr-only"
          />
          <StatusGlyph icon={col.icon} variant={variant} />
          <span>{col.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

function PriorityRadioGroup({
  value,
  variant,
  text,
  onChange,
}: {
  value: TaskPriorityLevel;
  variant: TaskBoardStyleVariant;
  text: TaskBoardTextLabels;
  onChange: (priority: TaskPriorityLevel) => void;
}) {
  const groupId = useId();
  return (
    <fieldset aria-label={text.propPriority} className="m-0 flex flex-wrap gap-1.5 border-0 p-0">
      {PRIORITY_LEVELS.map((level) => (
        <label key={level} className={pillClass(value === level, variant)}>
          <input
            type="radio"
            name={`tb-prio-${groupId}`}
            value={level}
            checked={value === level}
            onChange={() => onChange(level)}
            className="peer sr-only"
          />
          <PriorityGlyph priority={level} variant={variant} />
          <span>{text.priorityNames[level]}</span>
        </label>
      ))}
    </fieldset>
  );
}

function PanelLabelRow({
  selected,
  labels,
  variant,
  title,
  rowLayout,
  onToggle,
}: {
  selected: readonly string[];
  labels: readonly TaskLabelDef[];
  variant: TaskBoardStyleVariant;
  title: string;
  rowLayout: string;
  onToggle: (id: string) => void;
}) {
  if (labels.length === 0) return null;
  return (
    <div className={rowLayout}>
      <dt className="pt-1 text-xs text-muted-foreground">{title}</dt>
      <dd className="m-0 flex flex-wrap gap-1.5">
        {labels.map((item) => {
          const active = selected.includes(item.id);
          return (
            <button
              key={item.id}
              type="button"
              aria-pressed={active}
              onClick={() => onToggle(item.id)}
              className={`border-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring ${pillClass(active, variant)}`}
            >
              <span
                aria-hidden="true"
                style={{ backgroundColor: item.color }}
                className="size-2 rounded-full"
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </dd>
    </div>
  );
}

function PanelAssigneeRow({
  assignee,
  people,
  variant,
  title,
  rowLayout,
  onSelect,
}: {
  assignee?: string;
  people: readonly TaskPerson[];
  variant: TaskBoardStyleVariant;
  title: string;
  rowLayout: string;
  onSelect: (personId?: string) => void;
}) {
  if (people.length === 0) return null;
  return (
    <div className={rowLayout}>
      <dt className="pt-1 text-xs text-muted-foreground">{title}</dt>
      <dd className="m-0 flex flex-wrap gap-1.5">
        {people.map((person) => {
          const active = assignee === person.id;
          return (
            <button
              key={person.id}
              type="button"
              aria-pressed={active}
              onClick={() => onSelect(active ? undefined : person.id)}
              className={`border-0 outline-none focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring ${pillClass(active, variant)}`}
            >
              <TaskAvatar person={person} size="xs" />
              <span>{person.name}</span>
            </button>
          );
        })}
      </dd>
    </div>
  );
}

interface PanelPropertiesProps {
  task: TaskItem;
  statuses: readonly TaskStatusColumn[];
  labels: readonly TaskLabelDef[];
  people: readonly TaskPerson[];
  variant: TaskBoardStyleVariant;
  text: TaskBoardTextLabels;
  onUpdate: (patch: Partial<TaskItem>) => void;
}

function PropertyRow({
  label,
  rowLayout,
  children,
}: {
  label: string;
  rowLayout: string;
  children: ReactNode;
}) {
  return (
    <div className={rowLayout}>
      <dt className="pt-1 text-xs text-muted-foreground">{label}</dt>
      <dd className="m-0">{children}</dd>
    </div>
  );
}

function PanelProperties(props: PanelPropertiesProps) {
  const { task, statuses, labels, people, variant, text, onUpdate } = props;
  const rowLayout =
    variant === "classic"
      ? "flex flex-col gap-1.5"
      : "grid grid-cols-[64px_minmax(0,1fr)] items-start gap-2";
  const toggleLabel = (id: string) =>
    onUpdate({
      labels: task.labels.includes(id)
        ? task.labels.filter((item) => item !== id)
        : [...task.labels, id],
    });

  return (
    <dl className="m-0 flex flex-col gap-4">
      <PropertyRow label={text.propStatus} rowLayout={rowLayout}>
        <StatusRadioGroup
          value={task.status}
          statuses={statuses}
          variant={variant}
          label={text.propStatus}
          onChange={(status) => onUpdate({ status })}
        />
      </PropertyRow>
      <PropertyRow label={text.propPriority} rowLayout={rowLayout}>
        <PriorityRadioGroup
          value={task.priority}
          variant={variant}
          text={text}
          onChange={(priority) => onUpdate({ priority })}
        />
      </PropertyRow>
      <PanelLabelRow
        selected={task.labels}
        labels={labels}
        variant={variant}
        title={text.propLabels}
        rowLayout={rowLayout}
        onToggle={toggleLabel}
      />
      <PanelAssigneeRow
        assignee={task.assignee}
        people={people}
        variant={variant}
        title={text.propAssignee}
        rowLayout={rowLayout}
        onSelect={(assignee) => onUpdate({ assignee })}
      />
    </dl>
  );
}
interface TaskDetailPanelProps {
  task: TaskItem;
  statuses: readonly TaskStatusColumn[];
  labels: readonly TaskLabelDef[];
  people: readonly TaskPerson[];
  variant: TaskBoardStyleVariant;
  text: TaskBoardTextLabels;
  onUpdate: (patch: Partial<TaskItem>) => void;
  onDelete: () => void;
  onClose: () => void;
}

function PanelHeader({
  taskKey,
  closeLabel,
  closeBtnRef,
  onClose,
}: {
  taskKey: string;
  closeLabel: string;
  closeBtnRef: RefObject<HTMLButtonElement | null>;
  onClose: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
      <span className="font-mono text-xs font-medium text-muted-foreground tabular-nums">
        {taskKey}
      </span>
      <button
        ref={closeBtnRef}
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="inline-flex size-7 cursor-pointer appearance-none items-center justify-center rounded-md border-0 bg-transparent text-muted-foreground transition-colors outline-none hover:bg-secondary hover:text-foreground focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <X aria-hidden="true" className="size-4" strokeWidth={1.7} />
      </button>
    </div>
  );
}

function PanelFooter({
  createdText,
  deleteLabel,
  onDelete,
}: {
  createdText: string;
  deleteLabel: string;
  onDelete: () => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 border-t border-border px-4 py-3">
      <span className="text-xs text-muted-foreground tabular-nums">{createdText}</span>
      <button
        type="button"
        onClick={onDelete}
        className="inline-flex cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-transparent px-2.5 py-1.5 text-xs font-medium text-destructive transition-colors outline-none hover:bg-destructive-soft focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
      >
        <Trash2 aria-hidden="true" className="size-3.5" strokeWidth={1.7} />
        <span>{deleteLabel}</span>
      </button>
    </div>
  );
}

function PanelTitleInput({
  title,
  ariaLabel,
  variant,
  onChange,
}: {
  title: string;
  ariaLabel: string;
  variant: TaskBoardStyleVariant;
  onChange: (next: string) => void;
}) {
  return (
    <textarea
      aria-label={ariaLabel}
      rows={2}
      value={title}
      onChange={(event) => onChange(event.target.value)}
      className={`box-border w-full resize-none rounded-lg border-0 bg-transparent p-1 text-foreground outline-none focus-visible:bg-secondary/40 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring ${
        variant === "classic"
          ? "text-[17px] leading-6 font-semibold"
          : "text-xl leading-7 font-medium tracking-[-0.015em]"
      }`}
    />
  );
}

function PanelDialogBody(props: TaskDetailPanelProps) {
  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto p-4">
      <PanelTitleInput
        title={props.task.title}
        ariaLabel={props.text.panelTitleAriaLabel}
        variant={props.variant}
        onChange={(title) => props.onUpdate({ title })}
      />
      <PanelProperties
        task={props.task}
        statuses={props.statuses}
        labels={props.labels}
        people={props.people}
        variant={props.variant}
        text={props.text}
        onUpdate={props.onUpdate}
      />
    </div>
  );
}

function TaskDetailPanel(props: TaskDetailPanelProps) {
  const { task, text, onDelete, onClose } = props;
  const reducedMotion = useReducedMotion();
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    closeBtnRef.current?.focus();
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div className="absolute inset-0 z-(--ui-z-overlay) flex justify-end">
      <button
        type="button"
        aria-label={text.panelCloseLabel}
        onClick={onClose}
        className="absolute inset-0 cursor-default appearance-none border-0 bg-foreground/15 p-0"
      />
      <motion.dialog
        open
        aria-modal="true"
        aria-label={`${task.key} ${task.title}`}
        initial={reducedMotion ? false : { x: 24, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        transition={reducedMotion ? { duration: 0 } : { duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
        className="relative z-10 m-2 ml-auto flex h-[calc(100%-16px)] w-[min(360px,calc(100%-16px))] flex-col overflow-hidden rounded-xl border-0 bg-card p-0 text-foreground shadow-[0_0_0_0.5px_var(--ui-border),0_12px_32px_-8px_rgba(0,0,0,0.18)]"
      >
        <PanelHeader
          taskKey={task.key}
          closeLabel={text.panelCloseLabel}
          closeBtnRef={closeBtnRef}
          onClose={onClose}
        />
        <PanelDialogBody {...props} />
        <PanelFooter
          createdText={`${text.createdPrefix} ${task.created}`}
          deleteLabel={text.deleteTaskAction}
          onDelete={onDelete}
        />
      </motion.dialog>
    </div>
  );
}
const EMPTY_TASKS: readonly TaskItem[] = [];
const EMPTY_LABELS: readonly TaskLabelDef[] = [];
const EMPTY_PEOPLE: readonly TaskPerson[] = [];
const DEFAULT_PATH: readonly string[] = ["工作区", "看板"];

const resolveBoardMeta = <TSource,>(
  props: TaskBoardProps<TSource>,
  adapted: TaskBoardData | undefined,
) => ({
  variant: props.variant ?? "clean",
  pageSize: props.pageSize ?? 50,
  path: props.path ?? adapted?.path ?? DEFAULT_PATH,
  statuses: props.statuses ?? adapted?.statuses ?? DEFAULT_STATUS_COLUMNS,
});

const resolveBoardCollections = <TSource,>(
  props: TaskBoardProps<TSource>,
  adapted: TaskBoardData | undefined,
) => ({
  labels: props.labels ?? adapted?.labels ?? EMPTY_LABELS,
  people: props.people ?? adapted?.people ?? EMPTY_PEOPLE,
  initialTasks: props.tasks ?? adapted?.tasks ?? EMPTY_TASKS,
});

function useTaskBoardDrag(
  commitTasks: (updater: (prev: readonly TaskItem[]) => TaskItem[]) => void,
) {
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dropTarget, setDropTarget] = useState<{ status: string; beforeId: string | null } | null>(
    null,
  );

  const onDragStart = useCallback((taskId: string, event: ReactDragEvent<HTMLDivElement>) => {
    setDraggingId(taskId);
    try {
      event.dataTransfer.setData("text/plain", taskId);
      event.dataTransfer.effectAllowed = "move";
    } catch {
      // 忽略合成拖拽事件无 dataTransfer 的场景
    }
  }, []);

  const onDragOverColumn = useCallback(
    (status: string, beforeId: string | null, event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      setDropTarget((prev) =>
        prev?.status === status && prev.beforeId === beforeId ? prev : { status, beforeId },
      );
    },
    [],
  );

  const onDropColumn = useCallback(
    (status: string, event: ReactDragEvent<HTMLDivElement>) => {
      event.preventDefault();
      const droppedId = draggingId ?? event.dataTransfer?.getData("text/plain") ?? null;
      const beforeId = dropTarget?.status === status ? dropTarget.beforeId : null;
      setDraggingId(null);
      setDropTarget(null);
      if (!droppedId) return;
      commitTasks((prev) => moveTaskToColumn(prev, droppedId, status, beforeId));
    },
    [commitTasks, draggingId, dropTarget],
  );

  const onDragEnd = useCallback(() => {
    setDraggingId(null);
    setDropTarget(null);
  }, []);

  return { draggingId, dropTarget, onDragStart, onDragOverColumn, onDropColumn, onDragEnd };
}

const focusCardById = (cardRefs: MutableRefObject<Map<string, HTMLDivElement>>, id?: string) => {
  if (!id) return;
  window.requestAnimationFrame(() => {
    cardRefs.current.get(id)?.querySelector("button")?.focus();
  });
};

const createDraftTask = (prev: readonly TaskItem[], statusId: string, title: string): TaskItem => ({
  id: `task-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
  key: generateNextTaskKey(prev),
  title,
  status: statusId,
  priority: 0,
  labels: [],
  created: "今天",
});

function useTaskBoardMutations(
  tasks: readonly TaskItem[],
  commitTasks: (updater: (prev: readonly TaskItem[]) => TaskItem[]) => void,
  cardRefs: MutableRefObject<Map<string, HTMLDivElement>>,
  activeTaskId: string | null,
  setActiveTaskId: (id: string | null) => void,
) {
  const createTask = useCallback(
    (statusId: string, title: string) => {
      let createdId = "";
      commitTasks((prev) => {
        const draft = createDraftTask(prev, statusId, title);
        createdId = draft.id;
        return [draft, ...prev];
      });
      focusCardById(cardRefs, createdId);
    },
    [cardRefs, commitTasks],
  );
  const updateTask = useCallback(
    (taskId: string, patch: Partial<TaskItem>) => {
      commitTasks((prev) =>
        prev.map((item) => (item.id === taskId ? { ...item, ...patch } : item)),
      );
    },
    [commitTasks],
  );
  const deleteTask = useCallback(
    (taskId: string) => {
      const idx = tasks.findIndex((item) => item.id === taskId);
      setActiveTaskId(null);
      commitTasks((prev) => prev.filter((item) => item.id !== taskId));
      focusCardById(cardRefs, tasks[idx + 1]?.id ?? tasks[idx - 1]?.id);
    },
    [cardRefs, commitTasks, setActiveTaskId, tasks],
  );
  const closePanel = useCallback(() => {
    setActiveTaskId(null);
    focusCardById(cardRefs, activeTaskId ?? undefined);
  }, [activeTaskId, cardRefs, setActiveTaskId]);

  return { createTask, updateTask, deleteTask, closePanel };
}

function useTaskBoardFilters(
  tasks: readonly TaskItem[],
  labelMap: ReadonlyMap<string, TaskLabelDef>,
) {
  const [query, setQuery] = useState("");
  const [selectedLabels, setSelectedLabels] = useState<Set<string>>(() => new Set());
  const filteredTasks = useMemo(
    () => filterBoardTasks(tasks, query, selectedLabels, labelMap),
    [tasks, query, selectedLabels, labelMap],
  );
  const toggleLabel = useCallback((labelId: string) => {
    setSelectedLabels((prev) => {
      const next = new Set(prev);
      if (next.has(labelId)) next.delete(labelId);
      else next.add(labelId);
      return next;
    });
  }, []);
  const clearLabels = useCallback(() => setSelectedLabels(new Set()), []);
  const clearFilters = useCallback(() => {
    setQuery("");
    setSelectedLabels(new Set());
  }, []);
  const isFiltered = query.trim().length > 0 || selectedLabels.size > 0;
  return {
    query,
    selectedLabels,
    filteredTasks,
    isFiltered,
    setQuery,
    toggleLabel,
    clearLabels,
    clearFilters,
  };
}

function useCommittedTasks(
  initialTasks: readonly TaskItem[],
  onChange?: (tasks: TaskItem[]) => void,
) {
  const [tasks, setTasks] = useState<TaskItem[]>(() => [...initialTasks]);
  const onChangeRef = useRef(onChange);
  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);
  const commitTasks = useCallback((updater: (prev: readonly TaskItem[]) => TaskItem[]) => {
    setTasks((prev) => {
      const next = updater(prev);
      onChangeRef.current?.(next);
      return next;
    });
  }, []);
  return { tasks, commitTasks };
}

function useBoardPreferences(
  defaultCompact?: boolean,
  defaultFavorite?: boolean,
  onFavoriteChange?: (favorite: boolean) => void,
) {
  const [compact, setCompact] = useState(defaultCompact ?? false);
  const [favorite, setFavorite] = useState(defaultFavorite ?? false);
  const toggleFavorite = useCallback(() => {
    setFavorite((prev) => {
      const next = !prev;
      onFavoriteChange?.(next);
      return next;
    });
  }, [onFavoriteChange]);
  return { compact, favorite, setCompact, toggleFavorite };
}

function useTaskBoardState<TSource>(props: TaskBoardProps<TSource>) {
  const adapted = useAdaptedData<TaskBoardData, TSource>(props);
  const meta = resolveBoardMeta(props, adapted);
  const cols = resolveBoardCollections(props, adapted);
  const { tasks, commitTasks } = useCommittedTasks(cols.initialTasks, props.onChange);
  const prefs = useBoardPreferences(
    props.defaultCompact,
    props.defaultFavorite,
    props.onFavoriteChange,
  );
  const [activeTaskId, setActiveTaskId] = useState<string | null>(null);
  const cardRefs = useRef<Map<string, HTMLDivElement>>(new Map());
  const drag = useTaskBoardDrag(commitTasks);
  const text = useMemo(
    () => ({ ...DEFAULT_TASK_BOARD_TEXT, ...props.textLabels }),
    [props.textLabels],
  );
  const labelMap = useMemo(() => new Map(cols.labels.map((l) => [l.id, l])), [cols.labels]);
  const personMap = useMemo(() => new Map(cols.people.map((p) => [p.id, p])), [cols.people]);
  const filters = useTaskBoardFilters(tasks, labelMap);
  const mutations = useTaskBoardMutations(
    tasks,
    commitTasks,
    cardRefs,
    activeTaskId,
    setActiveTaskId,
  );
  const registerCardRef = useCallback((id: string, el: HTMLDivElement | null) => {
    if (el) cardRefs.current.set(id, el);
    else cardRefs.current.delete(id);
  }, []);

  return {
    ...meta,
    ...cols,
    ...prefs,
    ...filters,
    ...mutations,
    tasks,
    activeTask: activeTaskId ? tasks.find((item) => item.id === activeTaskId) : undefined,
    text,
    labelMap,
    personMap,
    drag,
    setActiveTaskId,
    registerCardRef,
  };
}
const pickSectionAttrs = (
  props: TaskBoardProps<unknown>,
): Omit<ComponentProps<"section">, "title" | "onChange"> => {
  const {
    data: _d,
    adapter: _a,
    status: _st,
    error: _e,
    onRetry: _r,
    loadingState: _ls,
    emptyState: _es,
    errorState: _ers,
    variant: _v,
    path: _p,
    statuses: _s,
    labels: _l,
    people: _pe,
    tasks: _t,
    defaultCompact: _dc,
    defaultFavorite: _df,
    pageSize: _ps,
    textLabels: _tl,
    onChange: _oc,
    onFavoriteChange: _ofc,
    className: _cn,
    ...rest
  } = props;
  return rest;
};

function BoardColumnsArea({ s }: { s: ReturnType<typeof useTaskBoardState> }) {
  if (s.filteredTasks.length === 0 && s.isFiltered) {
    return (
      <div className="flex min-h-[280px] flex-col items-center justify-center gap-2.5 p-6 text-center">
        <p className="m-0 text-xs text-muted-foreground">{s.text.emptyBoardLabel}</p>
        <button
          type="button"
          onClick={s.clearFilters}
          className="cursor-pointer appearance-none rounded-lg border-0 bg-secondary px-3 py-1.5 text-xs font-medium text-foreground transition-colors outline-none hover:bg-secondary/80 focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          {s.text.clearFilterLabel}
        </button>
      </div>
    );
  }

  return (
    <div className="flex gap-2.5 overflow-x-auto px-3 pb-3">
      {s.statuses.map((column) => (
        <TaskColumn
          key={column.id}
          column={column}
          tasks={s.filteredTasks.filter((task) => task.status === column.id)}
          variant={s.variant}
          compact={s.compact}
          pageSize={s.pageSize}
          draggingTaskId={s.drag.draggingId}
          dropTarget={s.drag.dropTarget}
          labelMap={s.labelMap}
          personMap={s.personMap}
          text={s.text}
          onRegisterCardRef={s.registerCardRef}
          onOpenTask={s.setActiveTaskId}
          onCreateTask={s.createTask}
          onDragStart={s.drag.onDragStart}
          onDragEnd={s.drag.onDragEnd}
          onDragOverColumn={s.drag.onDragOverColumn}
          onDropColumn={s.drag.onDropColumn}
        />
      ))}
    </div>
  );
}

function TaskBoardContent({ s }: { s: ReturnType<typeof useTaskBoardState> }) {
  return (
    <>
      <TaskBoardBar
        path={s.path}
        variant={s.variant}
        favorite={s.favorite}
        query={s.query}
        compact={s.compact}
        visibleCount={s.filteredTasks.length}
        totalCount={s.tasks.length}
        filtered={s.isFiltered}
        labels={s.labels}
        selectedLabels={s.selectedLabels}
        text={s.text}
        onToggleFavorite={s.toggleFavorite}
        onQueryChange={s.setQuery}
        onToggleLabel={s.toggleLabel}
        onClearLabels={s.clearLabels}
        onToggleCompact={() => s.setCompact((prev) => !prev)}
      />
      <BoardColumnsArea s={s} />
      {s.activeTask ? (
        <TaskDetailPanel
          task={s.activeTask}
          statuses={s.statuses}
          labels={s.labels}
          people={s.people}
          variant={s.variant}
          text={s.text}
          onUpdate={(patch) => s.updateTask(s.activeTask!.id, patch)}
          onDelete={() => s.deleteTask(s.activeTask!.id)}
          onClose={s.closePanel}
        />
      ) : null}
    </>
  );
}

export function TaskBoard<TSource = TaskBoardData>(props: TaskBoardProps<TSource>) {
  const s = useTaskBoardState(props);

  return (
    <section
      aria-label={s.text.regionLabel}
      data-compact={s.compact ? "true" : undefined}
      className={cn(taskBoardRootClass(s.variant), props.className)}
      {...pickSectionAttrs(props as TaskBoardProps<unknown>)}
    >
      <DataState
        status={resolveDataStatus(props.status, s.tasks.length === 0)}
        error={props.error}
        onRetry={props.onRetry}
        loadingState={props.loadingState}
        emptyState={props.emptyState}
        errorState={props.errorState}
        labels={s.text}
        skeletonRows={4}
        className="w-full"
      >
        <TaskBoardContent s={s} />
      </DataState>
    </section>
  );
}
