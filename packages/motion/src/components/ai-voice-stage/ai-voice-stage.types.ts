import type { CSSProperties } from "react";
import type { AiOrbState, AiOrbVariant } from "../ai-orb/index.js";

export type AiVoiceStageVariant = "card" | "obsidian" | "compact";

export type AiVoiceSpeaker = "assistant" | "user";

/** 组件内部生成的全部文案 */
export interface AiVoiceStageLabels {
  /** 未提供 assistantName 时的标题 */
  assistant: string;
  /** 四种语音状态下舞台中央的状态文字，同时作为状态球的无障碍名称 */
  idle: string;
  listening: string;
  thinking: string;
  speaking: string;
  /** 顶栏状态徽标：通话中 / 暂停 */
  live: string;
  paused: string;
  /** 静音按钮的无障碍名称 */
  mute: string;
  unmute: string;
  /** 字幕开关的无障碍名称 */
  showCaption: string;
  hideCaption: string;
  /** 结束会话按钮的无障碍名称 */
  end: string;
  /** 结束卡标题与说明 */
  ended: string;
  endedDescription: string;
  /** 结束卡的重新连线按钮 */
  reconnect: string;
  /** 字幕发言者徽标 */
  speakerUser: string;
  speakerAssistant: string;
}

export interface AiVoiceStageProps {
  /** 受控语音交互状态 */
  state?: AiOrbState;
  /** 非受控初始语音交互状态 */
  defaultState?: AiOrbState;
  /** 语音交互状态变化回调（静音 / 取消静音时触发） */
  onStateChange?: (state: AiOrbState) => void;
  /** 受控静音状态 */
  muted?: boolean;
  /** 非受控初始静音状态 */
  defaultMuted?: boolean;
  /** 静音状态变化回调 */
  onMutedChange?: (muted: boolean) => void;
  /** 受控字幕显示状态 */
  captionVisible?: boolean;
  /** 非受控初始字幕显示状态 */
  defaultCaptionVisible?: boolean;
  /** 字幕显示状态变化回调 */
  onCaptionVisibleChange?: (visible: boolean) => void;
  /** 受控会话结束状态 */
  ended?: boolean;
  /** 非受控初始会话结束状态 */
  defaultEnded?: boolean;
  /** 会话结束状态变化回调 */
  onEndedChange?: (ended: boolean) => void;
  /** 结束会话；提供时渲染结束按钮 */
  onEndSession?: () => void;
  /** 重新连线；提供时结束卡渲染重新连线按钮 */
  onReconnect?: () => void;
  /** 舞台表面风格：标准卡片（card）、沉浸曜石暗色（obsidian）或紧凑横排（compact） */
  variant?: AiVoiceStageVariant;
  /** 内部状态球形态 */
  orbVariant?: AiOrbVariant;
  /** 助手名称或场景标题，默认取 labels.assistant */
  assistantName?: string;
  /** 模型或通道标识（如 "Realtime · 16kHz"） */
  model?: string;
  /** 通话时长读数（如 "01:24"），未提供时不展示 */
  duration?: string;
  /** 实时字幕文本，未提供时不渲染字幕区 */
  caption?: string;
  /** 当前字幕发言者 */
  speaker?: AiVoiceSpeaker;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiVoiceStageLabels>;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
