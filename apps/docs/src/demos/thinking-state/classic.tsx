"use client";

import { ThinkingState, type ThinkingStep } from "@matt-ui/motion";

const STEPS: readonly ThinkingStep[] = [
  {
    id: "c1",
    label: "扫描关联工单与历史排查记录",
    sources: [
      { label: "工单 #4921", domain: "support.example.com", href: "https://example.com/t/4921" },
    ],
  },
  {
    id: "c2",
    label: "定位核心根因并拟定修复补丁",
  },
];

export function ThinkingStateClassic() {
  return (
    <div className="mx-auto w-full max-w-[36rem]">
      <ThinkingState
        collapseOnDone={false}
        doneLabel="已完成分析"
        stepMs={800}
        steps={STEPS}
        surface="classic"
      />
    </div>
  );
}
