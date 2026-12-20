import type { CSSProperties } from "react";

export type AudioWavesVariant = "bars" | "mirror" | "dots";
export type AudioWavesSize = "sm" | "md" | "lg";
export type AudioWavesTone = "default" | "signal" | "emerald" | "obsidian";

/** 组件内部生成的文案；含变量的文案为函数 */
export interface AudioWavesLabels {
  /** 激活态的状态文字 */
  listening: string;
  /** 暂停态的状态文字 */
  paused: string;
  /** 暂停态麦克风按钮的无障碍名称 */
  start: string;
  /** 激活态麦克风按钮的无障碍名称 */
  pause: string;
  /** 转写字幕的包裹格式，例如加引号 */
  transcript: (text: string) => string;
}

export interface AudioWavesProps {
  /** 受控激活态 */
  active?: boolean;
  /** 非受控初始激活态 */
  defaultActive?: boolean;
  /** 状态切换回调 */
  onActiveChange?: (active: boolean) => void;
  /** 波形样式：对称镜像（mirror）、底边对齐音柱（bars）或律动点阵（dots） */
  variant?: AudioWavesVariant;
  /** 尺寸规格 */
  size?: AudioWavesSize;
  /** 色彩风格 */
  tone?: AudioWavesTone;
  /** 紧凑胶囊模式（隐藏多余装饰边距，适合嵌入输入框） */
  compact?: boolean;
  /** 音柱数量 */
  bars?: number;
  /** 当前状态的显式文案，优先于 labels 中的 listening / paused */
  label?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AudioWavesLabels>;
  /** 时长读数（如 "00:14"），未提供时不展示 */
  duration?: string;
  /** 可选实时语音转写字幕预览 */
  transcript?: string;
  /** 可选识别语种徽章 */
  locale?: string;
  /** 自定义类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
