/**
 * PlanVsActual 示例数据。正式组件不内置任何步骤数据，这里的数据只服务于展示站示例。
 */
import type { PlanVsActualItem } from "@matt-ui/ui";
import { FileCheck, FilePenLine, GitMerge, Send } from "lucide-react";

export type RecordedStep = PlanVsActualItem & { start: number; end: number; cost: number };

const PRICING_PAGE_HISTORY: RecordedStep[] = [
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

/** 回放时间点上的步骤快照：未开始的步骤去掉实际时间，进行中的步骤按比例累计费用 */
export function snapshotPricingPage(now: number): PlanVsActualItem[] {
  return PRICING_PAGE_HISTORY.map((step) => {
    if (now >= step.end) return step;
    const { start, end, cost, ...planned } = step;
    if (now < start) return planned;
    return { ...planned, start, cost: (cost * (now - start)) / (end - start) };
  });
}

/** 发布流程：撰写摘要与核对版本并行，整项任务提前完成 */
export const RELEASE_NOTES_STEPS: PlanVsActualItem[] = [
  { id: "merge", title: "整理变更", icon: <GitMerge />, plan: 30000, start: 0, end: 24000 },
  {
    id: "draft",
    title: "撰写摘要",
    icon: <FilePenLine />,
    deps: ["merge"],
    plan: 60000,
    start: 24000,
    end: 78000,
  },
  {
    id: "review",
    title: "核对版本号",
    icon: <FileCheck />,
    deps: ["merge"],
    plan: 30000,
    start: 24000,
    end: 58000,
  },
  {
    id: "publish",
    title: "发送公告",
    icon: <Send />,
    deps: ["draft", "review"],
    plan: 30000,
    start: 78000,
    end: 98000,
  },
];

/** 任务调度后端返回的原始结构（秒级时间戳、snake_case 字段），用于 adapter 示例 */
export interface ReleaseJobResponse {
  job: string;
  elapsed_sec: number;
  stages: {
    stage_id: string;
    label: string;
    budget_sec: number;
    after?: string[];
    started_sec?: number;
    finished_sec?: number;
  }[];
}

export const RELEASE_JOB_RESPONSE: ReleaseJobResponse = {
  job: "Release notes",
  elapsed_sec: 62,
  stages: [
    {
      stage_id: "collect",
      label: "Collect changes",
      budget_sec: 20,
      started_sec: 0,
      finished_sec: 18,
    },
    {
      stage_id: "draft",
      label: "Draft summary",
      budget_sec: 30,
      after: ["collect"],
      started_sec: 18,
    },
    {
      stage_id: "verify",
      label: "Verify versions",
      budget_sec: 15,
      after: ["collect"],
      started_sec: 18,
      finished_sec: 41,
    },
    { stage_id: "publish", label: "Publish", budget_sec: 10, after: ["draft", "verify"] },
  ],
};

export const toPlanVsActual = (res: ReleaseJobResponse): PlanVsActualItem[] =>
  res.stages.map((stage) => ({
    id: stage.stage_id,
    title: stage.label,
    plan: stage.budget_sec * 1000,
    deps: stage.after,
    start: stage.started_sec === undefined ? undefined : stage.started_sec * 1000,
    end: stage.finished_sec === undefined ? undefined : stage.finished_sec * 1000,
  }));
