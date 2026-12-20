import { useEffect, useRef, useState } from "react";
import { appendStep, moveStep, removeStep, renameStep } from "./agent-plan.model.js";
import type { AgentPlanLabels, AgentPlanStatus, PlanStep } from "./agent-plan.types.js";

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

interface UsePlanStateOptions {
  sourceSteps: readonly PlanStep[];
  onStepsChange?: (steps: PlanStep[]) => void;
  labels: AgentPlanLabels;
}

export function usePlanState({ sourceSteps, onStepsChange, labels }: UsePlanStateOptions) {
  const [prevSource, setPrevSource] = useState<readonly PlanStep[]>(sourceSteps);
  const [innerSteps, setInnerSteps] = useState<PlanStep[]>(() => [...sourceSteps]);
  const [announcement, setAnnouncement] = useState("");
  const counterRef = useRef(1);

  if (sourceSteps !== prevSource) {
    setPrevSource(sourceSteps);
    setInnerSteps([...sourceSteps]);
  }

  const steps: readonly PlanStep[] = innerSteps;

  const commit = (next: PlanStep[], message?: string) => {
    setInnerSteps(next);
    onStepsChange?.(next);
    if (message) setAnnouncement(message);
  };

  const add = (title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return false;
    const id = `step-${Date.now()}-${counterRef.current++}`;
    commit(appendStep(steps, trimmed, id), labels.announcedAdded(trimmed));
    return true;
  };

  const rename = (id: string, title: string) => {
    const trimmed = title.trim();
    if (!trimmed) return;
    commit(renameStep(steps, id, trimmed), labels.announcedRenamed(trimmed));
  };

  const remove = (id: string) => {
    const found = steps.find((s) => s.id === id);
    commit(removeStep(steps, id), found ? labels.announcedRemoved(found.title) : undefined);
  };

  const move = (from: number, to: number) => {
    const target = steps[from];
    if (!target || from === to || to < 0 || to >= steps.length) return;
    commit(moveStep(steps, from, to), labels.announcedMoved(target.title, to + 1, steps.length));
  };

  const reorder = (next: PlanStep[]) => {
    setInnerSteps(next);
    onStepsChange?.(next);
  };

  return { steps, announcement, setAnnouncement, add, rename, remove, move, reorder };
}

function detectTransition(
  steps: readonly PlanStep[],
  prev: Map<string, string>,
  labels: AgentPlanLabels,
  announce: (msg: string) => void,
) {
  for (const step of steps) {
    const cur = step.status ?? "pending";
    const before = prev.get(step.id);
    if (!before || before === cur) continue;
    if (cur === "done") announce(labels.announcedDone(step.title));
    else if (cur === "failed") announce(labels.announcedFailed(step.title));
  }
}

export function useStatusAnnouncements(
  steps: readonly PlanStep[],
  phase: AgentPlanStatus,
  labels: AgentPlanLabels,
  announce: (msg: string) => void,
) {
  const prevRef = useRef<Map<string, string>>(new Map());
  useEffect(() => {
    if (phase !== "draft") detectTransition(steps, prevRef.current, labels, announce);
    const nextMap = new Map<string, string>();
    for (const step of steps) nextMap.set(step.id, step.status ?? "pending");
    prevRef.current = nextMap;
  }, [steps, phase, labels, announce]);
}
