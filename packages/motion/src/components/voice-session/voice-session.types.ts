import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type VoiceSessionSurface = "clean" | "classic";

/** 语音会话自身的实时阶段（区别于数据加载状态 status） */
export type VoiceSessionState = "connecting" | "listening" | "thinking" | "speaking" | "ended";

export interface VoiceAgent {
  id: string;
  name: string;
  color?: string;
}

/** 单轮响应的分段延迟（ms） */
export interface VoiceLatencyBreakdown {
  endpoint?: number;
  transcribe?: number;
  model?: number;
  voice?: number;
  network?: number;
}

export type VoiceLatencyStage = keyof VoiceLatencyBreakdown;

export interface VoiceTurn {
  id: string;
  speaker: "person" | "agent";
  text: string;
  interrupted?: boolean;
  /** 端到端响应耗时（ms）；省略时按 latency 分段求和 */
  responseMs?: number;
  latency?: VoiceLatencyBreakdown;
}

/** 双轨音频电平采样，取值 0~1 */
export interface VoiceLevelSample {
  person: number;
  agent: number;
}

/** 组件数据模型：一次语音会话的实时快照 */
export interface VoiceSessionData {
  agent: VoiceAgent;
  /** 会话当前阶段 */
  state: VoiceSessionState;
  turns: readonly VoiceTurn[];
  /** 音频电平采样；省略时渲染平坦占位轨道 */
  levels?: readonly VoiceLevelSample[];
  /** 会话已进行时长（ms），提供时在底部显示 */
  durationMs?: number;
}

export interface VoiceSettingOption {
  id: string;
  label: string;
}

/** 设置弹层中的一组单选项 */
export interface VoiceSettingsSection {
  id: string;
  label: string;
  options: readonly VoiceSettingOption[];
  /** 当前选中的选项 id */
  value?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface VoiceSessionLabels extends DataStateLabels {
  connecting: string;
  listening: string;
  thinking: string;
  speaking: string;
  ended: string;
  paused: string;
  /** 字幕与波形中使用者一侧的名称 */
  person: string;
  turnIndex: (index: number) => string;
  turnCount: (count: number) => string;
  transcript: string;
  interrupted: string;
  settings: string;
  pause: string;
  resume: string;
  bargeIn: string;
  endpoint: string;
  transcribe: string;
  model: string;
  voice: string;
  network: string;
  endToEnd: (value: string) => string;
  overBudget: (value: string) => string;
  underBudget: (value: string) => string;
  p50: (value: string) => string;
}

export interface VoiceSessionBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 标题；省略时使用智能体名称 */
  title?: ReactNode;
  subtitle?: ReactNode;
  /** 端到端延迟预算（ms） */
  budgetMs?: number;
  /** 受控的暂停状态 */
  paused?: boolean;
  /** 非受控的初始暂停状态 */
  defaultPaused?: boolean;
  /** 提供时渲染暂停 / 继续按钮 */
  onPauseChange?: (paused: boolean) => void;
  /** 提供时渲染插话按钮，仅在回复或思考阶段可用 */
  onBargeIn?: () => void;
  /** 设置弹层的单选分组；需同时提供 onSettingChange 才渲染设置入口 */
  settings?: readonly VoiceSettingsSection[];
  onSettingChange?: (sectionId: string, optionId: string) => void;
  /** 受控的设置弹层开关 */
  settingsOpen?: boolean;
  /** 非受控的初始设置弹层开关 */
  defaultSettingsOpen?: boolean;
  onSettingsOpenChange?: (open: boolean) => void;
  /** 显示最近三轮字幕 */
  showTranscript?: boolean;
  surface?: VoiceSessionSurface;
  /** 覆盖延迟数值格式化 */
  formatLatency?: (ms: number) => string;
  /** 覆盖会话时长格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<VoiceSessionLabels>;
}

export type VoiceSessionProps<TSource = VoiceSessionData> = VoiceSessionBaseProps &
  DataSourceProps<VoiceSessionData, TSource>;
