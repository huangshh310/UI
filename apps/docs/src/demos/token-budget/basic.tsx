"use client";

import { TokenBudget, type BudgetModel, type BudgetRun } from "@matt-ui/motion";
import { useState } from "react";

const MODELS: readonly BudgetModel[] = [
  { id: "opus", name: "Opus 5.5" },
  { id: "gpt", name: "GPT-5" },
  { id: "gemini", name: "Gemini Pro" },
  { id: "haiku", name: "Haiku 5.5" },
];

const RUNS: readonly BudgetRun[] = [
  { id: "r01", tokens: 162_000, model: "gpt" },
  { id: "r02", tokens: 94_000, model: "haiku" },
  { id: "r03", tokens: 122_000, model: "haiku" },
  { id: "r04", tokens: 185_000, model: "opus" },
  { id: "r05", tokens: 148_000, model: "opus" },
  { id: "r06", tokens: 88_000, model: "haiku" },
  { id: "r07", tokens: 132_000, model: "haiku" },
  { id: "r08", tokens: 210_000, model: "opus" },
  { id: "r09", tokens: 224_000, model: "opus" },
  { id: "r10", tokens: 308_000, model: "opus", label: "全仓深度研报" },
  { id: "r11", tokens: 174_000, model: "gpt" },
  { id: "r12", tokens: 196_000, model: "opus" },
  { id: "r13", tokens: 142_000, model: "haiku" },
  { id: "r14", tokens: 176_000, model: "gpt" },
  { id: "r15", tokens: 164_000, model: "gpt" },
  { id: "r16", tokens: 152_000, model: "gpt" },
  { id: "r17", tokens: 215_000, model: "opus" },
  { id: "r18", tokens: 184_000, model: "opus" },
  { id: "r19", tokens: 158_000, model: "opus" },
  { id: "r20", tokens: 140_000, model: "haiku" },
  { id: "r21", tokens: 220_000, model: "opus" },
  { id: "r22", tokens: 168_000, model: "opus" },
  { id: "r23", tokens: 218_000, model: "opus" },
  { id: "r24", tokens: 162_000, model: "gpt" },
  { id: "r25", tokens: 146_000, model: "gpt" },
  { id: "r26", tokens: 188_000, model: "gpt" },
];

export function TokenBudgetBasic() {
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[31.25rem] flex-col gap-2">
      <TokenBudget
        actionLabel="查看"
        limit={250_000}
        models={MODELS}
        onAction={() => setNotice("已打开研究代理单次运行 Token 预算策略")}
        runs={RUNS}
        title="研究代理 Token 预算"
      />
      {notice ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
