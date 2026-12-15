"use client";
/**
 * 示例：FlowBuilder 的完整演示——「Onboard new signups」自动化流程。
 * 点 Run test 后按阅读顺序逐步推进状态，Enterprise 路径整体跳过；Stop 中断并复位。
 */
import { FlowBuilder, type FlowStatusMap, type FlowStep } from "@matt-ui/ui";
import { useCallback, useEffect, useRef, useState } from "react";

const STEPS: FlowStep[] = [
  {
    id: "signup",
    kind: "trigger",
    title: "New signup",
    detail: "Signup form",
    icon: "form",
    note: "Someone signs up on the website",
  },
  {
    id: "research",
    kind: "agent",
    title: "Research the company",
    detail: "Claude · web search",
    note: "Reads their site, finds size and industry",
  },
  {
    id: "size",
    kind: "branch",
    title: "Company size",
    detail: "employees > 200",
    note: "Goes on as Enterprise or Self-serve",
    paths: [
      {
        id: "enterprise",
        label: "Enterprise",
        steps: [
          {
            id: "ping",
            kind: "action",
            title: "Tell sales",
            detail: "Slack · #new-accounts",
            icon: "slack",
            note: "Posts the company brief for sales",
          },
          {
            id: "deal",
            kind: "action",
            title: "Create deal",
            detail: "CRM · Inbound pipeline",
            icon: "database",
            note: "Adds a deal with the research attached",
          },
        ],
      },
      {
        id: "self",
        label: "Self-serve",
        steps: [
          {
            id: "welcome",
            kind: "action",
            title: "Send welcome email",
            detail: "Gmail · from Flo",
            icon: "mail",
            note: "A personal welcome, written from the research",
          },
          {
            id: "wait",
            kind: "wait",
            title: "Wait",
            detail: "2 days",
            icon: "wait",
            note: "Gives them time to look around",
          },
          {
            id: "tips",
            kind: "action",
            title: "Send tips email",
            detail: "Gmail · 3 quick wins",
            icon: "mail",
            note: "Three things worth trying first",
          },
        ],
      },
    ],
  },
];

/** 演示只在首次进入视口时自动播放；手动操作或减少动态效果优先。 */
function usePreviewRun(run: () => void) {
  const root = useRef<HTMLDivElement>(null);
  const started = useRef(false);
  useEffect(() => {
    const element = root.current;
    if (
      !element ||
      started.current ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    )
      return;
    let timer: number | undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        window.clearTimeout(timer);
        if (entry && entry.intersectionRatio >= 0.55) {
          timer = window.setTimeout(() => {
            observer.disconnect();
            if (!started.current) run();
            started.current = true;
          }, 1200);
        }
      },
      { threshold: 0.55 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      window.clearTimeout(timer);
    };
  }, [run]);
  const cancel = () => {
    started.current = true;
  };
  return {
    ref: root,
    onPointerDownCapture: cancel,
    onKeyDownCapture: cancel,
    onFocusCapture: cancel,
    onWheelCapture: cancel,
  };
}

/** 按编辑后的流程依次执行，每个分叉仅走最后一条路径。 */
function* previewSteps(steps: FlowStep[], state: FlowStatusMap): Generator<FlowStep> {
  for (const step of steps) {
    yield step;
    const chosen = step.paths?.at(-1);
    if (!chosen) continue;
    for (const path of step.paths ?? []) {
      if (path !== chosen) state[path.id] = "skipped";
    }
    yield* previewSteps(chosen.steps, state);
  }
}

export function FlowBuilderBasic() {
  const [steps, setSteps] = useState<FlowStep[]>(STEPS);
  const [status, setStatus] = useState<FlowStatusMap>();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const run = useCallback(() => {
    window.clearTimeout(timer.current);
    const state: FlowStatusMap = Object.create(null);
    const order = previewSteps(steps, state);
    function advance() {
      const next = order.next();
      if (!next.done) {
        const { id, kind } = next.value;
        state[id] = "running";
        const duration = kind === "agent" ? 1700 : kind === "wait" ? 1000 : 700;
        timer.current = window.setTimeout(() => {
          state[id] = "done";
          advance();
        }, duration);
      }
      setStatus({ ...state });
    }
    advance();
  }, [steps]);
  const preview = usePreviewRun(run);
  const stop = () => {
    window.clearTimeout(timer.current);
    setStatus(undefined);
  };
  return (
    <div className="mx-auto w-full max-w-[620px]" {...preview}>
      <FlowBuilder
        name="Onboard new signups"
        steps={steps}
        onStepsChange={(next) => {
          stop();
          setSteps(next);
        }}
        status={status}
        onRun={run}
        onStop={stop}
      />
    </div>
  );
}
