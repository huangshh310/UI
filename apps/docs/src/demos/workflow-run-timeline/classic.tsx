"use client";

import { WorkflowRunTimeline, type WorkflowRun } from "@matt-ui/motion";

const DAY = 86_400_000;
const BASE = Date.UTC(2026, 11, 16, 0, 0, 0);

const RUNS: readonly WorkflowRun[] = [
  {
    id: "c1",
    label: "告警自愈 #810",
    subject: "Redis 缓存击穿",
    phases: [
      {
        id: "a1",
        kind: "trigger",
        label: "告警触发",
        start: BASE + DAY * 0.4,
        end: BASE + DAY * 0.6,
      },
      {
        id: "a2",
        kind: "agent",
        label: "定位热点键",
        start: BASE + DAY * 0.6,
        end: BASE + DAY * 1.2,
      },
      {
        id: "a3",
        kind: "action",
        label: "下发限流",
        start: BASE + DAY * 1.2,
        end: BASE + DAY * 1.6,
      },
    ],
  },
  {
    id: "c2",
    label: "合规抽检 #815",
    subject: "支付接口日志",
    failed: true,
    phases: [
      {
        id: "b1",
        kind: "lookup",
        label: "导出审计日志",
        start: BASE + DAY * 1.4,
        end: BASE + DAY * 2.1,
      },
    ],
  },
];

export function WorkflowRunTimelineClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <WorkflowRunTimeline
        from={BASE}
        now={BASE + DAY * 2.1}
        runs={RUNS}
        surface="classic"
        title="运维自动化轨道图"
        to={BASE + DAY * 4}
      />
    </div>
  );
}
