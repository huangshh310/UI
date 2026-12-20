import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

/** 智能体运行状态 */
export type FinderAgentStatus = "running" | "waiting" | "failed" | "done" | "idle";

export interface FinderAgent {
  id: string;
  name: string;
  status?: FinderAgentStatus;
  progress?: number;
  model?: string;
  logo?: ReactNode;
  task?: string;
  tokens?: number;
  cost?: number;
  updated?: string;
  children?: readonly FinderAgent[];
  files?: readonly FinderFile[];
}
export interface FinderFile {
  id: string;
  name: string;
  type?: string;
  logo?: ReactNode;
  tool?: string;
  detail?: string;
  size?: string;
  duration?: string;
  updated?: string;
  failed?: boolean;
  request?: string;
  response?: string;
}
export type FinderAction =
  | "open"
  | "info"
  | "quick-look"
  | "pause"
  | "start"
  | "restart"
  | "duplicate"
  | "copy-id"
  | "retry"
  | "copy-request"
  | "copy-response"
  | "remove";

/** 组件数据模型：根目录中的智能体树 */
export type AgentFinderData = readonly FinderAgent[];

/** 视图：图标或树形列表 */
export type AgentFinderView = "icons" | "list";

/** 需要格式化的数值类别 */
export type FinderValueKind = "tokens" | "cost";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentFinderLabels extends DataStateLabels {
  /** 智能体状态名称 */
  status: Record<FinderAgentStatus, string>;
  /** 菜单操作名称 */
  actions: Record<FinderAction, string>;
  /** 文件无扩展名时的类型名 */
  document: string;
  failed: string;
  succeeded: string;
  /** 目录内容摘要 */
  summary: (agents: number, files: number) => string;
  folderEmpty: string;
  noMatch: string;
  view: string;
  viewIcons: string;
  viewList: string;
  search: string;
  searchIn: (folder: string) => string;
  back: string;
  forward: string;
  close: string;
  itemCount: (total: number) => string;
  runningCount: (running: number) => string;
  agentCount: (total: number) => string;
  run: string;
  agents: string;
  toolCalls: string;
  failedCalls: string;
  tokens: string;
  cost: string;
  columnName: string;
  columnStatus: string;
  columnModel: string;
  columnSize: string;
  statusField: string;
  model: string;
  updated: string;
  tool: string;
  result: string;
  duration: string;
  caller: string;
  calledAt: string;
  info: string;
  details: (name: string) => string;
  agentKind: (summary: string) => string;
  requestAndResponse: string;
  request: string;
  response: string;
  errorResponse: string;
  noRequest: string;
  noResponse: string;
  copied: string;
  copyFailed: string;
}

export interface AgentFinderBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect" | "title">, DataStatusProps {
  /** 根目录名称，同时作为列表与搜索框的可访问名称 */
  title?: string;
  subtitle?: string;
  /** 受控视图 */
  view?: AgentFinderView;
  /** 非受控的初始视图 */
  defaultView?: AgentFinderView;
  onViewChange?: (view: AgentFinderView) => void;
  /** 受控的当前目录搜索词 */
  query?: string;
  /** 非受控的初始搜索词 */
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** 覆盖词元数与费用的展示格式 */
  formatValue?: (value: number, kind: FinderValueKind) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentFinderLabels>;
  onOpen?: (agent: FinderAgent) => void;
  onOpenFile?: (file: FinderFile, agent: FinderAgent) => void;
  onSelect?: (agent: FinderAgent | null, file?: FinderFile) => void;
  /** 菜单业务操作；未提供时菜单只保留打开、预览与复制 */
  onAction?: (action: FinderAction, agent: FinderAgent, file?: FinderFile) => void;
  onArrange?: (
    positions: Record<string, { x: number; y: number }>,
    folder: FinderAgent | null,
  ) => void;
}

export type AgentFinderProps<TSource = AgentFinderData> = AgentFinderBaseProps &
  DataSourceProps<AgentFinderData, TSource>;
