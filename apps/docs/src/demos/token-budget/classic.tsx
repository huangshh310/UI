"use client";

import { TokenBudget, type BudgetModel, type BudgetRun } from "@matt-ui/motion";

const MODELS: readonly BudgetModel[] = [
  { id: "fast", name: "Flash" },
  { id: "pro", name: "Pro" },
];

const RUNS: readonly BudgetRun[] = [
  { id: "c1", tokens: 18_000, model: "fast", label: "批次 A" },
  { id: "c2", tokens: 32_000, model: "fast", label: "批次 B" },
  { id: "c3", tokens: 55_000, model: "pro", label: "批次 C" },
  { id: "c4", tokens: 24_000, model: "fast", label: "批次 D" },
  { id: "c5", tokens: 62_000, model: "pro", label: "批次 E" },
];

export function TokenBudgetClassic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <TokenBudget
        limit={50_000}
        models={MODELS}
        runs={RUNS}
        surface="classic"
        title="Classic 预算监控"
      />
    </div>
  );
}
