"use client";

import { AiAgentCockpitBlock, type AiAgentCockpitData, type AiCockpitMode } from "@matt-ui/motion";
import { useState } from "react";
import { INITIAL_COCKPIT_DATA } from "./data";

export default function AiAgentCockpitBlockBasicDemo() {
  const [data, setData] = useState<AiAgentCockpitData>(INITIAL_COCKPIT_DATA);

  const handleRunPrompt = (prompt: string, mode: AiCockpitMode) => {
    setData((prev) => ({
      ...prev,
      tokens: prev.tokens + 380,
      lastPrompt: `[${mode}] ${prompt}`,
    }));
  };

  return (
    <div className="w-full max-w-4xl">
      <AiAgentCockpitBlock
        title="多模态智能体驾驶舱"
        subtitle="融合实时语音波形、思维链推理轨迹与物理分段控制器的 AI 工作台。"
        data={data}
        onRunPrompt={handleRunPrompt}
      />
    </div>
  );
}
