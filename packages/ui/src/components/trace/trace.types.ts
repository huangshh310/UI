/**
 * Trace 的类型定义：数据驱动的步骤轨迹节点、文案与根组件属性。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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

/** Trace 内部文案：数据状态文案 + 根容器默认名称 + 四种步骤状态徽章 */
export interface TraceLabels extends DataStateLabels {
  /** 未提供 aria-label 时根容器的无障碍名称 */
  region: string;
  /** 排队中徽章 */
  pending: string;
  /** 运行中徽章 */
  running: string;
  /** 成功徽章 */
  success: string;
  /** 失败徽章 */
  failed: string;
}

export interface TraceBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 受控展开的节点 id 列表 */
  expanded?: string[];
  /** 非受控默认展开的节点 id 列表，与节点级 defaultExpanded 合并 */
  defaultExpanded?: string[];
  /** 展开集合变化回调 */
  onExpandedChange?: (expanded: string[]) => void;
  /** 覆盖默认文案（状态徽章、根容器名称、加载/空/错误文案） */
  labels?: Partial<TraceLabels>;
}

/** Trace 的 Props：data 为步骤节点数组，或经 adapter 从任意源数据转换 */
export type TraceProps<TSource = TraceNode[]> = TraceBaseProps &
  DataSourceProps<TraceNode[], TSource>;
