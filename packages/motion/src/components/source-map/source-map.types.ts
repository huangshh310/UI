import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type SourceMapSurface = "clean" | "classic";

/** 不在原文中的字段的外部来源 */
export interface SourceFieldOrigin {
  source: string;
  call?: string;
  record?: string;
}

export interface SourceField {
  id: string;
  label: string;
  type: string;
  value?: string;
  /** 原文中的引用片段；命中时与原文配色高亮 */
  quote?: string;
  from?: SourceFieldOrigin;
  /** 纠错信息：fixed 为纠正后的值 */
  flag?: { fixed?: string };
}

/** 一份输入文档及其提取字段：组件数据模型的列表条目 */
export interface SourceMapItem {
  id: string;
  title: string;
  text: string;
  fields: readonly SourceField[];
  /** 文档来源名称，默认 labels.inputSource */
  source?: string;
  meta?: string;
}

export interface SourceMapModel {
  id: string;
  name: string;
  subtitle?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface SourceMapLabels extends DataStateLabels {
  /** 文档未提供 source 时的来源名称 */
  inputSource: string;
  inputCaption: string;
  /** 未提供 model 时的提取器名称 */
  modelName: string;
  modelSubtitle: string;
  prevDoc: string;
  nextDoc: string;
  play: string;
  pause: string;
  pager: (index: number, total: number) => string;
  /** 输出卡片计数：命中原文的字段数 / 字段总数 */
  matched: (matched: number, total: number) => string;
  fixed: string;
  fromSource: string;
  notInSource: string;
}

export interface SourceMapBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onSelect">, DataStatusProps {
  model?: SourceMapModel;
  /** 受控的当前文档序号 */
  docIndex?: number;
  /** 非受控的初始文档序号 */
  defaultDocIndex?: number;
  /** 翻页或轮播切换文档时回调 */
  onDocIndexChange?: (index: number) => void;
  /** 受控的自动轮播状态 */
  playing?: boolean;
  /** 非受控的初始自动轮播状态 */
  defaultPlaying?: boolean;
  onPlayingChange?: (playing: boolean) => void;
  /** 受控的选中字段 id，null 表示未选中 */
  selected?: string | null;
  /** 非受控的初始选中字段 */
  defaultSelected?: string | null;
  /** 选中字段变化时回调（点击字段或原文高亮片段） */
  onSelectedChange?: (fieldId: string | null) => void;
  /** 点击输出字段时回调该字段与所在文档 */
  onSelect?: (field: SourceField, doc: SourceMapItem) => void;
  surface?: SourceMapSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<SourceMapLabels>;
}

export type SourceMapProps<TSource = readonly SourceMapItem[]> = SourceMapBaseProps &
  DataSourceProps<readonly SourceMapItem[], TSource>;
