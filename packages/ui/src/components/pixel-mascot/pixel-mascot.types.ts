/**
 * PixelMascot 的类型定义：角色与情绪枚举、公开 Props。
 */
import type { ComponentProps } from "react";

/** 吉祥物角色：团子 / 猫咪 / 幽灵 / 机器人，四种原创形态共享 16×16 网格与五官区 */
export type PixelMascotCharacter = "blob" | "cat" | "ghost" | "bot";

/** 吉祥物情绪：idle 缓慢浮动眨眼，working 跳步咀嚼，happy/error 定格表情 */
export type PixelMascotMood = "idle" | "working" | "happy" | "error";

/** 各情绪的默认可访问名称 */
export type PixelMascotLabels = Record<PixelMascotMood, string>;

export interface PixelMascotProps extends Omit<ComponentProps<"svg">, "children"> {
  /** 角色形态，默认 "blob"（圆滚团子）；角色只决定轮廓与配色，情绪动画四者共用 */
  character?: PixelMascotCharacter;
  /** 当前情绪，默认 "idle" */
  mood?: PixelMascotMood;
  /** 渲染边长（像素），默认 28；内部始终是 16×16 像素网格 */
  size?: number;
  /** 当前实例的可访问名称（吉祥物「名字」），同时作为眨眼相位种子；省略时取 labels[mood] */
  label?: string;
  /** 覆盖各情绪的默认可访问名称 */
  labels?: Partial<PixelMascotLabels>;
}
