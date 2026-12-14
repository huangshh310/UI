import type { DelegateAgent, DelegateTask, DelegateBoardProps } from "./delegate-board.types.js";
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
  selected?: Dispatch;
  pick: (task: DelegateTask, target: number) => void;
  cancel: () => void;
  assign: (task: DelegateTask, target: number) => void;
  now?: number;
  price: NonNullable<DelegateBoardProps["formatCost"]>;
  instructions: string;
  automatic: boolean;
}
export function groupTasks(
  agents: readonly DelegateAgent[],
  tasks: readonly DelegateTask[],
  local: ReadonlyMap<string, string | null>,
): BoardView {
  const lookup = new Map<string, Queue>();
  for (const agent of agents)
    lookup.set(agent.id, { agent, minutes: agent.current ?? 0, cost: 0, tasks: [] });
  const pile: DelegateTask[] = [];

  for (const task of tasks) {
    const id = local.has(task.id) ? local.get(task.id) : task.agentId;
    const queue = id == null ? undefined : lookup.get(id);
    if (!queue) {
      pile.push(task);
      continue;
    }
    if (queue.tasks.length || queue.agent.current === undefined) queue.minutes += task.estimate;
    queue.tasks.push(task);
  }
  return queueTotals([...lookup.values()], pile);
}
function queueTotals(queues: Queue[], pile: DelegateTask[]) {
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
export function busyUntil(now: number | undefined, minutes: number) {
  if (!minutes) return "Free";
  if (now === undefined) return "Busy · " + minutes + " min";
  const date = new Date(now + minutes * 60000);
  const nextDay = new Date(now).toDateString() !== date.toDateString();
  return (
    "Busy until " +
    date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
      weekday: nextDay ? "short" : undefined,
    })
  );
}
