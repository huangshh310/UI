"use client";

import { AiAgentCockpitBlock, type AiAgentCockpitData, type AiCockpitMode } from "@matt-ui/motion";
import { useState } from "react";
import { VOICE_COCKPIT_DATA } from "./data";

export default function AiAgentCockpitBlockVoiceModeDemo() {
  const [data, setData] = useState<AiAgentCockpitData>(VOICE_COCKPIT_DATA);

  const handleRunPrompt = (prompt: string, mode: AiCockpitMode) => {
    setData((prev) => ({
      ...prev,
      tokens: prev.tokens + 240,
      lastPrompt: `[${mode}] ${prompt}`,
    }));
  };

  return (
    <div className="w-full max-w-4xl">
      <AiAgentCockpitBlock
        defaultMode="voice"
        variant="studio"
        title="实时语音协同驾驶舱"
        subtitle="启动即进入低延迟语音听写与频谱联动状态。"
        data={data}
        onRunPrompt={handleRunPrompt}
      />
    </div>
  );
}
