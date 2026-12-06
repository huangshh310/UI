/**
 * UxElement 的类型定义。
 */
import type { ComponentProps } from "react";

/** 单个可交互 UX/UI 元素的声明规格 */
export interface UxElementSpec {
  /** 样式作用域标识，例如 "001" */
  readonly id: string;
  /** 组件 slug，例如 "liquid-glass-button" */
  readonly slug: string;
  /** 是否随容器宽度流动 */
  readonly fluid?: boolean;
  /** 作用域隔离后的 CSS（.uNNN） */
  readonly css: string;
  /** 语义 HTML 结构（根元素带 class="ux uNNN"） */
  readonly html: string;
  /** 元素交互脚本 */
  readonly script: string;
}

export interface UxElementProps extends ComponentProps<"div"> {
  /** 元素规格定义 */
  spec: UxElementSpec;
  /** 局部主题覆盖；默认继承宿主文档的浅色/深色主题 */
  theme?: "light" | "dark";
  /** 强制启用减少动态效果模式；默认跟随系统 prefers-reduced-motion */
  reducedMotion?: boolean;
  /** 是否按容器宽度等比自适应缩放（常用于画廊卡片预览） */
  fit?: boolean;
}
