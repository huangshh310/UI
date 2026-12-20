/**
 * PeekCard 的类型定义。
 */
import type { CSSProperties, ReactElement, ReactNode } from "react";

export type PeekCardSize = "sm" | "md" | "lg";
export type PeekCardStatusTone = "signal" | "success" | "warning" | "destructive" | "muted";

export interface PeekCardMetric {
  label: string;
  value: string;
}

export interface PeekCardIdentity {
  initials: string;
  name: string;
  meta?: string;
  src?: string;
}

/** 组件内部生成的文案 */
export interface PeekCardLabels {
  /** 默认触发链接 / 按钮文案 */
  trigger: string;
}

export interface PeekCardProps {
  /** 自定义触发元素；省略时使用 labels.trigger + href 渲染语义链接 */
  trigger?: ReactElement;
  /** 默认触发链接地址 */
  href?: string;
  /** 卡片主标题 */
  title: string;
  /** 卡片副标题 */
  subtitle?: string;
  /** 标题旁徽章标签 */
  badge?: string;
  /** 右上角核心数值或状态摘要 */
  value?: string;
  /** 嵌入身份信息块 */
  identity?: PeekCardIdentity;
  /** 键值对元信息 */
  metrics?: PeekCardMetric[];
  /** 底部左侧辅助信息 */
  footerLeft?: string;
  /** 底部右侧状态文案 */
  status?: string;
  /** 底部状态指示点色调 */
  statusTone?: PeekCardStatusTone;
  /** 卡片宽度尺寸 */
  size?: PeekCardSize;
  /** 自定义扩展内容 */
  children?: ReactNode;
  /** 弹出方向 */
  side?: "top" | "bottom" | "left" | "right";
  /** 对齐方式 */
  align?: "start" | "center" | "end";
  /** 悬停触发延迟（毫秒） */
  delay?: number;
  /** 受控的打开状态 */
  open?: boolean;
  /** 非受控的初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态变化时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<PeekCardLabels>;
  /** 面板自定义类名 */
  className?: string;
  /** 面板内联样式 */
  style?: CSSProperties;
}
