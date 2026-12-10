/**
 * Trace 的类型定义：数据驱动的步骤轨迹节点与根组件属性。
 */
import type { ComponentProps, ReactNode } from "react";

export type TraceStatus = "pending" | "running" | "success" | "failed";

export interface TraceNode {
  /** 步骤唯一 id，用于展开状态管理 */
  id: string;
  /** 步骤标题 */
  title: ReactNode;
  /** 步骤状态：父行聚合状态由使用方自行计算后传入 */
  status: TraceStatus;
  /** 自定义状态图标，默认按状态渲染内建图标 */
  icon?: ReactNode;
  /** 展开后的详情内容（日志、diff 等） */
  detail?: ReactNode;
  /** 嵌套子步骤（如并行子代理） */
  children?: TraceNode[];
  /** 非受控模式下该节点默认展开 */
  defaultExpanded?: boolean;
  /** 行尾自定义操作区，点击不触发展开 */
  actions?: ReactNode;
}

export interface TraceProps extends Omit<ComponentProps<"div">, "children"> {
  /** 步骤节点数组 */
  nodes: TraceNode[];
  /** 受控展开的节点 id 列表 */
  expanded?: string[];
  /** 非受控默认展开的节点 id 列表，与节点级 defaultExpanded 合并 */
  defaultExpanded?: string[];
  /** 展开集合变化回调 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 根容器无障碍名称 */
  ariaLabel?: string;
}
