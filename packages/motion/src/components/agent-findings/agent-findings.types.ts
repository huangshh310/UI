import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

/** 智能体检查状态 */
export type FindingAgentStatus = "running" | "done" | "failed" | "paused";

/** 发现的严重程度 */
export type FindingSeverity = "critical" | "warning" | "note";

export interface FindingAgent {
  id: string;
  name: string;
  model?: string;
  avatar?: ReactNode;
  step?: string;
  done: number;
  total: number;
  status?: FindingAgentStatus;
}

export interface Finding {
  id: string;
  agentId: string;
  title: string;
  severity: FindingSeverity;
  location?: string;
  at: number;
}

/** 组件数据模型：参与检查的智能体与它们上报的发现 */
export interface AgentFindingsData {
  agents: readonly FindingAgent[];
  findings: readonly Finding[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentFindingsLabels extends DataStateLabels {
  /** 默认标题 */
  title: string;
  status: Record<FindingAgentStatus, string>;
  severity: Record<FindingSeverity, string>;
  /** 头部检查进度 */
  checks: (done: number, total: number) => string;
  agentList: string;
  latest: string;
  noFindings: string;
  clearFilter: (agent: string) => string;
  /** 发现距今的时间 */
  relativeTime: (seconds: number) => string;
}

export interface AgentFindingsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 标题；省略时使用 labels.title */
  title?: ReactNode;
  /** 最新发现最多展示的行数 */
  rows?: number;
  /** 计算相对时间使用的当前时间戳；省略时每秒读取系统时钟 */
  now?: number;
  /** 受控的筛选智能体 id，null 表示不筛选 */
  filter?: string | null;
  /** 非受控的初始筛选 */
  defaultFilter?: string | null;
  onFilterChange?: (agentId: string | null) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentFindingsLabels>;
  /** 提供时发现条目可点击打开 */
  onOpen?: (finding: Finding) => void;
}

export type AgentFindingsProps<TSource = AgentFindingsData> = AgentFindingsBaseProps &
  DataSourceProps<AgentFindingsData, TSource>;
