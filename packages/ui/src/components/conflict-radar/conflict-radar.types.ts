/**
 * ConflictRadar 的类型定义：每个智能体一列、每个文件一行，重叠编辑即冲突。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 智能体运行状态 */
export type RadarAgentStatus = "running" | "done";

/** 一列智能体 */
export interface RadarAgent {
  id: string;
  name: string;
  /** 模型名，悬停卡片中与分支一起显示 */
  model?: string;
  /** 分支名 */
  branch?: string;
  /** 头像内容（图标或字母），缺省取名字首字母 */
  logo?: ReactNode;
  status?: RadarAgentStatus;
}

/** 一个智能体对某文件的一段编辑 */
export interface RadarEdit {
  agentId: string;
  /** 闭区间行号 [from, to] */
  lines: [number, number];
  /** 冲突时供人选择的一句话方案 */
  summary?: string;
  /** 仍在写入：条形扫光、状态显示 Writing… */
  active?: boolean;
}

/** 一行文件 */
export interface RadarFile {
  path: string;
  edits: RadarEdit[];
}

/** 文件行状态：存在重叠编辑为 conflict，选定方案后为 settled */
export type RadarFileState = "conflict" | "settled" | "clean";

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface ConflictRadarData {
  agents: RadarAgent[];
  files: RadarFile[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ConflictRadarLabels extends DataStateLabels {
  title: string;
  table: string;
  fileHeader: string;
  legendChanged: string;
  legendConflict: string;
  legendKept: string;
  cellChanged: string;
  cellConflict: string;
  cellKept: string;
  cellLeftOut: string;
  cellWriting: string;
  cellNoChange: (agentName: string) => string;
  cellOverlaps: (names: string) => string;
  rowConflictPrefix: string;
  rowKeptPrefix: string;
  agentRunning: string;
  agentDone: string;
  statFile: (count: number) => string;
  statConflict: (count: number) => string;
  statKept: string;
  lines: (from: number, to: number) => string;
  pickSettled: string;
  pickPrompt: string;
  pickWaysLabel: (path: string) => string;
  watching: (count: number) => string;
  mergeMerged: string;
  mergeUnresolved: (count: number) => string;
  mergeWaiting: (count: number) => string;
  mergeReady: (branches: number) => string;
}

export interface ConflictRadarBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 顶栏标题，缺省使用 labels.title */
  title?: ReactNode;
  /** 受控的每文件选定方案：path -> agentId */
  resolved?: Record<string, string>;
  /** 非受控的初始选定方案 */
  defaultResolved?: Record<string, string>;
  /** 选定方案映射变化时回调 */
  onResolvedChange?: (resolved: Record<string, string>) => void;
  /** 选定某个方案时回调 */
  onResolve?: (path: string, agentId: string) => void;
  /** 受控的当前聚焦冲突文件路径 */
  focusedPath?: string | null;
  /** 非受控的初始聚焦冲突文件路径 */
  defaultFocusedPath?: string | null;
  /** 聚焦冲突文件变化时回调 */
  onFocusedPathChange?: (path: string | null) => void;
  /** 是否已完成合并（由外部合并结果控制） */
  merged?: boolean;
  /** 点击 Merge 时回调；未提供时不渲染合并按钮 */
  onMerge?: (resolved: Record<string, string>) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<ConflictRadarLabels>;
}

export type ConflictRadarProps<TSource = ConflictRadarData> = ConflictRadarBaseProps &
  DataSourceProps<ConflictRadarData, TSource>;
