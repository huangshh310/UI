"use client";

import { ModelRouter, type ModelRouterData, type RouterPolicy } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { INITIAL_ROUTER_DATA } from "./data";

export default function ModelRouterBasic() {
  const [data, setData] = useState<ModelRouterData>(INITIAL_ROUTER_DATA);
  const [resetKey, setResetKey] = useState(0);

  const handleDeploy = async (next: RouterPolicy) => {
    await new Promise((resolve) => setTimeout(resolve, 650));
    setData((prev) => ({
      ...prev,
      live: next,
      version: (prev.version ?? 1) + 1,
    }));
  };

  const handleReset = () => {
    setData(INITIAL_ROUTER_DATA);
    setResetKey((k) => k + 1);
  };

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col gap-3 py-2">
      <ModelRouter key={resetKey} title="模型路由器" data={data} onDeploy={handleDeploy} />
      <div className="flex items-center justify-between gap-2 px-1 text-xs text-muted-foreground">
        <span>切换策略对比综合成本，调整回退规则并部署发布</span>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-surface px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw aria-hidden="true" className="size-3" />
          <span>重置演示</span>
        </button>
      </div>
    </div>
  );
}
