/**
 * AgentHandoff 的类型定义：任务在多个代理之间接力，记录每次交接带走了什么、丢掉了什么。
 */
import type { ComponentProps, ReactNode } from "react";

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

export interface AgentHandoffProps extends Omit<ComponentProps<"section">, "title"> {
  /** 按接力顺序排列的代理 */
  agents: AgentHandoffAgent[];
  /** 交接记录，按 from → to 关联代理 */
  handoffs: AgentHandoffGroup[];
  /** 给空闲代理分配任务时触发 */
  onAssign?: (agentId: string) => void;
  /** 恢复丢失条目时触发 */
  onRestore?: (itemId: string) => void;
  /** 面板标题，默认「代理接力」 */
  title?: string;
}
