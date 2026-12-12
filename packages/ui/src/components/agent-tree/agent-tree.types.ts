/**
 * AgentTree 的类型定义：编排代理与子代理的层级树，每个节点带状态、成本与耗时。
 */
import type { ComponentProps, ReactNode } from "react";

/** 节点状态 */
export type AgentTreeStatus = "running" | "done" | "failed" | "queued";

/** 一个代理节点；children 表示它启动的子代理 */
export interface AgentTreeNode {
  /** 稳定标识 */
  id: string;
  /** 代理名称 */
  name: string;
  /** 正在执行的任务 */
  task: string;
  /** 层级角色，orchestrator 表示编排者 */
  role?: "orchestrator" | "subagent";
  /** 模型标识，例如「Opus 5.5」 */
  model?: string;
  /** 自定义头像；缺省时使用像素星号装饰 */
  avatar?: ReactNode;
  /** 工具调用数量 */
  tools?: number;
  /** 当前状态 */
  status: AgentTreeStatus;
  /** 自身成本（美元）；分支合计自动汇总 */
  cost?: number;
  /** 开始时间（毫秒时间戳） */
  started?: number;
  /** 结束时间（毫秒时间戳） */
  ended?: number;
  /** 失败原因 */
  error?: string;
  /** 最近一条日志，点击卡片时展开 */
  log?: string;
  /** 子代理 */
  children?: AgentTreeNode[];
}

export interface AgentTreeProps extends Omit<ComponentProps<"section">, "title" | "onSelect"> {
  /** 根节点 */
  root: AgentTreeNode;
  /** 面包屑前缀，默认「Agents」 */
  crumb?: string;
  /** 受控的折叠节点 id 列表 */
  collapsed?: string[];
  /** 非受控的初始折叠节点 id 列表 */
  defaultCollapsed?: string[];
  /** 折叠状态变化时触发 */
  onCollapsedChange?: (ids: string[]) => void;
  /** 点击节点名称时触发 */
  onSelect?: (id: string) => void;
  /** 计算运行中耗时的当前时间；未提供时组件内部每秒递增 */
  now?: number;
  /** 成本格式化，默认美元两位小数 */
  formatCost?: (cost: number) => string;
  /** 面板标题，默认「智能体树」 */
  title?: string;
}
