/**
 * Keycap 的类型定义。
 *
 * 渲染目标是双分支的（展示态 <span> / 交互态 <button>），Props 因此写成
 * 判别联合而不是单一继承：展示分支不允许传入 onClick 等按钮语义属性，
 * 避免「监听器落在不可交互元素上」的类型与运行时错配。
 */
import type { ComponentProps } from "react";

export type KeycapSize = "sm" | "md" | "lg";

interface KeycapBaseProps {
  /** 受控按压态：帽面压下 3px，松开后以过冲缓动回弹 */
  pressed?: boolean;
  /** 半透明待激活态：用于教学序列中尚未按下的键位槽 */
  pending?: boolean;
  /** 尺寸阶梯：sm 8×8 / md 12×12（默认，教学展示）/ lg 16×16 */
  size?: KeycapSize;
}

/**
 * 展示分支：渲染为纯展示的 <span>。
 * 按钮专属属性（type、disabled、表单属性）与鼠标/键盘事件属性一并剔除，
 * 展示键帽本来就不该接收点击语义。
 */
export interface KeycapDisplayProps
  extends
    KeycapBaseProps,
    Omit<
      ComponentProps<"span">,
      | "onClick"
      | "onDoubleClick"
      | "onMouseDown"
      | "onMouseUp"
      | "onKeyDown"
      | "onKeyUp"
      | "onKeyPress"
    > {
  interactive?: false;
}

/** 交互分支：渲染为 <button type="button">，按压反馈跟随 active 伪类自动触发 */
export interface KeycapInteractiveProps
  extends KeycapBaseProps, Omit<ComponentProps<"button">, "type"> {
  interactive: true;
}

/** 键帽 Props：按 interactive 分支判别 */
export type KeycapProps = KeycapDisplayProps | KeycapInteractiveProps;
