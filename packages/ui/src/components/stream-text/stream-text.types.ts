/**
 * StreamText 的类型定义。
 */
import type { ComponentProps } from "react";

export interface StreamTextProps extends ComponentProps<"span"> {
  /** 当前已到达的完整文本；流式期间持续追加 */
  text: string;
  /**
   * 是否仍在流式输出，默认 true。
   * 结束的一瞬间立即吸附到全文（不拖尾打字机）；
   * 非流式与减少动态效果时永远直出原文。
   */
  streaming?: boolean;
  /**
   * 逐词淡入开关，默认 true。
   * 新揭示的每个词带一次约 260ms 的淡入上浮；关闭后按纯文本节奏揭示。
   */
  fade?: boolean;
  /** 流式期间是否在末尾渲染脉冲光标，默认 false */
  showCursor?: boolean;
}
