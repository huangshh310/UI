import { VoiceSessionBasic } from "@/demos/voice-session/basic";
import { VoiceSessionClassic } from "@/demos/voice-session/classic";
import type { ComponentDoc } from "./registry.types";

export const VOICE_SESSION_DOC: ComponentDoc = {
  slug: "voice-session",
  name: "Voice Session",
  category: "ai",
  registryName: "voice-session",
  createdAt: "2026-12-20",
  dependencies: ["lucide-react", "motion", "clsx", "tailwind-merge"],
  description:
    "实时语音智能体会话监控组件，集成双轨说话人音频波形、五段端到端延迟分解（端点检测/语音转写/模型推理/语音合成/网络传输）、预算达标状态与暂停/插话控制。",
  usage: `import { VoiceSession } from "@/components/ui/voice-session";

export function Demo() {
  return (
    <VoiceSession
      agent={{ id: "a1", name: "语音助手" }}
      status="speaking"
      budgetMs={800}
      turns={[
        { id: "t1", speaker: "person", text: "帮我查询订单状态。" },
        { id: "t2", speaker: "agent", text: "订单已发货。", responseMs: 620, latency: { endpoint: 110, transcribe: 150, model: 210, voice: 110, network: 40 } },
      ]}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean · 双轨波形、延迟预算与插话控制",
      description:
        "支持打开右上角设置弹层切换预算阈值、点击分段延迟条高亮单个阶段，以及执行暂停与插话（Barge in）。",
      file: "voice-session/basic.tsx",
      Demo: VoiceSessionBasic,
    },
    {
      slug: "classic",
      name: "Classic · 超预算延迟告警态",
      description: "Classic 外观下展示端到端延迟超出设定预算时的红标提醒效果。",
      file: "voice-session/classic.tsx",
      Demo: VoiceSessionClassic,
      directory: false,
    },
  ],
  api: [
    {
      name: "agent / status / turns",
      type: "VoiceAgent / VoiceSessionStatus / VoiceTurn[]",
      defaultValue: "必填",
      description: "代理信息、会话状态及带延迟明细的对话轮次。",
    },
    {
      name: "levels / budgetMs",
      type: "VoiceLevelSample[] / number",
      defaultValue: "默认波形 / 800",
      description: "双轨音频采样幅度与端到端响应延迟预算（ms）。",
    },
    {
      name: "paused / onPauseChange / onBargeIn",
      type: "boolean / 回调函数",
      defaultValue: "false / undefined",
      description: "受控暂停状态、暂停切换与插话打断回调。",
    },
    {
      name: "settings / showTranscript / surface",
      type: "VoiceSettingsSection[] / boolean / 'clean' | 'classic'",
      defaultValue: "undefined / true / 'clean'",
      description: "设置弹层菜单、字幕显隐与外观风格。",
    },
  ],
  accessibility: [
    "会话状态徽章采用原生 <output> 语义标签，设置菜单使用原生 <dialog open> 并支持 Escape 键关闭。",
    "所有分段延迟条与图例按钮均暴露 aria-pressed 并严格遵循 prefers-reduced-motion。",
  ],
};
