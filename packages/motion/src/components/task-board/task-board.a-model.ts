import type {
  TaskBoardTextLabels,
  TaskItem,
  TaskLabelDef,
  TaskPriorityLevel,
  TaskStatusColumn,
} from "./task-board.types.js";

export const PRIORITY_LEVELS: readonly TaskPriorityLevel[] = [4, 3, 2, 1, 0];

export const DEFAULT_TASK_BOARD_TEXT: TaskBoardTextLabels = {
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

export const DEFAULT_STATUS_COLUMNS: readonly TaskStatusColumn[] = [
  { id: "todo", label: "待办", icon: "todo" },
  { id: "review", label: "评审中", icon: "review" },
  { id: "progress", label: "进行中", icon: "progress" },
  { id: "done", label: "已完成", icon: "done" },
];

export const formatColumnCount = (count: number): string => (count > 999 ? "999+" : String(count));

export const extractInitials = (name: string): string => {
  const chars = Array.from(name.trim());
  return chars[0] ? chars[0].toUpperCase() : "?";
};

export const sanitizeAvatarSrc = (src?: string): string | undefined => {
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

export const formatDueBadge = (
  dueIn: number | undefined,
  text: TaskBoardTextLabels,
): { label: string; tone: "normal" | "soon" | "late" } | undefined => {
  if (typeof dueIn !== "number" || !Number.isFinite(dueIn)) return undefined;
  if (dueIn < 0) return { label: text.dueLateLabel(Math.abs(dueIn)), tone: "late" };
  if (dueIn === 0) return { label: text.dueTodayLabel, tone: "soon" };
  if (dueIn <= 2) return { label: text.dueDaysLabel(dueIn), tone: "soon" };
  return { label: text.dueDaysLabel(dueIn), tone: "normal" };
};

export const filterBoardTasks = (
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

export const generateNextTaskKey = (tasks: readonly TaskItem[]): string => {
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

export const moveTaskToColumn = (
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
