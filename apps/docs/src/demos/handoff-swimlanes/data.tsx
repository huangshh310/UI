"use client";

import type { HandoffSwimlanesData, SwimLane, SwimTask } from "@matt-ui/ui";
import { Rocket, Terminal } from "lucide-react";

export type DemoStage = "waiting" | "deploying" | "done" | "rejected";

const LANES: SwimLane[] = [
  {
    id: "you",
    name: "负责人",
    kind: "person",
    role: "流程审批",
    description: "发起发布任务，并在生产部署前完成最终人工确认。",
  },
  {
    id: "planner",
    name: "规划",
    kind: "agent",
    role: "拆解任务",
    tone: "blue",
    description: "分析需求依赖，拆分为代码修改与更新日志两条并行分支。",
  },
  {
    id: "coder",
    name: "开发",
    kind: "agent",
    role: "编写代码",
    tone: "violet",
    description: "在计费仓库中修复舍入逻辑，提交 PR 与回归单测。",
  },
  {
    id: "writer",
    name: "文档",
    kind: "agent",
    role: "更新日志",
    tone: "teal",
    description: "整理面向客户的账单修复说明与迁移摘要。",
  },
  {
    id: "reviewer",
    name: "评审",
    kind: "agent",
    role: "代码审查",
    tone: "green",
    description: "检查 PR 边界条件、单测覆盖与导出兼容性。",
  },
  {
    id: "deploy",
    name: "发布平台",
    kind: "tool",
    role: "生产部署",
    logo: <Rocket className="size-3.5" />,
    description: "执行生产构建、静态资源发布与健康检查。",
  },
];

const COMPLETED_PREFIX_TASKS: SwimTask[] = [
  { id: "start", lane: "you", kind: "start", title: "发起流程", status: "done", after: [] },
  {
    id: "split",
    lane: "planner",
    title: "拆分子任务",
    status: "done",
    duration: "18s",
    after: ["start"],
    detail: "拆分为计费代码修复与客户更新日志两条并行工作流。",
  },
  {
    id: "code",
    lane: "coder",
    title: "修复账单舍入",
    status: "done",
    duration: "2m 40s",
    after: ["split"],
    detail: "改为按整张账单统一舍入，提交 PR #482（3 个文件，含边界单测）。",
  },
  {
    id: "docs",
    lane: "writer",
    title: "起草更新日志",
    status: "done",
    duration: "42s",
    after: ["split"],
    detail: "撰写面向客户的账单精度修复说明并同步帮助中心草稿。",
  },
  {
    id: "review",
    lane: "reviewer",
    title: "审查 PR #482",
    status: "done",
    duration: "1m 12s",
    after: ["code"],
    detail: "所有单测与小数位舍入用例全部通过，无破坏性变更。",
  },
];

export function buildSwimlanesData(stage: DemoStage): HandoffSwimlanesData {
  const gateStatus = stage === "waiting" ? "waiting" : stage === "rejected" ? "failed" : "done";
  const shipStatus =
    stage === "done"
      ? "done"
      : stage === "deploying"
        ? "active"
        : stage === "rejected"
          ? "skipped"
          : "queued";

  return {
    lanes: LANES,
    tasks: [
      ...COMPLETED_PREFIX_TASKS,
      {
        id: "gate",
        lane: "you",
        kind: "gate",
        title: "批准生产部署",
        status: gateStatus,
        after: ["docs", "review"],
        detail: "PR #482 与更新日志均已就绪，批准后将触发生产环境发布。",
      },
      {
        id: "ship",
        lane: "deploy",
        title: "部署至生产",
        status: shipStatus,
        duration: stage === "done" ? "36s" : undefined,
        after: ["gate"],
        detail: "完成生产镜像构建、灰度切流与健康检查。",
      },
      {
        id: "end",
        lane: "you",
        kind: "end",
        title: "发布完成",
        status: stage === "done" ? "done" : "queued",
        after: ["ship"],
      },
    ],
  };
}

export const CLASSIC_SWIMLANES_DATA: HandoffSwimlanesData = {
  lanes: [
    { id: "lead", name: "值班研发", kind: "person", role: "应急指挥" },
    { id: "triage", name: "诊断", kind: "agent", role: "日志定位", tone: "blue" },
    { id: "patch", name: "修复", kind: "agent", role: "补丁生成", tone: "orange" },
    {
      id: "ci",
      name: "CI 流水线",
      kind: "tool",
      role: "集成回归",
      logo: <Terminal className="size-3.5" />,
    },
  ],
  tasks: [
    { id: "s", lane: "lead", kind: "start", title: "触发告警", status: "done", after: [] },
    {
      id: "diag",
      lane: "triage",
      title: "定位超时链路",
      status: "done",
      duration: "24s",
      after: ["s"],
      detail: "发现连接池在高并发下未释放空闲连接。",
    },
    {
      id: "fix1",
      lane: "patch",
      title: "调整连接池上限",
      status: "failed",
      duration: "31s",
      after: ["diag"],
      detail: "首次补丁触发只读副本连接数告警，已自动回滚。",
    },
    {
      id: "fix2",
      lane: "patch",
      title: "增加空闲回收策略",
      status: "done",
      duration: "45s",
      after: ["fix1"],
      detail: "补充 30s 空闲超时回收与连接泄漏单测。",
    },
    {
      id: "verify",
      lane: "ci",
      title: "运行压力回归",
      status: "active",
      after: ["fix2"],
      detail: "正在压测集群执行 5,000 QPS 连接复用验证。",
    },
    { id: "e", lane: "lead", kind: "end", title: "恢复完成", status: "queued", after: ["verify"] },
  ],
};

export interface WorkflowDagResponse {
  runName: string;
  tracks: { key: string; name: string; type: "person" | "agent" | "tool"; title: string }[];
  steps: {
    key: string;
    track: string;
    label: string;
    nodeType?: "start" | "task" | "gate" | "end";
    state: "queued" | "active" | "waiting" | "done" | "failed" | "skipped";
    deps?: string[];
    elapsed?: string;
    summary?: string;
  }[];
}

export const WORKFLOW_DAG_RESPONSE: WorkflowDagResponse = {
  runName: "Release v2.8 hotfix",
  tracks: [
    { key: "owner", name: "Owner", type: "person", title: "Approver" },
    { key: "dev", name: "Coder", type: "agent", title: "Patch" },
    { key: "qa", name: "Verifier", type: "agent", title: "Checks" },
  ],
  steps: [
    { key: "s0", track: "owner", nodeType: "start", label: "Start", state: "done", deps: [] },
    {
      key: "s1",
      track: "dev",
      label: "Fix rounding",
      state: "done",
      deps: ["s0"],
      elapsed: "1m 20s",
      summary: "Updated invoice subtotal calculation.",
    },
    {
      key: "s2",
      track: "qa",
      label: "Run E2E suite",
      state: "done",
      deps: ["s1"],
      elapsed: "48s",
      summary: "All 42 billing assertions passed.",
    },
    {
      key: "s3",
      track: "owner",
      nodeType: "gate",
      label: "Approve ship",
      state: "waiting",
      deps: ["s2"],
      summary: "Ready for production rollout.",
    },
  ],
};

export const toHandoffSwimlanesData = (res: WorkflowDagResponse): HandoffSwimlanesData => ({
  lanes: res.tracks.map((t) => ({ id: t.key, name: t.name, kind: t.type, role: t.title })),
  tasks: res.steps.map((s) => ({
    id: s.key,
    lane: s.track,
    title: s.label,
    kind: s.nodeType,
    status: s.state,
    after: s.deps,
    duration: s.elapsed,
    detail: s.summary,
  })),
});
