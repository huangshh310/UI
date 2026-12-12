/**
 * PixelMascot 的类型定义：角色与情绪枚举、公开 Props。
 */
import type { ComponentProps } from "react";

/** 吉祥物角色：团子 / 猫咪 / 幽灵 / 机器人，四种原创形态共享 16×16 网格与五官区 */
export type PixelMascotCharacter = "blob" | "cat" | "ghost" | "bot";

/** 吉祥物情绪：idle 缓慢浮动眨眼，working 跳步咀嚼，happy/error 定格表情 */
export type PixelMascotMood = "idle" | "working" | "happy" | "error";

export interface PixelMascotProps extends Omit<ComponentProps<"svg">, "children"> {
  /** 角色形态，默认 "blob"（圆滚团子）；角色只决定轮廓与配色，情绪动画四者共用 */
  character?: PixelMascotCharacter;
  /** 当前情绪，默认 "idle" */
  mood?: PixelMascotMood;
  /** 渲染边长（像素），默认 28；内部始终是 16×16 像素网格 */
  size?: number;
  /** 覆盖可访问名称；默认为各情绪的中文描述（如「工作中的吉祥物」） */
  label?: string;
}
