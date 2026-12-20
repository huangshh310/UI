import type {
  CaseEventType,
  CaseMilestone,
  CaseModelItem,
  CaseNodeStatus,
  CaseTask,
} from "./case-model.types.js";

export type CaseNode = CaseTask | CaseMilestone;
export interface CaseEvent {
  type: CaseEventType;
  label: string;
}
export interface CaseRun {
  now: number;
  planned: Set<string>;
  started: Map<string, number>;
  done: Map<string, number>;
  events: CaseEvent[];
  next: number;
  closed: boolean;
}
export function caseEntries(node: CaseNode, file: CaseModelItem, run: CaseRun) {
  return (node.entry ?? []).filter(
    (id) => run.planned.has(id) || !file.tasks.some((t) => t.id === id && t.optional),
  );
}
export function caseStatus(node: CaseNode, run: CaseRun): CaseNodeStatus {
  if (!("kind" in node)) return run.done.has(node.id) ? "reached" : "unreached";
  if (run.done.has(node.id)) return "done";
  if (run.started.has(node.id)) return node.kind === "person" ? "awaiting" : "running";
  return node.optional && !run.planned.has(node.id) ? "optional" : "waiting";
}
function finish(run: CaseRun, id: string, type: CaseEventType, label: string) {
  run.done.set(id, run.now);
  run.events.push({ type, label });
}
function available(run: CaseRun, file: CaseModelItem, node: CaseNode) {
  return caseEntries(node, file, run).every((id) => run.done.has(id));
}
function advanceTask(run: CaseRun, file: CaseModelItem, task: CaseTask, automatic: boolean) {
  const { id, label } = task;
  if (run.done.has(id) || unplanned(task, run)) return;
  if (!run.started.has(id)) {
    if (!available(run, file, task)) return;
    run.started.set(id, run.now);
    run.events.push({ type: task.kind === "person" ? "awaiting" : "started", label });
  }
  if (task.kind === "person" && !automatic) {
    run.next = Math.min(run.next, run.now + 1000);
    return;
  }
  const stop = run.started.get(id)! + Math.max(0, task.takes ?? 2000);
  if (stop <= run.now) finish(run, id, "completed", label);
  else run.next = Math.min(run.next, stop, run.now + 1000);
}
function unplanned(task: CaseTask, run: CaseRun) {
  return task.optional && !run.planned.has(task.id);
}
function collectItems(run: CaseRun, file: CaseModelItem) {
  run.next = Infinity;
  for (const item of file.items ?? []) {
    if (run.done.has(item.id)) continue;
    if ((item.at ?? 0) <= run.now) finish(run, item.id, "arrived", item.label);
    else run.next = Math.min(run.next, item.at!);
  }
}
function settle(run: CaseRun, file: CaseModelItem, automatic: boolean) {
  collectItems(run, file);
  let previous;
  do {
    previous = run.done.size;
    for (const task of file.tasks) advanceTask(run, file, task, automatic);
    for (const m of file.milestones ?? [])
      if (!run.done.has(m.id) && available(run, file, m)) finish(run, m.id, "reached", m.label);
  } while (previous !== run.done.size);
  run.closed =
    file.tasks.every((t) => run.done.has(t.id) || unplanned(t, run)) &&
    (file.milestones ?? []).every((m) => run.done.has(m.id));
  return run;
}
export function openCase(file: CaseModelItem, automatic: boolean) {
  return settle(
    {
      now: 0,
      started: new Map(),
      planned: new Set(file.planned),
      done: new Map(),
      events: [],
      closed: false,
      next: Infinity,
    },
    file,
    automatic,
  );
}
export type CaseAction =
  { type: "tick" } | { type: "restart" } | { type: "approve" | "plan"; task: CaseTask };
export function updateCase(
  current: CaseRun,
  action: CaseAction,
  file: CaseModelItem,
  automatic: boolean,
) {
  if (action.type === "restart") return openCase(file, automatic);
  const run: CaseRun = {
    ...current,
    started: new Map(current.started),
    done: new Map(current.done),
    events: [],
  };
  if (action.type === "tick") run.now = current.next;
  if (action.type === "approve") finish(run, action.task.id, "approved", action.task.label);
  if (action.type === "plan") {
    run.planned = new Set(current.planned).add(action.task.id);
    for (const task of file.tasks) {
      if (!run.done.has(task.id) && task.entry?.includes(action.task.id))
        run.started.delete(task.id);
    }
    run.events.push({ type: "planned", label: action.task.label });
  }
  return settle(run, file, automatic);
}
