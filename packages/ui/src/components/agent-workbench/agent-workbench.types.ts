/**
 * AgentWorkbench 的类型定义：工作台数据模型、文案、事件与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type WorkbenchDetail = { label: string; value: string };

export interface WorkbenchTool {
  id: string;
  name: string;
  logo?: ReactNode;
  scope?: string;
  last?: string;
  when?: string;
  details?: readonly WorkbenchDetail[];
}

export interface WorkbenchFile {
  id: string;
  name: string;
  logo?: ReactNode;
  meta?: string;
  details?: readonly WorkbenchDetail[];
}

export interface WorkbenchStep {
  id: string;
  text?: string;
  /** 步骤指向的对象："user"、"files" 或工具 id */
  at?: string;
  running?: boolean;
}

/** 发起请求的用户 */
export interface WorkbenchUser {
  name: string;
  message: string;
  /** 头像地址，仅允许 http / https */
  photo?: string;
  /** 自定义头像节点，优先于 photo */
  avatar?: ReactNode;
}

/** 执行请求的智能体 */
export interface WorkbenchAgent {
  id: string;
  name: string;
  subtitle?: string;
  details?: readonly WorkbenchDetail[];
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface AgentWorkbenchData {
  user: WorkbenchUser;
  agent: WorkbenchAgent;
  tools?: readonly WorkbenchTool[];
  files?: readonly WorkbenchFile[];
  /** 按时间追加的执行步骤 */
  steps?: readonly WorkbenchStep[];
  /** 当前读取的文件 id */
  reading?: string;
  /** 执行结束：清除活动高亮，保留调用记录 */
  done?: boolean;
}

/**
 * 详情卡标识：智能体为 "agent"，文件为 `file:<id>`，工具为 `tool:<id>`，
 * 溢出汇总为 "more:files" / "more:tools"；null 表示没有打开的详情卡。
 */
export type WorkbenchSelection = string | null;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentWorkbenchLabels extends DataStateLabels {
  progress: string;
  waiting: string;
  processing: string;
  completed: string;
  idle: string;
  working: string;
  current: string;
  progressFact: string;
  completedSteps: (count: number) => string;
  toolsUsed: string;
  toolsUsedValue: (used: number, total: number) => string;
  reading: string;
  uploadedFiles: string;
  fileCount: (count: number) => string;
  notCalled: string;
  noRecord: string;
  calling: string;
  used: string;
  ready: string;
  thisRequest: string;
  details: (name: string) => string;
  moreFiles: (count: number) => string;
  moreTools: (count: number) => string;
  moreFilesShort: (count: number) => string;
  moreToolsShort: (count: number) => string;
  openFile: string;
  openTool: string;
}

export interface AgentWorkbenchBaseProps
  extends Omit<ComponentProps<"section">, "children">, DataStatusProps {
  /** 工作台区域的无障碍名称 */
  title?: string;
  /** 受控：当前打开的详情卡 */
  selected?: WorkbenchSelection;
  /** 非受控：初始打开的详情卡 */
  defaultSelected?: WorkbenchSelection;
  /** 打开或关闭详情卡时触发 */
  onSelectedChange?: (selected: WorkbenchSelection) => void;
  /** 提供时文件详情卡渲染「打开文件」按钮 */
  onOpenFile?: (file: WorkbenchFile) => void;
  /** 提供时工具详情卡渲染「打开工具」按钮 */
  onOpenTool?: (tool: WorkbenchTool) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentWorkbenchLabels>;
}

export type AgentWorkbenchProps<TSource = AgentWorkbenchData> = AgentWorkbenchBaseProps &
  DataSourceProps<AgentWorkbenchData, TSource>;
