"use client";

import { PlanVsActual, type PlanStep } from "@matt-ui/ui";
import { useEffect, useState } from "react";

type RecordedStep = PlanStep & { start: number; end: number; cost: number };

const history: RecordedStep[] = [
  { id: "brief", title: "阅读需求", plan: 20000, start: 0, end: 16000, planCost: 0.03, cost: 0.03 },
  {
    id: "copy",
    title: "起草文案",
    plan: 40000,
    deps: ["brief"],
    start: 17000,
    end: 69000,
    planCost: 0.18,
    cost: 0.23,
  },
  {
    id: "layout",
    title: "搭建页面布局",
    plan: 60000,
    deps: ["brief"],
    start: 17000,
    end: 102000,
    planCost: 0.33,
    cost: 0.47,
  },
  {
    id: "tests",
    title: "编写测试",
    plan: 30000,
    deps: ["copy"],
    start: 70000,
    end: 98000,
    planCost: 0.1,
    cost: 0.09,
  },
  {
    id: "payment",
    title: "接入支付",
    plan: 45000,
    deps: ["layout"],
    start: 103000,
    end: 141000,
    planCost: 0.16,
    cost: 0.14,
  },
  {
    id: "fix",
    title: "运行测试并修复",
    plan: 35000,
    deps: ["payment", "tests"],
    start: 142000,
    end: 184000,
    planCost: 0.18,
    cost: 0.22,
  },
  {
    id: "pr",
    title: "提交合并请求",
    plan: 15000,
    deps: ["fix"],
    start: 185000,
    end: 198000,
    planCost: 0.05,
    cost: 0.05,
  },
];

function snapshot(now: number): PlanStep[] {
  return history.map((step) => {
    if (now >= step.end) return step;
    const { start, end, cost, ...planned } = step;
    if (now < start) return planned;
    return { ...planned, start, cost: (cost * (now - start)) / (end - start) };
  });
}

export function PlanVsActualBasic() {
  const [elapsed, setElapsed] = useState(114000);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!media.matches && !document.hidden) setElapsed((time) => (time + 500) % 212000);
    }, 100);
    return () => window.clearInterval(timer);
  }, []);
  const now = Math.min(elapsed, 198000);
  return (
    <PlanVsActual className="max-w-[756px]" steps={snapshot(now)} now={now} task="上线定价页" />
  );
}
