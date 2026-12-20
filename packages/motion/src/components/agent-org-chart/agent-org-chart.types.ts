import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type OrgNodeKind = "person" | "agent";
export type OrgAgentStatus = "working" | "waiting" | "idle";

export interface OrgTool {
  name: string;
  logo?: ReactNode;
}

export interface OrgNode {
  id: string;
  kind: OrgNodeKind;
  name: string;
  parent?: string;
  role?: string;
  avatar?: string;
  model?: string;
  logo?: ReactNode;
  tools?: OrgTool[];
  status?: OrgAgentStatus;
  task?: string;
  color?: string;
}

export interface OrgEscalation {
  id: string;
  from: string;
  to?: string;
  label?: string;
}

/** 组件数据模型：组织节点与升级请求 */
export interface AgentOrgChartData {
  nodes: OrgNode[];
  escalations?: OrgEscalation[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentOrgChartLabels extends DataStateLabels {
  waitingCount: (count: number) => string;
  summary: (people: number, working: number, agents: number) => string;
  escalationAnnounce: (from: string, to: string, label?: string) => string;
  requestConfirm: (from: string) => string;
  managesPeople: (count: number) => string;
  ownsAgents: (count: number) => string;
  independent: string;
  defaultRole: string;
  defaultModel: string;
  toolsSummary: (names: string) => string;
  pendingSummary: (items: string) => string;
  statusWorking: string;
  statusWaiting: string;
  statusIdle: string;
  reportsTo: string;
  owner: string;
  currentTask: string;
  subAgents: (count: number) => string;
  toolsTitle: string;
  reply: string;
  approve: string;
  closeDetail: string;
}

export interface AgentOrgChartBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 卡片标题，同时作为区域与树的可访问名称 */
  title?: ReactNode;
  /** 受控的详情节点 id；null 表示关闭 */
  selectedId?: string | null;
  /** 非受控的初始详情节点 id */
  defaultSelectedId?: string | null;
  /** 打开或关闭节点详情时触发，关闭时为 null */
  onSelectedIdChange?: (id: string | null) => void;
  /** 提供时升级请求渲染「批准」按钮 */
  onApprove?: (escalation: OrgEscalation) => void;
  /** 提供时升级请求渲染「回复」按钮 */
  onReply?: (escalation: OrgEscalation) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentOrgChartLabels>;
}

export type AgentOrgChartProps<TSource = AgentOrgChartData> = AgentOrgChartBaseProps &
  DataSourceProps<AgentOrgChartData, TSource>;
