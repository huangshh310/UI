import type { AgentPlanData, PlanStep } from "@matt-ui/motion";

export const INITIAL_PLAN_STEPS: PlanStep[] = [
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

export const PLAN_STEP_DURATIONS = ["1.3s", "1.1s", "1.4s", "0.9s", "0.7s"];

export const INITIAL_PLAN_DATA: AgentPlanData = {
  steps: INITIAL_PLAN_STEPS,
  estimate: "~2 分钟",
};

export interface PlannerApiResponse {
  estimatedTime: string;
  stage: "draft" | "running" | "done";
  actions: {
    code: string;
    label: string;
    note?: string;
    command?: string;
    state?: "pending" | "running" | "done" | "failed";
    cost?: string;
  }[];
}

export const PLANNER_API_RESPONSE: PlannerApiResponse = {
  estimatedTime: "~90 秒",
  stage: "draft",
  actions: [
    {
      code: "p1",
      label: "检查生产日志错误趋势",
      note: "对比过去 24 小时 5xx 峰值",
      command: "sentry.query",
    },
    {
      code: "p2",
      label: "定位高频异常提交",
      note: "关联最近三次发布记录",
      command: "git.bisect",
    },
    {
      code: "p3",
      label: "生成回滚与验证清单",
      note: "包含灰度放量与健康检查命令",
      command: "runbook.draft",
    },
  ],
};

export const toAgentPlanData = (res: PlannerApiResponse): AgentPlanData => ({
  estimate: res.estimatedTime,
  phase: res.stage,
  steps: res.actions.map((action) => ({
    id: action.code,
    title: action.label,
    detail: action.note,
    tool: action.command,
    status: action.state,
    duration: action.cost,
  })),
});
