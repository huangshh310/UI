import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type PromptLibrarySurface = "clean" | "classic";

export type PromptCategoryTone = "blue" | "violet" | "amber" | "green" | "gray";

export interface PromptVariableMeta {
  description?: string;
  default?: string;
}

export interface PromptTemplate {
  id: string;
  title: string;
  category?: string;
  tone?: PromptCategoryTone;
  /** 包含 {varName} 占位符的模板正文 */
  body: string;
  variables?: Record<string, PromptVariableMeta>;
}

/** 列表条目别名 */
export type PromptLibraryItem = PromptTemplate;

/** 组件数据模型：提示词模板列表，可由使用者直接提供或经 adapter 转换 */
export type PromptLibraryData = readonly PromptTemplate[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PromptLibraryLabels extends DataStateLabels {
  defaultTitle: string;
  searchPlaceholder: string;
  searchAria: string;
  noMatches: string;
  preview: string;
  filledProgress: (filled: number, total: number) => string;
  tokenEstimate: (tokens: string) => string;
  copy: string;
  copied: string;
  useAction: string;
}

export interface PromptLibraryBaseProps
  extends
    Omit<ComponentProps<"article">, "onSelect" | "onCopy" | "title" | "children">,
    DataStatusProps {
  /** 受控的当前选中模板 ID */
  value?: string;
  /** 非受控的初始选中模板 ID */
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  /** 受控的搜索关键词 */
  query?: string;
  /** 非受控的初始搜索关键词 */
  defaultQuery?: string;
  onQueryChange?: (query: string) => void;
  /** 使用当前组装完成的提示词；未提供时不渲染该入口 */
  onUse?: (prompt: string, template: PromptTemplate, values: Record<string, string>) => void;
  /** 复制当前组装完成的提示词；未提供时不渲染该入口 */
  onCopy?: (prompt: string) => void;
  /** 面板标题 */
  title?: ReactNode;
  /** 覆盖 Token 估算值格式化 */
  formatValue?: (tokens: number) => string;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<PromptLibraryLabels>;
  surface?: PromptLibrarySurface;
}

export type PromptLibraryProps<TSource = PromptLibraryData> = PromptLibraryBaseProps &
  DataSourceProps<PromptLibraryData, TSource>;
