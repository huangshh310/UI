"use client";

/**
 * 示例：Waterfall C 端语音助手一次端到端响应链路延迟分析（ASR → 规划 → 检索 → TTS）。
 */
import { Waterfall } from "@matt-ui/ui";
import { VOICE_TRACE } from "./data";

export default function WaterfallVoiceLatency() {
  return (
    <div className="w-full max-w-2xl">
      <Waterfall
        title="实时语音链路追踪"
        showControls
        labels={{ metaColumn: "耗时" }}
        data={VOICE_TRACE}
        defaultExpanded={["planner"]}
        milestones={[{ time: 555, label: "首音播放 555ms" }]}
      />
    </div>
  );
}
