import type { WorkflowRun, WorkflowRunTimelineData } from "@matt-ui/motion";

export const TIMELINE_DAY_MS = 86_400_000;
export const TIMELINE_BASE_MS = Date.UTC(2026, 11, 16, 0, 0, 0);

export const TIMELINE_BASIC_RUNS: readonly WorkflowRun[] = [
  {
    id: "w1",
    label: "线索跟进 #418",
    subject: "华东企业版试用",
    phases: [
      {
        id: "p1",
        kind: "trigger",
        label: "表单提交",
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.2,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.35,
      },
      {
        id: "p2",
        kind: "lookup",
        label: "CRM 检索",
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.35,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.65,
      },
      {
        id: "p3",
        kind: "agent",
        label: "生成跟进函",
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.65,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.1,
      },
      {
        id: "p4",
        kind: "action",
        label: "发送邮件",
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.1,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.35,
      },
      {
        id: "p5",
        kind: "record",
        label: "回写 CRM",
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.35,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.55,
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
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.0,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.3,
      },
      {
        id: "q2",
        kind: "agent",
        label: "草拟报价单",
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.3,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.8,
      },
      {
        id: "q3",
        kind: "approval",
        label: "法务复核",
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.8,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 2.45,
        status: "waiting",
      },
    ],
  },
  {
    id: "w3",
    label: "月度账单巡检 #429",
    subject: "自动定时任务",
    upcoming: true,
    until: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 3.7,
    phases: [
      {
        id: "u1",
        kind: "wait",
        label: "计划触发",
        start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 2.9,
        end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 3.6,
        status: "waiting",
      },
    ],
  },
];

export const TIMELINE_BASIC_DATA: WorkflowRunTimelineData = {
  from: TIMELINE_BASE_MS,
  to: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 4,
  now: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 2.25,
  runs: TIMELINE_BASIC_RUNS,
};

export const TIMELINE_CLASSIC_DATA: WorkflowRunTimelineData = {
  from: TIMELINE_BASE_MS,
  to: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 4,
  now: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 2.1,
  runs: [
    {
      id: "c1",
      label: "告警自愈 #810",
      subject: "Redis 缓存击穿",
      phases: [
        {
          id: "a1",
          kind: "trigger",
          label: "告警触发",
          start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.4,
          end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.6,
        },
        {
          id: "a2",
          kind: "agent",
          label: "定位热点键",
          start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.6,
          end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.2,
        },
        {
          id: "a3",
          kind: "action",
          label: "下发限流",
          start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.2,
          end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.6,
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
          start: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.4,
          end: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 2.1,
        },
      ],
    },
  ],
};

export interface OrchestratorRunsResponse {
  range: { startMs: number; endMs: number; cursorMs: number };
  executions: {
    execId: string;
    title: string;
    owner: string;
    requiresReview?: boolean;
    stages: {
      stageId: string;
      category: "lookup" | "agent" | "approval" | "action";
      name: string;
      startedAt: number;
      endedAt: number;
      pending?: boolean;
    }[];
  }[];
}

export const ORCHESTRATOR_RUNS_RESPONSE: OrchestratorRunsResponse = {
  range: {
    startMs: TIMELINE_BASE_MS,
    endMs: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 4,
    cursorMs: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 2.15,
  },
  executions: [
    {
      execId: "exec-101",
      title: "Renewal #101",
      owner: "Northwind Corp",
      requiresReview: true,
      stages: [
        {
          stageId: "st-1",
          category: "lookup",
          name: "Fetch usage",
          startedAt: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 0.7,
          endedAt: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.1,
        },
        {
          stageId: "st-2",
          category: "agent",
          name: "Draft quote",
          startedAt: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.1,
          endedAt: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.7,
        },
        {
          stageId: "st-3",
          category: "approval",
          name: "Legal sign-off",
          startedAt: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 1.7,
          endedAt: TIMELINE_BASE_MS + TIMELINE_DAY_MS * 2.4,
          pending: true,
        },
      ],
    },
  ],
};

export const toWorkflowTimelineData = (res: OrchestratorRunsResponse): WorkflowRunTimelineData => ({
  from: res.range.startMs,
  to: res.range.endMs,
  now: res.range.cursorMs,
  runs: res.executions.map((ex) => ({
    id: ex.execId,
    label: ex.title,
    subject: ex.owner,
    needsYou: ex.requiresReview,
    phases: ex.stages.map((st) => ({
      id: st.stageId,
      kind: st.category,
      label: st.name,
      start: st.startedAt,
      end: st.endedAt,
      status: st.pending ? "waiting" : "done",
    })),
  })),
});
