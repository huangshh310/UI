/**
 * MemoryGraph 的类型定义：数据模型、文案、事件与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export interface MemoryAgent {
  id: string;
  name: string;
  subtitle?: string;
  logo?: ReactNode;
}

export interface MemoryArtifact {
  name: string;
  kind?: string;
  logo?: ReactNode;
  href?: string;
}

export interface Memory {
  id: string;
  text: string;
  source?: string;
  tag?: string;
  artifact?: MemoryArtifact;
  via?: string;
  replaces?: string;
  outdated?: boolean;
  related?: readonly string[];
  learned?: number;
  uses?: number;
  disabled?: boolean;
}

export interface MemoryTool {
  id: string;
  name: string;
  logo?: ReactNode;
  access?: string;
  scope?: string;
  note?: string;
  used?: number;
  calls?: number;
  disabled?: boolean;
}

/** 组件数据模型：中心智能体、记忆列表与已连接工具 */
export interface MemoryGraphData {
  agent: MemoryAgent;
  memories: readonly Memory[];
  tools: readonly MemoryTool[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface MemoryGraphLabels extends DataStateLabels {
  /** 无数据且未传 title 时的默认标题 */
  title: string;
  /** 有数据且未传 title 时的默认标题 */
  agentTitle: (agentName: string) => string;
  memoryCount: (count: number) => string;
  toolCount: (count: number) => string;
  moreMemories: (count: number) => string;
  moreTools: (count: number) => string;
  memoriesHeading: string;
  toolsHeading: string;
  learning: string;
  usingTools: (names: string) => string;
  recallingCount: (count: number) => string;
  connectedTool: (name: string) => string;
  usingTool: (name: string) => string;
  learnedMemory: (text: string) => string;
  recallingMemory: (text: string) => string;
  justNow: string;
  minutesAgo: (minutes: number) => string;
  hoursAgo: (hours: number) => string;
  daysAgo: (days: number) => string;
  disabled: string;
  recalling: string;
  outdated: string;
  using: string;
  active: string;
  addResourceHint: string;
  addResourceTitle: (agentName: string) => string;
  memoryBadge: string;
  relationFromTool: string;
  relationUpdatedTo: string;
  relationReplaces: string;
  relationRelated: string;
  relationSourceTool: string;
  learnedAt: (date: string) => string;
  lastUsedAt: (date: string) => string;
  memoryUses: (count: number) => string;
  toolCalls: (count: number) => string;
  forget: string;
  enableMemory: string;
  allowToolAccess: string;
  moreMemoriesTitle: string;
  moreToolsTitle: string;
  noMoreItems: string;
  entryRemoved: string;
  close: string;
  addFilesLabel: string;
  dropFiles: string;
  or: string;
  chooseFiles: string;
  connect: string;
  connectTools: string;
  allToolsConnected: string;
  noToolsAvailable: string;
}

export interface MemoryGraphBaseProps
  extends
    Omit<ComponentProps<"section">, "onSelect" | "onToggle" | "children" | "title">,
    DataStatusProps {
  /** 正在调用的工具 id 列表 */
  using?: readonly string[];
  /** 正在回忆的记忆 id 列表 */
  recalling?: readonly string[];
  /** 顶部标题，非成功态保持可见 */
  title?: string;
  /** 计算相对时间的基准时间戳（毫秒） */
  now?: number;
  /** 覆盖详情中的绝对日期格式 */
  formatDate?: (ms: number) => string;
  /** 可连接的工具目录，与 onAddTool 配合使用 */
  catalog?: readonly MemoryTool[];
  /** 受控的当前选中记忆 id；传 null 表示未选中记忆 */
  selectedMemoryId?: string | null;
  /** 非受控模式的初始选中记忆 id */
  defaultSelectedMemoryId?: string;
  /** 覆盖组件内部文案 */
  labels?: Partial<MemoryGraphLabels>;
  /** 选中或取消选中记忆时触发 */
  onSelect?: (memory: Memory | null) => void;
  /** 切换记忆或工具启用状态时触发 */
  onToggle?: (kind: "memory" | "tool", id: string, enabled: boolean) => void;
  /** 点击遗忘记忆时触发 */
  onForget?: (memory: Memory) => void;
  /** 连接目录工具时触发 */
  onAddTool?: (tool: MemoryTool) => void;
  /** 拖放或选择文件时触发 */
  onAddFiles?: (files: File[]) => void;
}

export type MemoryGraphProps<TSource = MemoryGraphData> = MemoryGraphBaseProps &
  DataSourceProps<MemoryGraphData, TSource>;
