/**
 * AiSubagents 的公开类型定义：子代理列表数据模型、文案、状态与回调契约。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AiSubagentStatus = "running" | "queued" | "completed" | "stopped" | "failed";

export type AiSubagentsVariant = "card" | "seamless";

export interface AiSubagentStep {
  id: string;
  label: string;
  detail?: string;
  status?: "running" | "done";
}

export interface AiSubagentItem {
  id: string;
  /** 子代理角色前缀（如 Explore / General / Review） */
  role: string;
  /** 当前子任务标题 */
  task: string;
  /** 当前动作或等待提示 */
  activity: string;
  /** 执行状态 */
  status: AiSubagentStatus;
  /** 模型名称标签（如 Haiku 4.5 / Sonnet 4.5） */
  model: string;
  /** 已调用工具次数 */
  toolUses?: number;
  /** 耗时（如 1.4s） */
  duration?: string;
  /** 展开后展示的轨迹步骤 */
  steps?: readonly AiSubagentStep[];
  /** 完成后摘要 */
  summary?: string;
}

/** 列表数据模型别名 */
export type AiSubagentsData = readonly AiSubagentItem[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiSubagentsLabels extends DataStateLabels {
  /** 非成功态默认标题 */
  title: string;
  /** 有运行中子代理时的标题 */
  runningHeadline: (running: string, total: string) => string;
  /** 仅有排队中子代理时的标题 */
  queuedHeadline: (remaining: string, total: string) => string;
  /** 全部结束时的标题 */
  completedHeadline: (done: string, total: string) => string;
  /** 完成计数徽章 */
  completedBadge: (done: string, total: string) => string;
  /** 展开/折叠整个列表按钮的无障碍标签 */
  expandList: string;
  collapseList: string;
  /** 全部停止按钮文案 */
  stopAll: string;
  /** 单条停止按钮无障碍标签 */
  stopAgent: (task: string) => string;
  /** 展开/收起单条详情按钮无障碍标签 */
  expandAgent: (task: string) => string;
  collapseAgent: (task: string) => string;
  /** 工具调用次数文案 */
  toolUses: (count: string) => string;
  /** 步骤完成态文案 */
  stepDone: string;
  /** 步骤进行中态文案 */
  stepRunning: string;
}

export interface AiSubagentsBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 可选自定义标题；非成功态下保持头部框架可见 */
  title?: ReactNode;
  /** 总耗时文本；省略时不展示 */
  elapsed?: string;
  /** 受控的列表展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态，默认 true */
  defaultOpen?: boolean;
  /** 展开或折叠列表时触发 */
  onOpenChange?: (open: boolean) => void;
  /** 受控的已展开行 ID 列表 */
  expandedIds?: readonly string[];
  /** 非受控的初始展开行 ID 列表 */
  defaultExpandedIds?: readonly string[];
  /** 展开或收起单行详情时触发 */
  onExpandedIdsChange?: (ids: string[]) => void;
  /** 容器视觉风格：带轻量卡片边框（card）或无框嵌入对话流（seamless） */
  variant?: AiSubagentsVariant;
  /** 覆盖计数与工具调用次数的数字格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiSubagentsLabels>;
  /** 停止单个子代理回调；未提供时不渲染单条停止按钮 */
  onStopAgent?: (agentId: string, agent: AiSubagentItem) => void;
  /** 停止全部活跃子代理回调；未提供时不渲染全部停止按钮 */
  onStopAll?: () => void;
}

export type AiSubagentsProps<TSource = AiSubagentsData> = AiSubagentsBaseProps &
  DataSourceProps<AiSubagentsData, TSource>;
