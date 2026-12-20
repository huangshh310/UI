"use client";

import { WorkflowRunTimeline, type WorkflowRun } from "@matt-ui/motion";
import { useEffect, useState } from "react";

const DAY = 86_400_000;
const BASE = Date.UTC(2026, 11, 16, 0, 0, 0);

const RUNS: readonly WorkflowRun[] = [
  {
    id: "w1",
    label: "线索跟进 #418",
    subject: "华东企业版试用",
    phases: [
      {
        id: "p1",
        kind: "trigger",
        label: "表单提交",
        start: BASE + DAY * 0.2,
        end: BASE + DAY * 0.35,
      },
      {
        id: "p2",
        kind: "lookup",
        label: "CRM 检索",
        start: BASE + DAY * 0.35,
        end: BASE + DAY * 0.65,
      },
      {
        id: "p3",
        kind: "agent",
        label: "生成跟进函",
        start: BASE + DAY * 0.65,
        end: BASE + DAY * 1.1,
      },
      {
        id: "p4",
        kind: "action",
        label: "发送邮件",
        start: BASE + DAY * 1.1,
        end: BASE + DAY * 1.35,
      },
      {
        id: "p5",
        kind: "record",
        label: "回写 CRM",
        start: BASE + DAY * 1.35,
        end: BASE + DAY * 1.55,
      },
    ],
  },
  {
    id: "w2",
    label: "合同续签审批 #422",
    subject: "星云科技年框",
    needsYou: true,
    phases: [
      {
        id: "q1",
        kind: "lookup",
        label: "拉取账单",
        start: BASE + DAY * 1.0,
        end: BASE + DAY * 1.3,
      },
      {
        id: "q2",
        kind: "agent",
        label: "草拟报价单",
        start: BASE + DAY * 1.3,
        end: BASE + DAY * 1.8,
      },
      {
        id: "q3",
        kind: "approval",
        label: "法务复核",
        start: BASE + DAY * 1.8,
        end: BASE + DAY * 2.45,
        status: "waiting",
      },
    ],
  },
  {
    id: "w3",
    label: "月度账单巡检 #429",
    subject: "自动定时任务",
    upcoming: true,
    until: BASE + DAY * 3.7,
    phases: [
      {
        id: "u1",
        kind: "wait",
        label: "计划触发",
        start: BASE + DAY * 2.9,
        end: BASE + DAY * 3.6,
        status: "waiting",
      },
    ],
  },
];

export function WorkflowRunTimelineBasic() {
  const [shiftDays, setShiftDays] = useState(0);
  const [nowOffset, setNowOffset] = useState(2.25);
  const [activeId, setActiveId] = useState<string | null>(null);
  const from = BASE + shiftDays * DAY;
  const to = from + DAY * 4;

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNowOffset((prev) => (prev >= 2.55 ? 2.05 : +(prev + 0.04).toFixed(2)));
    }, 1200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2">
      <WorkflowRunTimeline
        from={from}
        now={BASE + DAY * nowOffset}
        onOpen={(id: string) => setActiveId(id)}
        onShift={(dir: -1 | 1) => setShiftDays((d) => d + dir)}
        runs={RUNS}
        title="自动化工作流时间轴"
        to={to}
      />
      {activeId ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          当前聚焦工作流运行：{activeId}
        </p>
      ) : null}
    </div>
  );
}
