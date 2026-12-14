/**
 * ContextMap 的类型定义：用矩形树图展示上下文窗口被哪些内容占满，以及压缩前后的变化。
 */
import type { ComponentProps, ReactNode } from "react";

/** 内容类型，决定色块 */
export type ContextMapKind = "system" | "tools" | "memory" | "file" | "chat" | "result" | "summary";

/** 一个占用块 */
export interface ContextMapBlock {
  /** 稳定标识 */
  id: string;
  /** 名称 */
  label: string;
  /** 类型 */
  kind: ContextMapKind;
  /** 占用 token 数 */
  tokens: number;
  /** 补充说明 */
  detail?: string;
  icon?: ReactNode;
  items?: { label: string; icon?: ReactNode }[];
  /** 嵌套子块（如文件下的每个文档），面积按 token 占比在大块内部细分 */
  children?: ContextMapBlock[];
  /** 压缩过渡中：块闪烁提示即将被合并 */
  compacting?: boolean;
}

/** 压缩前后的对照数据 */
export interface ContextMapCompaction {
  /** 压缩前的内容块 */
  before: ContextMapBlock[];
  /** 压缩后的内容块 */
  after: ContextMapBlock[];
  /** 节省的 token 数；缺省时按前后差值计算 */
  saved?: number;
  summarized?: string[];
}

/** 对照视图 */
export type ContextMapView = "before" | "after";

export interface ContextMapProps extends Omit<ComponentProps<"section">, "title" | "onSelect"> {
  /** 当前内容块；提供 compaction 时作为「合并后」的兜底 */
  blocks: ContextMapBlock[];
  /** 窗口上限 token */
  limit: number;
  /** 模型标识 */
  model?: string;
  /** 模型图标 */
  modelIcon?: ReactNode;
  agentSelector?: ReactNode;
  /** 压缩对照 */
  compaction?: ContextMapCompaction | null;
  /** 受控对照视图 */
  view?: ContextMapView;
  /** 非受控初始视图，默认 after */
  defaultView?: ContextMapView;
  /** 视图切换时触发 */
  onViewChange?: (view: ContextMapView) => void;
  /** 选中内容块时触发 */
  onSelect?: (blockId: string) => void;
  /** 面板标题，默认「上下文」 */
  title?: string;
}
