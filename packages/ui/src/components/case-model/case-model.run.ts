import type { CaseFile, CaseTask, CaseMilestone } from "./case-model.types.js";

export type CaseNode = CaseTask | CaseMilestone;
export interface CaseRun {
  now: number;
  planned: Set<string>;
  started: Map<string, number>;
  done: Map<string, number>;
  message: string;
  next: number;
  closed: boolean;
}
export function caseEntries(node: CaseNode, file: CaseFile, run: CaseRun) {
  return (node.entry ?? []).filter(
    (id) => run.planned.has(id) || !file.tasks.some((t) => t.id === id && t.optional),
  );
}
export function caseStatus(node: CaseNode, run: CaseRun) {
  if (!("kind" in node)) return run.done.has(node.id) ? "已达成" : "未达成";
  if (run.done.has(node.id)) return "已完成";
  if (run.started.has(node.id)) return node.kind === "person" ? "待审批" : "进行中";
  return node.optional && !run.planned.has(node.id) ? "可选" : "等待中";
}
function finish(run: CaseRun, id: string, message: string) {
  run.done.set(id, run.now);
  run.message += message + "。";
}
function available(run: CaseRun, file: CaseFile, node: CaseNode) {
  return caseEntries(node, file, run).every((id) => run.done.has(id));
}
function advanceTask(run: CaseRun, file: CaseFile, task: CaseTask, automatic: boolean) {
  const { id, label } = task;
  if (run.done.has(id) || unplanned(task, run)) return;
  if (!run.started.has(id)) {
    if (!available(run, file, task)) return;
    run.started.set(id, run.now);
    run.message += label + (task.kind === "person" ? "待审批。" : "已开始。");
  }
  if (task.kind === "person" && !automatic) {
    run.next = Math.min(run.next, run.now + 1000);
    return;
  }
  const stop = run.started.get(id)! + Math.max(0, task.takes ?? 2000);
  if (stop <= run.now) finish(run, id, label + "已完成");
  else run.next = Math.min(run.next, stop, run.now + 1000);
}
function unplanned(task: CaseTask, run: CaseRun) {
  return task.optional && !run.planned.has(task.id);
}
function collectItems(run: CaseRun, file: CaseFile) {
  run.next = Infinity;
  for (const item of file.items ?? []) {
    if (run.done.has(item.id)) continue;
    if ((item.at ?? 0) <= run.now) finish(run, item.id, item.label + "已到达");
    else run.next = Math.min(run.next, item.at!);
  }
}
function settle(run: CaseRun, file: CaseFile, automatic: boolean) {
  collectItems(run, file);
  let previous;
  do {
    previous = run.done.size;
    for (const task of file.tasks) advanceTask(run, file, task, automatic);
    for (const m of file.milestones ?? [])
      if (!run.done.has(m.id) && available(run, file, m)) finish(run, m.id, m.label + "已达成");
  } while (previous !== run.done.size);
  run.closed =
    file.tasks.every((t) => run.done.has(t.id) || unplanned(t, run)) &&
    (file.milestones ?? []).every((m) => run.done.has(m.id));
  return run;
}
export function openCase(file: CaseFile, automatic: boolean) {
  return settle(
    {
      now: 0,
      started: new Map(),
      planned: new Set(file.planned),
      done: new Map(),
      message: "",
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
  file: CaseFile,
  automatic: boolean,
) {
  if (action.type === "restart") return openCase(file, automatic);
  const run = {
    ...current,
    started: new Map(current.started),
    done: new Map(current.done),
    message: "",
  };
  if (action.type === "tick") run.now = current.next;
  if (action.type === "approve") finish(run, action.task.id, action.task.label + "已批准");
  if (action.type === "plan") {
    run.planned = new Set(current.planned).add(action.task.id);
    for (const task of file.tasks) {
      if (!run.done.has(task.id) && task.entry?.includes(action.task.id))
        run.started.delete(task.id);
    }
    run.message = action.task.label + "已计划。";
  }
  return settle(run, file, automatic);
}
