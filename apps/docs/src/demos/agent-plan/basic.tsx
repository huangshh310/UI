"use client";

import {
  AgentPlan,
  type AgentPlanData,
  type AgentPlanStatus,
  type PlanStep,
} from "@matt-ui/motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { INITIAL_PLAN_STEPS, PLAN_STEP_DURATIONS } from "./data";

function markStepDone(prev: PlanStep[], index: number, dur: string): PlanStep[] {
  return prev.map((s, idx) => {
    if (idx === index) return { ...s, status: "done", duration: dur, error: undefined };
    if (idx === index + 1) return { ...s, status: "running", error: undefined };
    return s;
  });
}

function markStepFailed(prev: PlanStep[], index: number): PlanStep[] {
  return prev.map((s, idx) =>
    idx === index
      ? {
          ...s,
          status: "failed",
          duration: "0.4s",
          error: "docs.write 权限令牌已过期，刷新凭证后可从此处重试",
        }
      : s,
  );
}

function scheduleSteps(
  list: PlanStep[],
  startIndex: number,
  failAt: number,
  setSteps: React.Dispatch<React.SetStateAction<PlanStep[]>>,
  setPhase: React.Dispatch<React.SetStateAction<AgentPlanStatus>>,
): number[] {
  const fast =
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stepDelay = fast ? 140 : 760;
  const ids: number[] = [];
  let offset = 0;
  for (let i = startIndex; i < list.length; i += 1) {
    offset += stepDelay;
    const isFail = i === failAt;
    const id = window.setTimeout(() => {
      if (isFail) {
        setSteps((prev) => markStepFailed(prev, i));
        setPhase("done");
        return;
      }
      setSteps((prev) =>
        markStepDone(prev, i, PLAN_STEP_DURATIONS[i % PLAN_STEP_DURATIONS.length]!),
      );
      if (i + 1 >= list.length) setPhase("done");
    }, offset);
    ids.push(id);
    if (isFail) break;
  }
  return ids;
}

function usePlanDemoController() {
  const [steps, setSteps] = useState<PlanStep[]>(INITIAL_PLAN_STEPS);
  const [phase, setPhase] = useState<AgentPlanStatus>("draft");
  const [note, setNote] = useState("");
  const timersRef = useRef<number[]>([]);
  const failedOnceRef = useRef(false);

  useEffect(() => () => timersRef.current.forEach((id) => window.clearTimeout(id)), []);

  const clear = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  const executeFrom = (list: PlanStep[], startIndex: number, allowFail: boolean) => {
    clear();
    setPhase("running");
    setNote("");
    setSteps(
      list.map((s, idx) =>
        idx < startIndex
          ? s
          : {
              ...s,
              status: idx === startIndex ? "running" : "pending",
              duration: undefined,
              error: undefined,
            },
      ),
    );
    const failAt = allowFail && list.length >= 4 && !failedOnceRef.current ? 3 : -1;
    if (failAt >= 0) failedOnceRef.current = true;
    timersRef.current = scheduleSteps(list, startIndex, failAt, setSteps, setPhase);
  };

  const reset = () => {
    clear();
    failedOnceRef.current = false;
    setSteps(INITIAL_PLAN_STEPS);
    setPhase("draft");
    setNote("");
  };

  return { steps, setSteps, phase, note, clear, setNote, executeFrom, reset };
}

export default function AgentPlanBasic() {
  const demo = usePlanDemoController();
  const data = useMemo<AgentPlanData>(
    () => ({ steps: demo.steps, estimate: "~2 分钟" }),
    [demo.steps],
  );

  return (
    <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-muted/35 p-4 sm:p-8">
      <AgentPlan
        title="准备 Q3 董事会汇报"
        data={data}
        phase={demo.phase}
        onStepsChange={demo.setSteps}
        onRun={(final) => demo.executeFrom(final, 0, true)}
        onCancel={() => {
          demo.clear();
          demo.setNote("已取消本次计划");
        }}
        onStepRetry={(id) => {
          const idx = demo.steps.findIndex((s) => s.id === id);
          if (idx >= 0) demo.executeFrom(demo.steps, idx, false);
        }}
      />
      {demo.phase !== "draft" || demo.note ? (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          {demo.note ? <span>{demo.note}</span> : null}
          <button
            type="button"
            onClick={demo.reset}
            className="cursor-pointer rounded-md border-0 bg-transparent px-2 py-1 text-xs font-medium text-foreground underline-offset-4 hover:underline"
          >
            返回草稿重审
          </button>
        </div>
      ) : null}
    </div>
  );
}
