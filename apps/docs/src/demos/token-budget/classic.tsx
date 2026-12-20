"use client";

import { TokenBudget } from "@matt-ui/motion";
import { CLASSIC_BUDGET_DATA } from "./data";

export default function TokenBudgetClassic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <TokenBudget data={CLASSIC_BUDGET_DATA} surface="classic" title="Classic 预算监控" />
    </div>
  );
}
