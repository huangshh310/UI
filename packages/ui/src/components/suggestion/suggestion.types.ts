/**
 * Suggestion 的类型定义：空态场景灵感卡片组、垂直追问列表与回合末流式追问胶囊条。
 * 建议数据由使用者经 data 提供（可经 adapter 从自有结构转换），组件不内置任何建议词。
 */
import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type SuggestionsVariant = "pills" | "cards" | "list";
export type SuggestionSize = "sm" | "md";
export type SuggestionSurface = "default" | "ghost" | "glass";
export type SuggestionPillVariant = "default" | "ghost" | "signal";
export type SuggestionsColumns = 1 | 2 | 3;

export interface SuggestionItem {
  id: string;
  /** 展示标题或胶囊短句 */
  label: string;
  /** 点击后实际提交或回填的完整提示词（省略时回退为 label） */
  prompt?: string;
  /** 卡片或列表形态下的补充说明 */
  description?: string;
  /** 可选分类标签（卡片形态支持按分类筛选） */
  category?: string;
  /** 可选右侧或行尾等宽徽章（如快捷键或推荐标识） */
  badge?: string;
  /** 可选前置图标 */
  icon?: ReactNode;
}

/** Suggestions 的数据模型：建议条目列表 */
export type SuggestionsData = SuggestionItem[];

/** Suggestions 内部生成的全部文案 */
export interface SuggestionsLabels extends DataStateLabels {
  /** 分类筛选中「全部」选项的文字 */
  allCategory: string;
  /** 分类筛选组的无障碍名称 */
  categoryGroup: string;
}

export interface SuggestionsBaseProps
  extends Omit<ComponentProps<"div">, "onSelect">, DataStatusProps {
  /** 视觉形态：pills 紧凑追问胶囊条，cards 空态灵感卡片网格，list 简洁追问列表 */
  variant?: SuggestionsVariant;
  /** 尺寸密度，默认 md */
  size?: SuggestionSize;
  /** 容器与卡片表面质感，默认 default */
  surface?: SuggestionSurface;
  /** pills 形态下是否启用单行横向滚动轨道，默认 false */
  scrollable?: boolean;
  /** cards 形态下的桌面栅格列数，默认 2 */
  columns?: SuggestionsColumns;
  /** 选中某条建议时的回调，返回对应的完整 prompt 文本与原始条目 */
  onSelect?: (prompt: string, item?: SuggestionItem) => void;
  /** 是否在卡片形态顶部展示分类筛选胶囊，默认 true */
  showCategoryFilter?: boolean;
  /** 受控的当前分类；null 表示全部 */
  category?: string | null;
  /** 非受控的初始分类；默认 null（全部） */
  defaultCategory?: string | null;
  /** 切换分类筛选时触发；null 表示全部 */
  onCategoryChange?: (category: string | null) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<SuggestionsLabels>;
}

export type SuggestionsProps<TSource = SuggestionsData> = SuggestionsBaseProps &
  DataSourceProps<SuggestionsData, TSource>;

export interface SuggestionProps extends Omit<ComponentProps<"button">, "onSelect"> {
  /** 该建议对应的提示词文本 */
  suggestion: string;
  /** 点击选中回调 */
  onSelect?: (suggestion: string) => void;
  /** 胶囊外观风格，默认 default */
  variant?: SuggestionPillVariant;
  /** 胶囊尺寸，默认 md */
  size?: SuggestionSize;
  /** 可选尾部等宽徽章 */
  badge?: string;
  /** 前置微图标 */
  icon?: ReactNode;
}
