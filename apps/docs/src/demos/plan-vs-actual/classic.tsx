"use client";

import { PlanVsActual, type PlanStep } from "@matt-ui/ui";
import { FileCheck, FilePenLine, GitMerge, Send } from "lucide-react";

const steps: PlanStep[] = [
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

export function PlanVsActualClassic() {
  return (
    <PlanVsActual
      className="max-w-[756px]"
      surface="classic"
      task="发布说明"
      steps={steps}
      now={98000}
    />
  );
}
