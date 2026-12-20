import type { CSSProperties } from "react";

export type IntroLoaderVariant = "default" | "minimal" | "spotlight";
export type IntroLoaderTone = "neutral" | "signal";

export interface IntroGreeting {
  text: string;
  lang?: string;
}

/** 组件内部生成的全部文案 */
export interface IntroLoaderLabels {
  /** 跳过按钮文字 */
  skip: string;
  /** 读屏状态区域的无障碍名称 */
  loading: string;
  /** 读屏进度播报，参数为当前序号（从 1 开始）与总数 */
  progress: (current: number, total: number) => string;
}

export interface IntroLoaderProps {
  /** 轮播问候语或品牌词，由使用者提供；为空时不渲染遮罩 */
  greetings: IntroGreeting[];
  /** 总展示时长（毫秒） */
  durationMs?: number;
  /** 是否处于播放激活状态 */
  active: boolean;
  /** 播放完毕或用户跳过时回调；未提供时不渲染跳过按钮 */
  onComplete?: () => void;
  /** 是否覆盖全屏；文档演示可设 false 嵌入容器 */
  fullscreen?: boolean;
  /** 是否允许用户手动跳过或按 Esc 退出 */
  skippable?: boolean;
  /** 视觉风格：default 磨砂幕布 / minimal 极简文字 / spotlight 柔光光晕 */
  variant?: IntroLoaderVariant;
  /** 进度条与强调色调 */
  tone?: IntroLoaderTone;
  /** 底部展示的品牌或版本说明 */
  subtitle?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<IntroLoaderLabels>;
  /** 根节点类名 */
  className?: string;
  /** 根节点内联样式 */
  style?: CSSProperties;
}
