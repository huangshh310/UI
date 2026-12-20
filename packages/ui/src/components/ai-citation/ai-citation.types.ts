/**
 * AiCitation 的类型定义：RAG 检索来源数据模型、文案、受控状态与 Props。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type AiCitationVariant = "card" | "popover" | "inline";

/** 单条检索知识源 */
export interface AiCitationSource {
  id: string;
  index: number;
  title: string;
  domain: string;
  snippet: string;
  /** 匹配度评分：可传 0~100 数字或已格式化文本 */
  score?: number | string;
  badge?: string;
  /** 可选原文链接地址（仅允许 http / https） */
  url?: string;
  /** 可选文档更新或发布时间 */
  publishedAt?: Date | string | number;
}

/** 组件数据模型：可选 AI 回答正文与检索来源列表 */
export interface AiCitationData {
  /** 可选 AI 回答正文（展示行内角标与下方来源卡片的联动上下文） */
  answer?: string;
  /** 检索到的知识源列表 */
  sources: readonly AiCitationSource[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AiCitationLabels extends DataStateLabels {
  /** 来源条标题 */
  sourcesHeading: string;
  /** 行内角标按钮的无障碍名称 */
  citationBadge: (index: number) => string;
  /** 匹配度标签模板 */
  relevance: (score: string) => string;
  /** 原文外链按钮的无障碍名称 */
  openSource: (domain: string) => string;
  /** 文档更新时间文案 */
  updatedAt: (date: string) => string;
}

export interface AiCitationBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title" | "onSelect">, DataStatusProps {
  /** 可选顶部标题；非成功态时保持可见 */
  title?: ReactNode;
  /** 视觉布局形态：标准溯源卡（card）、磨砂浮层预览（popover）或无框内联条（inline） */
  variant?: AiCitationVariant;
  /** 受控的当前激活来源 ID */
  activeId?: string;
  /** 非受控的初始激活来源 ID */
  defaultActiveId?: string;
  /** 当前激活来源 ID 变化时触发 */
  onActiveIdChange?: (id: string) => void;
  /** 点击切换来源时回调对应的来源数据 */
  onSelect?: (source: AiCitationSource) => void;
  /** 覆盖数字型 score 的格式化（入参为数值） */
  formatValue?: (score: number) => string;
  /** 覆盖 publishedAt 的日期格式化 */
  formatDate?: (date: Date | string | number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AiCitationLabels>;
}

export type AiCitationProps<TSource = AiCitationData> = AiCitationBaseProps &
  DataSourceProps<AiCitationData, TSource>;
