"use client";

import { AgentPlan, type AgentPlanStatus, type PlanStep } from "@matt-ui/motion";
import { useEffect, useRef, useState } from "react";

const INITIAL_STEPS: PlanStep[] = [
  {
    id: "q3-arr",
    title: "拉取 Q3 营收与 ARR",
    detail: "月度营收、ARR 与净留存率",
    tool: "stripe.query",
  },
  {
    id: "launches",
    title: "汇总本季度产品发布",
    detail: "已上线项目与采用率",
    tool: "linear.search",
  },
  {
    id: "slides",
    title: "生成 KPI 演示文稿",
    detail: "在董事会模板中生成 6 张图表",
    tool: "slides.create",
  },
  {
    id: "memo",
    title: "起草董事会备忘录",
    detail: "一页汇总成果、风险与待决策项",
    tool: "docs.write",
  },
  { id: "review", title: "发送草稿给 Maya 审阅", tool: "gmail.draft" },
];

const DURATIONS = ["1.3s", "1.1s", "1.4s", "0.9s", "0.7s"];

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
  setStatus: React.Dispatch<React.SetStateAction<AgentPlanStatus>>,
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
        setStatus("done");
        return;
      }
      setSteps((prev) => markStepDone(prev, i, DURATIONS[i % DURATIONS.length]!));
      if (i + 1 >= list.length) setStatus("done");
    }, offset);
    ids.push(id);
    if (isFail) break;
  }
  return ids;
}

function usePlanDemoController() {
  const [steps, setSteps] = useState<PlanStep[]>(INITIAL_STEPS);
  const [status, setStatus] = useState<AgentPlanStatus>("draft");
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
    setStatus("running");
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
    timersRef.current = scheduleSteps(list, startIndex, failAt, setSteps, setStatus);
  };

  const reset = () => {
    clear();
    failedOnceRef.current = false;
    setSteps(INITIAL_STEPS);
    setStatus("draft");
    setNote("");
  };

  return { steps, setSteps, status, note, clear, setNote, executeFrom, reset };
}

export function AgentPlanBasic() {
  const demo = usePlanDemoController();

  return (
    <div className="flex w-full flex-col items-center gap-3 rounded-2xl bg-muted/35 p-4 sm:p-8">
      <AgentPlan
        title="准备 Q3 董事会汇报"
        estimate="~2 分钟"
        steps={demo.steps}
        status={demo.status}
        onChange={demo.setSteps}
        onRun={(final) => demo.executeFrom(final, 0, true)}
        onCancel={() => {
          demo.clear();
          demo.setNote("已取消本次计划");
        }}
        onRetry={(id) => {
          const idx = demo.steps.findIndex((s) => s.id === id);
          if (idx >= 0) demo.executeFrom(demo.steps, idx, false);
        }}
      />
      {demo.status !== "draft" || demo.note ? (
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
