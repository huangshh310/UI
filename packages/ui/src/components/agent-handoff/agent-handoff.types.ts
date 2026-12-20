/**
 * AgentHandoff 的类型定义：任务在多个代理之间接力，记录每次交接带走了什么、丢掉了什么。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 代理状态 */
export type AgentHandoffStatus = "idle" | "working" | "done";

/** 代理卡片图标的语义色调 */
export type AgentHandoffTone = "amber" | "sky" | "violet" | "emerald" | "rose";

/** 交接条目类型 */
export type AgentHandoffItemKind = "file" | "source" | "fact" | "decision" | "note";

/** 参与接力的代理 */
export interface AgentHandoffAgent {
  /** 稳定标识 */
  id: string;
  /** 名称 */
  name: string;
  /** 模型标识 */
  model?: string;
  /** 成本（美元） */
  cost?: number;
  /** 本环节耗时（秒），以 tabular-nums 展示 */
  duration?: number;
  /** 自定义图标节点（如模型品牌图标）；缺省用代理名首字母 */
  icon?: ReactNode;
  /** 图标底色色调，默认 amber */
  tone?: AgentHandoffTone;
  /** 当前是否在工作 */
  status: AgentHandoffStatus;
  /** 职责描述 */
  description: string;
  /** 当前任务；空表示等待分配 */
  task?: string;
}

/** 一次交接中的条目 */
export interface AgentHandoffItem {
  /** 稳定标识 */
  id: string;
  /** 条目内容 */
  label: string;
  /** 类型，默认 note */
  kind?: AgentHandoffItemKind;
  /** 补充说明 */
  detail?: string;
  /** 是否在交接中丢失 */
  lost?: boolean;
}

/** 相邻两个代理之间的一次交接 */
export interface AgentHandoffGroup {
  /** 稳定标识 */
  id: string;
  /** 交出方代理 id */
  from: string;
  /** 接收方代理 id */
  to: string;
  /** 交接条目 */
  items: AgentHandoffItem[];
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentHandoffData {
  /** 按接力顺序排列的代理 */
  agents: AgentHandoffAgent[];
  /** 交接记录，按 from → to 关联代理 */
  handoffs: AgentHandoffGroup[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentHandoffLabels extends DataStateLabels {
  /** 标题右侧的统计 */
  summary: (agentCount: number, handoffCount: number) => string;
  /** 代理状态徽章 */
  status: Record<AgentHandoffStatus, string>;
  /** 正在执行任务时的后缀 */
  inProgress: string;
  /** 代理没有任务时的提示 */
  waitingTask: string;
  /** 分配任务按钮 */
  assign: string;
  /** 恢复丢失条目按钮 */
  restore: string;
  /** 随交接传递区块标题 */
  carried: string;
  /** 途中丢失区块标题 */
  lost: string;
  /** 一次交接没有条目时的提示 */
  emptyLeg: string;
}

export interface AgentHandoffBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 面板标题，默认「代理接力」 */
  title?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentHandoffLabels>;
  /** 覆盖成本格式化，默认 `$0.00` */
  formatCost?: (cost: number) => string;
  /** 覆盖耗时（秒）格式化，默认 `12.4s` / `2m 5s` */
  formatDuration?: (seconds: number) => string;
  /** 给空闲代理分配任务时触发；未提供时不渲染分配按钮 */
  onAssign?: (agentId: string) => void;
  /** 恢复丢失条目时触发；未提供时不渲染恢复按钮 */
  onRestore?: (itemId: string) => void;
}

export type AgentHandoffProps<TSource = AgentHandoffData> = AgentHandoffBaseProps &
  DataSourceProps<AgentHandoffData, TSource>;
