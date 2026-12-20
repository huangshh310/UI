"use client";

import { TokenBudget, type BudgetModel, type BudgetRun } from "@matt-ui/motion";
import { useState } from "react";

const MODELS: readonly BudgetModel[] = [
  { id: "sonnet", name: "Sonnet 4.5" },
  { id: "haiku", name: "Haiku 4.5" },
  { id: "opus", name: "Opus 4.1" },
];

const RUNS: readonly BudgetRun[] = [
  { id: "r1", tokens: 42_000, model: "sonnet", label: "#101 需求拆解" },
  { id: "r2", tokens: 28_500, model: "haiku", label: "#102 单元测试" },
  { id: "r3", tokens: 64_200, model: "sonnet", label: "#103 架构评审" },
  { id: "r4", tokens: 96_800, model: "opus", label: "#104 全仓重构" },
  { id: "r5", tokens: 51_000, model: "sonnet", label: "#105 接口迁移" },
  { id: "r6", tokens: 84_500, model: "opus", label: "#106 故障根因" },
  { id: "r7", tokens: 31_200, model: "haiku", label: "#107 文档同步" },
  { id: "r8", tokens: 58_400, model: "sonnet", label: "#108 变更核验" },
];

export function TokenBudgetBasic() {
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[38rem] flex-col gap-2">
      <TokenBudget
        actionLabel="调整阈值"
        limit={75_000}
        models={MODELS}
        onAction={() => setNotice("已打开单次运行 Token 预算策略面板")}
        runs={RUNS}
        title="单次运行 Token 预算"
      />
      {notice ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
