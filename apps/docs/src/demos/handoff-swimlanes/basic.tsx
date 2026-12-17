"use client";

import { HandoffSwimlanes, type SwimLane, type SwimTask } from "@matt-ui/ui";
import { Rocket, RotateCcw } from "lucide-react";
import { useState } from "react";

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

type DemoStage = "waiting" | "deploying" | "done" | "rejected";

function buildTasks(stage: DemoStage): SwimTask[] {
  const gateStatus = stage === "waiting" ? "waiting" : stage === "rejected" ? "failed" : "done";
  const shipStatus =
    stage === "done"
      ? "done"
      : stage === "deploying"
        ? "active"
        : stage === "rejected"
          ? "skipped"
          : "queued";

  return [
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
  ];
}

export function HandoffSwimlanesBasic() {
  const [stage, setStage] = useState<DemoStage>("waiting");

  const handleApprove = () => {
    setStage("deploying");
    window.setTimeout(() => setStage("done"), 1100);
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <HandoffSwimlanes
        title="发布账单精度修复"
        lanes={LANES}
        tasks={buildTasks(stage)}
        onApprove={handleApprove}
        onReject={() => setStage("rejected")}
      />
      {stage !== "waiting" && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setStage("waiting")}
            className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 font-sans text-[12px] font-medium text-muted-foreground shadow-2xs ring-1 ring-border outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            <span>重置到待审批</span>
          </button>
        </div>
      )}
    </div>
  );
}
