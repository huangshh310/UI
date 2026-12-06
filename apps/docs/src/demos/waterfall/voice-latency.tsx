"use client";

/**
 * 示例：Waterfall C 端语音助手一次端到端响应链路延迟分析（ASR → 规划 → 检索 → TTS）。
 */
import { Waterfall, type WaterfallSpan } from "@matt-ui/ui";

const VOICE_TRACE: WaterfallSpan[] = [
  {
    value: "asr",
    label: "语音转写（ASR）",
    start: 0,
    duration: 145,
    tone: "default",
    meta: "145ms",
  },
  {
    value: "planner",
    label: "意图解析与工具并行",
    start: 145,
    duration: 410,
    tone: "signal",
    meta: "410ms",
    children: [
      {
        value: "weather",
        label: "weather.forecast",
        start: 160,
        duration: 180,
        tone: "success",
        meta: "180ms",
      },
      {
        value: "calendar",
        label: "calendar.freeBusy",
        start: 165,
        duration: 295,
        tone: "warning",
        meta: "295ms",
      },
    ],
  },
  {
    value: "tts",
    label: "流式语音合成（首包）",
    start: 555,
    duration: 215,
    tone: "success",
    meta: "215ms",
  },
];

export function WaterfallVoiceLatency() {
  return (
    <div className="w-full max-w-2xl">
      <Waterfall
        title="实时语音链路追踪"
        showControls
        metaHeader="耗时"
        items={VOICE_TRACE}
        defaultExpanded={["planner"]}
        milestones={[{ time: 555, label: "首音播放 555ms" }]}
      />
    </div>
  );
}
