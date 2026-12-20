/**
 * AgentTree 的类型定义：编排代理与子代理的层级树、数据模型、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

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
  /** 模型标识 */
  model?: string;
  /** 自定义头像；缺省时使用像素星号装饰 */
  avatar?: ReactNode;
  /** 工具调用数量 */
  tools?: number;
  /** 当前状态 */
  status: AgentTreeStatus;
  /** 自身成本；分支合计自动汇总 */
  cost?: number;
  /** 开始时间（毫秒时间戳） */
  started?: number;
  /** 结束时间（毫秒时间戳） */
  ended?: number;
  /** 失败原因 */
  error?: string;
  /** 最近一条日志，点击日志按钮时展开 */
  log?: string;
  /** 子代理 */
  children?: AgentTreeNode[];
}

/** 组件数据模型：根节点及其子代理树 */
export type AgentTreeData = AgentTreeNode;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentTreeLabels extends DataStateLabels {
  /** 默认面板标题 */
  title: string;
  /** 默认面包屑前缀 */
  crumb: string;
  /** 头部代理总数文案 */
  agentCount: (count: number) => string;
  /** 运行中状态文案 */
  statusRunning: string;
  /** 已完成状态文案 */
  statusDone: string;
  /** 失败状态文案 */
  statusFailed: string;
  /** 排队中状态文案 */
  statusQueued: string;
  /** 折叠态展开按钮文案 */
  expandChildren: (count: number) => string;
  /** 展开态收起按钮文案 */
  collapseChildren: (count: number) => string;
  /** 日志展开按钮的无障碍名称 */
  recentLog: (name: string) => string;
}

export interface AgentTreeBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children" | "onSelect">, DataStatusProps {
  /** 面板标题，默认读取 labels.title */
  title?: ReactNode;
  /** 面包屑前缀，默认读取 labels.crumb */
  crumb?: ReactNode;
  /** 受控的折叠节点 id 列表 */
  collapsed?: string[];
  /** 非受控的初始折叠节点 id 列表 */
  defaultCollapsed?: string[];
  /** 折叠状态变化时触发 */
  onCollapsedChange?: (ids: string[]) => void;
  /** 受控的已展开日志节点 id 列表 */
  expandedLogs?: string[];
  /** 非受控的初始已展开日志节点 id 列表 */
  defaultExpandedLogs?: string[];
  /** 日志展开状态变化时触发 */
  onExpandedLogsChange?: (ids: string[]) => void;
  /** 点击节点名称时触发；未提供时节点名称渲染为静态文本 */
  onSelect?: (id: string, node: AgentTreeNode) => void;
  /** 计算运行中耗时的当前时间；未提供时组件内部每秒递增 */
  now?: number;
  /** 成本格式化，默认使用本地化两位小数 */
  formatValue?: (cost: number) => string;
  /** 耗时格式化（入参为毫秒） */
  formatDuration?: (ms: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentTreeLabels>;
}

export type AgentTreeProps<TSource = AgentTreeData> = AgentTreeBaseProps &
  DataSourceProps<AgentTreeData, TSource>;
