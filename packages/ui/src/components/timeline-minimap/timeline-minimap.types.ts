/**
 * TimelineMinimap 的类型定义。
 */
import type { ComponentProps } from "react";

/** 小地图上的一根条目：对应一条用户 prompt */
export interface TimelineMinimapItem {
  /** 条目唯一 id，用于受控高亮、onSelect 回调与 stripMap 登记 */
  id: string;
  /** 悬停/聚焦时预览浮层展示的摘要（通常取 prompt 开头几十个字符） */
  preview: string;
  /** 非受控用法下的初始高亮标记；传了 activeId 时以 activeId 为准 */
  active?: boolean;
}

export interface TimelineMinimapProps extends Omit<ComponentProps<"nav">, "onSelect" | "children"> {
  /** 条目列表，按时间顺序排列 */
  items: TimelineMinimapItem[];
  /** 受控高亮的条目 id；省略时回退到 items 中 active 标记的条目 */
  activeId?: string;
  /** 点击或键盘确认某根 bar 时回调对应条目的 id（通常用于滚动到对应消息） */
  onSelect?: (id: string) => void;
  /**
   * 可选的外部登记 Map：组件把每根刻度条按 item.id 登记进去，
   * 供滚动联动等高频热路径直写 dataset.active / dataset.inView，
   * 完全绕过 React 渲染（参考 t3code 的 stripMap 模式）。
   */
  stripMap?: Map<string, HTMLElement>;
}
