"use client";

import { AgentTrail } from "@matt-ui/motion";
import { CHECKOUT_TRAIL_SAMPLE, FOLDED_SUBSTEPS_TRAIL } from "./data";

export default function AgentTrailClassicDemo() {
  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-wrap items-start justify-center gap-8 p-4">
      <div className="flex w-full max-w-[380px] flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">Classic 显式边框表面</span>
        <AgentTrail data={CHECKOUT_TRAIL_SAMPLE} surface="classic" />
      </div>
      <div className="flex w-full max-w-[380px] flex-col gap-2">
        <span className="text-xs font-medium text-muted-foreground">超 6 条子步骤自动折叠窗口</span>
        <AgentTrail data={FOLDED_SUBSTEPS_TRAIL} surface="classic" />
      </div>
    </div>
  );
}
