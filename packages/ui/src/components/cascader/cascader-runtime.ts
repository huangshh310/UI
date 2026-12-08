/**
 * Cascader 的运行时类型：状态控制器与动作层的联合体，行、面板、触发器共享。
 */
import type { ReactNode, RefObject } from "react";
import type { buildCascaderActions } from "./cascader-actions.js";
import type { useCascaderController } from "./cascader-state.js";
import type { CascaderNode } from "./cascader.types.js";

export type CascaderRuntime<T = unknown> = ReturnType<typeof useCascaderController<T>> &
  ReturnType<typeof buildCascaderActions<T>> & {
    /** 自定义行内容渲染，来自使用方 props */
    renderLabel?: (node: CascaderNode<T>) => ReactNode;
    /** 根元素引用：portal 里的输入框读书写方向时回溯到正常 DOM 树 */
    rootRef?: RefObject<HTMLDivElement | null>;
    /** hint/error 文本元素的 id：触发器用 aria-describedby 关联 */
    feedbackId?: string;
  };
