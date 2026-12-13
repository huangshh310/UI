import { useEffect, useRef, useState } from "react";
import { appendStep, moveStep, removeStep, renameStep } from "./agent-plan.model.js";
import type { AgentPlanProps, AgentPlanStatus, PlanStep } from "./agent-plan.types.js";

export function useElapsedClock(active: boolean): number {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    if (!active) return;
    const startedAt = Date.now();
    const id = window.setInterval(() => setElapsed(Date.now() - startedAt), 100);
    return () => window.clearInterval(id);
  }, [active]);
  return active ? elapsed : 0;
}

export function usePlanState(props: AgentPlanProps) {
  const [innerSteps, setInnerSteps] = useState<PlanStep[]>(() => [...(props.defaultSteps ?? [])]);
  const [announcement, setAnnouncement] = useState("");
  const counterRef = useRef(1);
  const controlled = props.steps !== undefined;
  const steps: readonly PlanStep[] = controlled ? props.steps! : innerSteps;

  const commit = (next: PlanStep[], message?: string) => {
    if (!controlled) setInnerSteps(next);
    props.onChange?.(next);
    if (message) setAnnouncement(message);
  };

  const add = (title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return false;
    const id = `step-${Date.now()}-${counterRef.current++}`;
    commit(appendStep(steps, trimmed, id), `已添加步骤「${trimmed}」`);
    return true;
  };

  const rename = (id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    commit(renameStep(steps, id, trimmed), `已重命名为「${trimmed}」`);
  };

  const remove = (id: string) => {
    const found = steps.find((s) => s.id === id);
    commit(removeStep(steps, id), found ? `已删除步骤「${found.title}」` : undefined);
  };

  const move = (from: number, to: number) => {
    const target = steps[from];
    if (!target || from === to || to < 0 || to >= steps.length) return;
    commit(
      moveStep(steps, from, to),
      `已将「${target.title}」移至第 ${to + 1} / ${steps.length} 位`,
    );
  };

  const reorder = (next: PlanStep[]) => {
    if (!controlled) setInnerSteps(next);
    props.onChange?.(next);
  };

  return { steps, announcement, setAnnouncement, add, rename, remove, move, reorder };
}

function detectTransition(
  steps: readonly PlanStep[],
  prev: Map<string, string>,
  announce: (msg: string) => void,
) {
  for (const step of steps) {
    const cur = step.status ?? "pending";
    const before = prev.get(step.id);
    if (!before || before === cur) continue;
    if (cur === "done") announce(`已完成「${step.title}」`);
    else if (cur === "failed") announce(`步骤「${step.title}」执行失败`);
  }
}

export function useStatusAnnouncements(
  steps: readonly PlanStep[],
  status: AgentPlanStatus,
  announce: (msg: string) => void,
) {
  const prevRef = useRef<Map<string, string>>(new Map());
  useEffect(() => {
    if (status !== "draft") detectTransition(steps, prevRef.current, announce);
    const nextMap = new Map<string, string>();
    for (const step of steps) nextMap.set(step.id, step.status ?? "pending");
    prevRef.current = nextMap;
  }, [steps, status, announce]);
}
