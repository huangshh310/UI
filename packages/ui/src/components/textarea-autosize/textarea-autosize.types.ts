/**
 * TextareaAutosize 的类型定义。
 */
import type { ComponentProps, Ref, RefObject } from "react";
import type { InputRadius, InputSize, InputVariant } from "../input/index.js";

/** 暴露给调用者的命令式动作。 */
export interface TextareaAutosizeActions {
  /** 当脚本直接改写 DOM value 后，手动重新计算高度 */
  updateHeight: () => void;
}

/**
 * TextareaAutosize 的 Props：原生 textarea 属性加上自动高度配置。
 */
export interface TextareaAutosizeProps extends Omit<ComponentProps<"textarea">, "rows"> {
  /** 外观变体 */
  variant?: InputVariant;
  /** 字号与内边距规格 */
  size?: InputSize;
  /** 圆角风格 */
  radius?: InputRadius;
  /** 最少展示行数，默认 1 */
  minRows?: number;
  /** 最多展示行数；超过后滚动 */
  maxRows?: number;
  /** 高度发生变化时回调，单位 px */
  onHeightChange?: (height: number) => void;
  /** 命令式动作引用 */
  actionsRef?: RefObject<TextareaAutosizeActions | null>;
  /** 值变化回调，只回传最新字符串 */
  onValueChange?: (value: string) => void;
  /** 底层 textarea 引用 */
  ref?: Ref<HTMLTextAreaElement>;
}
