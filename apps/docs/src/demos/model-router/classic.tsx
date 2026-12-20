"use client";

import { ModelRouter, type ModelRouterData, type RouterPolicy } from "@matt-ui/ui";
import { useState } from "react";
import { INITIAL_CLASSIC_DATA } from "./data";

export default function ModelRouterClassic() {
  const [data, setData] = useState<ModelRouterData>(INITIAL_CLASSIC_DATA);

  const handleDeploy = async (next: RouterPolicy) => {
    await new Promise((resolve) => setTimeout(resolve, 500));
    setData((prev) => ({ ...prev, live: next, version: (prev.version ?? 1) + 1 }));
  };

  return (
    <div className="mx-auto flex w-full max-w-[480px] flex-col py-2">
      <ModelRouter surface="classic" title="模型路由器" data={data} onDeploy={handleDeploy} />
    </div>
  );
}
