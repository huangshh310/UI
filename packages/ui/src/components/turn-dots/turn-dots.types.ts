/**
 * TurnDots 的类型定义。
 */
import type { ComponentProps } from "react";

/**
 * 智能体的工作相位。
 * 每个相位对应一种专属的点阵动画编排与语义色：
 * - thinking：推理沉思，9 点随机错落闪烁（鸢尾紫）
 * - execute：执行运行，外圈 8 点顺时针追逐（翠绿）
 * - read：阅读浏览，沿对角线波次扫掠（墨色）
 * - search：检索查找，左右来回扫描（琥珀）
 * - write：写入编辑，逐格顺序填充（朱红）
 * - compacting：压缩整理，全体向中心收缩再扩散（铅灰）
 */
export type TurnDotsPhase = "thinking" | "execute" | "read" | "search" | "write" | "compacting";

/** 组件内部生成的全部文案（各相位的默认无障碍名称） */
export interface TurnDotsLabels {
  thinking: string;
  execute: string;
  read: string;
  search: string;
  write: string;
  compacting: string;
}

export interface TurnDotsProps extends Omit<ComponentProps<"output">, "children"> {
  /** 当前智能体相位，决定点阵动画编排与语义色 */
  phase: TurnDotsPhase;
  /** 点阵边长（像素），默认 15，适合行内排版 */
  size?: number;
  /** 面向屏幕阅读器的单实例状态描述；省略时使用 labels[phase] 或相位默认文案 */
  label?: string;
  /** 覆盖各相位的默认无障碍文案 */
  labels?: Partial<TurnDotsLabels>;
}
