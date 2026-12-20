import type { ComponentDoc } from "./registry.types";

export const AUDIO_WAVES_DOC: ComponentDoc = {
  slug: "audio-waves",
  name: "Audio Waves",
  description:
    "AI 语音声波律动条与听写胶囊（麦克风开关控件），支持镜像声波、音柱与点阵三种波形、受控聆听状态、曜石暗色和紧凑胶囊形态；时长、转写与文案均由使用者提供。",
  category: "ai",
  registryName: "audio-waves",
  createdAt: "2026-11-22",
  usage: `import { AudioWaves } from "@/components/ui/audio-waves";
import { useState } from "react";

export function Example({ elapsed, transcript }: { elapsed: string; transcript?: string }) {
  const [listening, setListening] = useState(true);
  return (
    <AudioWaves
      active={listening}
      onActiveChange={(next) => {
        setListening(next);
        if (next) recorder.start();
        else recorder.pause();
      }}
      tone="signal"
      locale="中 / EN"
      duration={elapsed}
      transcript={transcript}
      labels={{ transcript: (text) => text }}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "实时语音声波与聆听切换",
      description: "点击左侧麦克风/暂停按钮即可在动态声波律动与静默暂停态之间切换。",
      file: "audio-waves/basic.tsx",
    },
    {
      slug: "compact",
      name: "多波形与暗色紧凑胶囊对比",
      description: "组合 variant、tone 与 compact 属性，适配暗色语音面板和聊天输入框内联口述场景。",
      file: "audio-waves/compact.tsx",
      directory: false,
    },
    {
      slug: "dictation-bar",
      name: "实时语音口述与转写卡片",
      description: "结合晴空蓝声柱、语言标签切换与实时转写字幕卡片呈现 C 端语音听写体验。",
      file: "audio-waves/dictation-bar.tsx",
      directory: false,
    },
  ],
  api: [
    { name: "active", type: "boolean", defaultValue: "—", description: "受控聆听激活态" },
    { name: "defaultActive", type: "boolean", defaultValue: "true", description: "非受控初始状态" },
    {
      name: "onActiveChange",
      type: "(active: boolean) => void",
      defaultValue: "—",
      description: "聆听状态切换回调",
    },
    {
      name: "variant",
      type: '"mirror" | "bars" | "dots"',
      defaultValue: '"mirror"',
      description: "声波排列形态（对称镜像、底边对齐音柱或律动点阵）",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "声波区域高度规格",
    },
    {
      name: "tone",
      type: '"default" | "signal" | "emerald" | "obsidian"',
      defaultValue: '"default"',
      description: "外壳与声波色彩风格",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "紧凑胶囊模式（隐藏转写字幕区域）",
    },
    { name: "bars", type: "number", defaultValue: "14", description: "声波音柱数量" },
    {
      name: "label",
      type: "string",
      defaultValue: "—",
      description: "当前状态的显式文案，优先于 labels 中的 listening / paused",
    },
    {
      name: "labels",
      type: "Partial<AudioWavesLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖状态文字、麦克风按钮无障碍名称与转写字幕包裹格式（transcript 为函数）",
    },
    {
      name: "duration",
      type: "string",
      defaultValue: "—",
      description: "等宽计时读数，未提供时不展示",
    },
    {
      name: "transcript",
      type: "string",
      defaultValue: "—",
      description: "可选实时语音转写字幕预览",
    },
    { name: "locale", type: "string", defaultValue: "—", description: "可选识别语种徽章" },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，与内置类名合并",
    },
    {
      name: "style",
      type: "CSSProperties",
      defaultValue: "—",
      description: "根节点内联样式",
    },
  ],
  accessibility: [
    "触发按钮声明 aria-pressed 与动态 aria-label（默认「暂停语音输入」/「开始语音输入」，可经 labels 覆盖）。",
    "声波装饰条标记 aria-hidden，减弱动效模式下自动静止为低高度音柱。",
  ],
};
