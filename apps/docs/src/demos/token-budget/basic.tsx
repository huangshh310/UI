"use client";

import { TokenBudget } from "@matt-ui/motion";
import { useState } from "react";
import { RESEARCH_BUDGET_DATA } from "./data";

export default function TokenBudgetBasic() {
  const [notice, setNotice] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[31.25rem] flex-col gap-2">
      <TokenBudget
        data={RESEARCH_BUDGET_DATA}
        title="研究代理 Token 预算"
        labels={{ action: "查看" }}
        onAction={() => setNotice("已打开研究代理单次运行 Token 预算策略")}
      />
      {notice ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {notice}
        </p>
      ) : null}
    </div>
  );
}
