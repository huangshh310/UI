import { DEFAULT_DATA_STATE_LABELS } from "@matt-ui/ui/data-state";
import type { DelegateAgent, DelegateBoardLabels, DelegateTask } from "./delegate-board.types.js";

const defaultCostFormatter = new Intl.NumberFormat(undefined, {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export const formatDelegateAmount = (amount: number): string => defaultCostFormatter.format(amount);

export const formatDelegateTime = (date: Date, { nextDay }: { nextDay: boolean }): string =>
  new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    weekday: nextDay ? "short" : undefined,
  }).format(date);

export const DEFAULT_DELEGATE_BOARD_LABELS: DelegateBoardLabels = {
  ...DEFAULT_DATA_STATE_LABELS,
  empty: "暂无智能体或任务",
  title: "任务分配",
  autoHint: "新任务自动派发给最早空闲的智能体",
  manualHint: "拖拽任务到目标智能体，或用键盘指派",
  readonlyHint: "当前为队列总览视图",
  autoToggle: "自动",
  unassigned: "待分配",
  allAssigned: "全部任务已分配",
  agents: "智能体队列",
  queueCost: (cost) => `队列预计 ${cost}`,
  ratePerMinute: (rate) => `${rate}/分钟`,
  estimateMinutes: (minutes) => `约 ${minutes} 分钟`,
  free: "空闲",
  busyMinutes: (minutes) => `忙碌 · ${minutes} 分钟`,
  busyUntil: (formattedTime) => `预计忙至 ${formattedTime}`,
  addedCost: (cost) => `· +${cost}`,
  unassignedTarget: "待分配区",
  assignedAnnouncement: (taskTitle, targetName) => `${taskTitle} 已指派至 ${targetName}`,
  pickedAnnouncement: (taskTitle) => `已拾取 ${taskTitle}，使用上下方向键选择智能体并按回车确认。`,
  cancelledAnnouncement: "已取消指派",
  instructions:
    "拖拽到智能体或按回车拾取，使用上下方向键选择目标并再次按回车确认，数字键可直接指派。",
};

export interface Queue {
  agent: DelegateAgent;
  minutes: number;
  tasks: DelegateTask[];
  cost: number;
}

export interface Dispatch {
  task: DelegateTask;
  target: number;
}

export interface BoardView {
  queues: Queue[];
  pile: DelegateTask[];
  cost: number;
  priced: boolean;
  auto?: Dispatch;
}

export interface BoardActions {
  interactive: boolean;
  selected?: Dispatch;
  pick: (task: DelegateTask, target: number) => void;
  cancel: () => void;
  assign: (task: DelegateTask, target: number) => void;
  now?: number;
  formatValue: (amount: number) => string;
  formatDate: (date: Date, options: { nextDay: boolean }) => string;
  labels: DelegateBoardLabels;
  instructions: string;
  automatic: boolean;
}

export function groupTasks(
  agents: readonly DelegateAgent[],
  tasks: readonly DelegateTask[],
): BoardView {
  const lookup = new Map<string, Queue>();
  for (const agent of agents) {
    lookup.set(agent.id, { agent, minutes: agent.current ?? 0, cost: 0, tasks: [] });
  }
  const pile: DelegateTask[] = [];

  for (const task of tasks) {
    const queue = task.agentId == null ? undefined : lookup.get(task.agentId);
    if (!queue) {
      pile.push(task);
      continue;
    }
    if (queue.tasks.length || queue.agent.current === undefined) queue.minutes += task.estimate;
    queue.tasks.push(task);
  }
  return queueTotals([...lookup.values()], pile);
}

function queueTotals(queues: Queue[], pile: DelegateTask[]): BoardView {
  let cost = 0;
  for (const queue of queues) {
    queue.cost = queue.minutes * (queue.agent.rate ?? 0);
    cost += queue.cost;
  }
  let first = 0;
  queues.forEach((queue, index) => {
    if (queue.minutes < queues[first]!.minutes) first = index;
  });
  const auto = pile[0] && queues.length ? { task: pile[0], target: first } : undefined;
  return { queues, pile, cost, priced: queues.some((q) => q.agent.rate !== undefined), auto };
}

export function busyUntil(
  now: number | undefined,
  minutes: number,
  labels: DelegateBoardLabels,
  formatDate: (date: Date, options: { nextDay: boolean }) => string,
): string {
  if (!minutes) return labels.free;
  if (now === undefined) return labels.busyMinutes(minutes);
  const date = new Date(now + minutes * 60000);
  const nextDay = new Date(now).toDateString() !== date.toDateString();
  return labels.busyUntil(formatDate(date, { nextDay }));
}
