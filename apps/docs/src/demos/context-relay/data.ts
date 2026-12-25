import type { ContextRelayData, RelayHandoff, RelayTask } from "@matt-ui/motion";

export interface RelayDemoStage {
  id: string;
  label: string;
  data: ContextRelayData;
}

const REVIEW_TAG = {
  label: "评测",
  color: "var(--ui-commit-release)",
  bg: "color-mix(in srgb, var(--ui-palette-pink) 12%, transparent)",
} as const;

const COMPARE_TAG = {
  label: "对比",
  color: "var(--ui-commit-refactor)",
  bg: "color-mix(in srgb, var(--ui-palette-blue) 12%, transparent)",
} as const;

const BASE_TASKS: readonly RelayTask[] = [
  {
    id: "pricing-page",
    title: "梳理产品定价页方案",
    source: "pricing.catalog.example",
    sourceKind: "web",
    status: "working",
    assignee: "research-1",
    tags: [{ label: "定价" }],
    tokens: 18_000,
  },
  {
    id: "changelog-digest",
    title: "汇总版本更新日志要点",
    source: "changelog.workspace.example",
    sourceKind: "file",
    status: "queued",
    assignee: "research-1",
    tags: [{ label: "定价" }],
    tokens: 26_000,
  },
  {
    id: "reviews-summary",
    title: "整理 14 份用户评测汇总",
    source: "reviews.portal.example · 14 页",
    sourceKind: "reviews",
    status: "queued",
    assignee: "research-1",
    tags: [REVIEW_TAG],
    tokens: 31_000,
  },
  {
    id: "seat-comparison",
    title: "制作席位单价对比表",
    source: "seats-matrix.sheet.example",
    sourceKind: "table",
    status: "queued",
    assignee: "research-1",
    tags: [COMPARE_TAG],
    tokens: 22_000,
  },
  {
    id: "final-brief",
    title: "撰写汇总简报",
    source: "brief-outline.doc.example",
    sourceKind: "file",
    status: "queued",
    assignee: "research-1",
    tags: [{ label: "简报" }, { label: "交付" }],
    tokens: 19_000,
  },
];

const RELAY_HANDOFF: RelayHandoff = {
  id: "handoff-1-to-2",
  from: "research-1",
  to: "research-2",
  summary:
    "已完成产品定价页、版本更新日志与 14 份用户评测汇总抽取，关键档位与折扣规则已压缩归档，剩余 2 项对比与简报任务移交执行。",
  tokens: 3_100,
};

const withTasks = (
  patch: readonly { id: string; status: RelayTask["status"]; assignee: string }[],
): readonly RelayTask[] => {
  const map = new Map(patch.map((item) => [item.id, item]));
  return BASE_TASKS.map((task) => {
    const next = map.get(task.id);
    return next ? { ...task, status: next.status, assignee: next.assignee } : task;
  });
};

export const CONTEXT_RELAY_STAGES: readonly RelayDemoStage[] = [
  {
    id: "stage-start",
    label: "1. 初始执行",
    data: {
      instances: [
        {
          id: "research-1",
          name: "调研实例 #1",
          model: "长上下文模型",
          status: "working",
          activity: "正在阅读产品定价页的阶梯条款",
          contextUsed: 96_000,
          contextLimit: 200_000,
          lastNote: "已读取产品定价页基础档位",
        },
      ],
      tasks: BASE_TASKS,
    },
  },
  {
    id: "stage-mid",
    label: "2. 连续推进",
    data: {
      instances: [
        {
          id: "research-1",
          name: "调研实例 #1",
          model: "长上下文模型",
          status: "working",
          activity: "正在归纳用户评测中的高频反馈",
          contextUsed: 152_000,
          contextLimit: 200_000,
          lastNote: "已完成产品定价页与版本更新日志",
        },
      ],
      tasks: withTasks([
        { id: "pricing-page", status: "done", assignee: "research-1" },
        { id: "changelog-digest", status: "done", assignee: "research-1" },
        { id: "reviews-summary", status: "working", assignee: "research-1" },
      ]),
    },
  },
  {
    id: "stage-handoff",
    label: "3. 触发交接",
    data: {
      instances: [
        {
          id: "research-1",
          name: "调研实例 #1",
          model: "长上下文模型",
          status: "handing-off",
          activity: "上下文达到 87%，正在凝练 3.1k 交接摘要",
          contextUsed: 174_000,
          contextLimit: 200_000,
          lastNote: "前 3 项调研完成，准备唤醒调研实例 #2",
        },
      ],
      tasks: withTasks([
        { id: "pricing-page", status: "done", assignee: "research-1" },
        { id: "changelog-digest", status: "done", assignee: "research-1" },
        { id: "reviews-summary", status: "done", assignee: "research-1" },
      ]),
    },
  },
  {
    id: "stage-relayed",
    label: "4. 跨泳道接力",
    data: {
      instances: [
        {
          id: "research-1",
          name: "调研实例 #1",
          model: "长上下文模型",
          status: "retired",
          activity: "已交付摘要并退出调度",
          contextUsed: 174_000,
          contextLimit: 200_000,
          lastNote: "已向调研实例 #2 移交 2 项任务",
        },
        {
          id: "research-2",
          name: "调研实例 #2",
          model: "长上下文模型",
          status: "working",
          activity: "正在核对各档位席位单价对比",
          contextUsed: 25_000,
          contextLimit: 200_000,
          lastNote: "已载入 3.1k 交接摘要并接管队列",
        },
      ],
      tasks: withTasks([
        { id: "pricing-page", status: "done", assignee: "research-1" },
        { id: "changelog-digest", status: "done", assignee: "research-1" },
        { id: "reviews-summary", status: "done", assignee: "research-1" },
        { id: "seat-comparison", status: "working", assignee: "research-2" },
        { id: "final-brief", status: "queued", assignee: "research-2" },
      ]),
      handoffs: [RELAY_HANDOFF],
    },
  },
  {
    id: "stage-done",
    label: "5. 全部完成",
    data: {
      instances: [
        {
          id: "research-1",
          name: "调研实例 #1",
          model: "长上下文模型",
          status: "retired",
          activity: "已完成前置调研并退役",
          contextUsed: 174_000,
          contextLimit: 200_000,
          lastNote: "归档 3 项已完成任务",
        },
        {
          id: "research-2",
          name: "调研实例 #2",
          model: "长上下文模型",
          status: "done",
          activity: "已输出席位单价对比与汇总简报",
          contextUsed: 54_000,
          contextLimit: 200_000,
          lastNote: "全部 5 项调研任务已交付",
        },
      ],
      tasks: withTasks([
        { id: "pricing-page", status: "done", assignee: "research-1" },
        { id: "changelog-digest", status: "done", assignee: "research-1" },
        { id: "reviews-summary", status: "done", assignee: "research-1" },
        { id: "seat-comparison", status: "done", assignee: "research-2" },
        { id: "final-brief", status: "done", assignee: "research-2" },
      ]),
      handoffs: [RELAY_HANDOFF],
    },
  },
];

export const CONTEXT_RELAY_SAMPLE_DATA: ContextRelayData = CONTEXT_RELAY_STAGES[3]!.data;
