import type { AiAgentCockpitData } from "@matt-ui/motion";

export const INITIAL_COCKPIT_DATA: AiAgentCockpitData = {
  tokens: 1420,
  reasoningDuration: "1.8s",
  reasoningTokens: "486 tok",
  reasoningSteps: [
    {
      id: "s1",
      title: "分析组件表面对比度与语义 Token 约束",
      detail: "核验浅色与深色模式下的前景可读性及焦点环层级。",
      duration: "0.6s",
      tag: "token",
    },
    {
      id: "s2",
      title: "规划多模态语音与推理协同布局",
      detail: "采用容器查询双栏结构，320px 窄屏自动切换单列堆叠。",
      duration: "1.2s",
      tag: "layout",
    },
  ],
  quickPrompts: ["优化触感光影", "生成对比度报告", "同步组件清单"],
  lastPrompt: "已就绪，等待指令输入",
  voiceLocale: "中 / EN",
  voiceMeta: "48kHz · 在线",
  voiceTranscript: "正在实时转写你的语音指令…",
};

export const VOICE_COCKPIT_DATA: AiAgentCockpitData = {
  ...INITIAL_COCKPIT_DATA,
  tokens: 2180,
  voiceTranscript: "请对比浅色与深色主题下的按钮焦点环对比度",
};

export interface CockpitSessionPayload {
  metrics: { usedTokens: number };
  voice: { language: string; sampleRate: string; liveText: string };
  prompts: string[];
  thoughts: { id: string; headline: string; elapsed: string }[];
  latestCommand: string;
}

export const COCKPIT_API_PAYLOAD: CockpitSessionPayload = {
  metrics: { usedTokens: 3840 },
  voice: {
    language: "EN / ZH",
    sampleRate: "48kHz · Live",
    liveText: "Streaming low-latency transcription…",
  },
  prompts: ["Audit tokens", "Verify ARIA roles", "Export report"],
  thoughts: [
    { id: "t1", headline: "Inspect token palette contrast", elapsed: "0.4s" },
    { id: "t2", headline: "Validate keyboard navigation paths", elapsed: "0.7s" },
  ],
  latestCommand: "[chat] Inspect token palette",
};

export function toCockpitData(source: CockpitSessionPayload): AiAgentCockpitData {
  return {
    tokens: source.metrics.usedTokens,
    voiceLocale: source.voice.language,
    voiceMeta: source.voice.sampleRate,
    voiceTranscript: source.voice.liveText,
    quickPrompts: source.prompts,
    reasoningSteps: source.thoughts.map((item) => ({
      id: item.id,
      title: item.headline,
      duration: item.elapsed,
    })),
    lastPrompt: source.latestCommand,
  };
}
