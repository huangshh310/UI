import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type SpotlightSearchSize = "md" | "lg";

export interface SpotlightSearchItem {
  id: string;
  title: string;
  description?: string;
  category: string;
  shortcut?: string;
  /** 可选条目前置图标 */
  icon?: ReactNode;
  /** 预览分栏底部的补充元信息 */
  meta?: string;
  /** 右侧预览分栏展示的摘要 */
  preview?: string;
}

/** 组件数据模型：候选搜索条目列表 */
export type SpotlightSearchData = readonly SpotlightSearchItem[];

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SpotlightSearchLabels extends DataStateLabels {
  /** 弹层无障碍标题 */
  dialogTitle: string;
  /** 默认触发按钮文案 */
  trigger: string;
  /** 搜索输入框的无障碍名称 */
  inputAriaLabel: string;
  /** 搜索输入框的默认占位文案 */
  placeholder: string;
  /** 清空搜索按钮的无障碍名称 */
  clearSearch: string;
  /** 全部分类筛选标签 */
  allCategory: string;
  /** 最近搜索前缀文案 */
  recentPrefix: string;
  /** 有数据但筛选后无匹配时的提示文案 */
  noMatch: string;
  /** 预览分栏缺少摘要时的默认文案 */
  previewFallback: string;
  /** 预览分栏底部缺少元信息时的默认文案 */
  metaFallback: string;
  /** 底部键盘上下切换提示 */
  navigateHint: string;
  /** 底部键盘回车打开提示 */
  openHint: string;
  /** 底部结果计数文案 */
  resultCount: (count: number) => string;
}

export interface SpotlightSearchBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect">, DataStatusProps {
  /** 受控打开状态 */
  open?: boolean;
  /** 初始打开状态 */
  defaultOpen?: boolean;
  /** 打开状态回调 */
  onOpenChange?: (open: boolean) => void;
  /** 受控搜索词 */
  query?: string;
  /** 非受控初始搜索词 */
  defaultQuery?: string;
  /** 搜索词变更回调 */
  onQueryChange?: (query: string) => void;
  /** 受控分类筛选；空字符串表示全部 */
  category?: string;
  /** 非受控初始分类筛选；默认空字符串（全部） */
  defaultCategory?: string;
  /** 分类筛选变更回调 */
  onCategoryChange?: (category: string) => void;
  /** 触发按钮文案；传 null 时隐藏触发按钮 */
  triggerLabel?: ReactNode | null;
  /** 触发按钮右侧展示的快捷键键帽提示 */
  shortcutHint?: string;
  /** 是否注册全局快捷键打开（默认 false，避免多实例冲突） */
  enableGlobalShortcut?: boolean;
  /** 全局快捷键字母，默认 k */
  shortcutKey?: string;
  /** 搜索占位提示 */
  placeholder?: string;
  /** 弹窗宽度预设 */
  size?: SpotlightSearchSize;
  /** 是否显示底部键盘导航与结果计数栏 */
  showFooter?: boolean;
  /** 最近搜索关键词胶囊 */
  recentQueries?: readonly string[];
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<SpotlightSearchLabels>;
  /** 选中回调 */
  onSelect?: (item: SpotlightSearchItem) => void;
}

export type SpotlightSearchProps<TSource = SpotlightSearchData> = SpotlightSearchBaseProps &
  DataSourceProps<SpotlightSearchData, TSource>;
