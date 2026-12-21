/**
 * AskFilter 的公开类型定义：自然语言筛选输入、连线胶囊、歧义消解与多义项切换。
 */
import type { ComponentProps, ReactNode, Ref } from "react";

export interface AskFilterItem {
  /** 筛选条件唯一标识 */
  id: string;
  /** 字段标识（用于业务侧匹配过滤） */
  field: string;
  /** 可选字段展示名称 */
  fieldLabel?: string;
  /** 筛选值展示文案 */
  value: string;
  /** 透传给业务侧的原始筛选值或结构化载荷 */
  raw?: unknown;
}

export interface AskFilterReading {
  /** 释义唯一标识 */
  id: string;
  /** 胶囊与选项中展示的简称 */
  label: string;
  /** 释义弹层右侧补充说明（例如阈值或范围） */
  detail?: string;
  /** 选中该释义后产出的结构化筛选条件 */
  filter: AskFilterItem;
}

export interface AskFilterClause {
  /** 分句唯一标识 */
  id: string;
  /** 对应输入句中的原始短语（用于下划线与连线定位） */
  phrase: string;
  /** 可选显式起止字符索引（缺省时按短语顺序自动定位） */
  start?: number;
  end?: number;
  /** 胶囊左侧字段前缀（如 latency、服务、状态码） */
  field: string;
  /** 候选释义列表（多项时支持切换或消解） */
  readings: AskFilterReading[];
  /** 当前选中的释义下标；缺省且存在多项释义时进入待消解态 */
  selectedIndex?: number;
  /** 待消解态的追问文案（例如「多慢才算慢？」） */
  question?: string;
  /** 待消解态胶囊值文案（缺省时回退为 `${phrase}?`） */
  unsureLabel?: string;
}

export type AskFilterReader = (
  text: string,
  signal: AbortSignal,
) => Promise<AskFilterClause[]> | AskFilterClause[];

export interface AskFilterData {
  /** 顶部左侧数据集标识 */
  label?: string;
  /** 无筛选条件时的总记录数 */
  total: number;
  /** 无筛选条件时的结果单位文案 */
  unit?: string;
  /** 空白态推荐问句列表 */
  suggestions?: string[];
  /** 自然语言解析器，支持 AbortSignal 中断 */
  read: AskFilterReader;
  /** 给定已生效筛选条件返回匹配数量（消解时按候选项逐一调用以计算区间） */
  count: (filters: AskFilterItem[]) => number;
  /** 将已生效条件转译为自然语言回读文案 */
  readback?: (filters: AskFilterItem[]) => string;
}

export interface AskFilterLabels {
  /** 输入框占位提示 */
  placeholder: string;
  /** 提交按钮无障碍标签 */
  submit: string;
  /** 中断解析按钮无障碍标签 */
  stop: string;
  /** 解析进行中状态文案 */
  reading: string;
  /** 解析进行中底部提示文案 */
  readingHint: string;
  /** 输入匹配推荐问句时的快捷键提示 */
  tabHint: string;
  /** 输入与推荐问句完全一致时的快捷键提示 */
  enterHint: string;
  /** 空白态推荐问句前缀 */
  tryPrefix: string;
  /** 清空按钮文案 */
  clear: string;
  /** 空白态引导提示 */
  emptyHint: string;
  /** 修改输入尚未重新提交时的提示 */
  dirtyHint: string;
  /** 已筛选回读前缀 */
  showingPrefix: string;
  /** 无命中规则时的回读文案 */
  showingEverything: string;
  /** 总数后缀格式化 */
  ofTotal: (formattedTotal: string) => string;
  /** 释义弹层标题模板 */
  readingsHeading: (phrase: string) => string;
  /** 释义弹层无障碍名称模板 */
  readingsAriaLabel: (phrase: string) => string;
  /** 解析异常时的兜底错误文案 */
  errorFallback: string;
}

export interface AskFilterHandle {
  /** 写入查询文本（不自动提交） */
  type: (text: string) => void;
  /** 提交当前或指定查询文本并触发解析 */
  submit: (text?: string) => Promise<void>;
  /** 选中当前待消解分句的第 index 个候选项 */
  answer: (optionIndex: number) => void;
  /** 打开指定分句的多义项选择弹层 */
  open: (clauseId: string) => void;
  /** 将指定分句切换到第 readingIndex 个释义 */
  choose: (clauseId: string, readingIndex: number) => void;
  /** 清空输入文本与全部筛选条件 */
  clear: () => void;
}

export interface AskFilterProps extends Omit<ComponentProps<"div">, "onSubmit"> {
  /** 聚合数据对象；与平铺属性同时传入时，平铺属性优先级更高 */
  data?: AskFilterData;
  /** 顶部左侧数据集标识 */
  label?: string;
  /** 输入框占位提示 */
  placeholder?: string;
  /** 自然语言解析器，支持 AbortSignal 中断 */
  read?: AskFilterReader;
  /** 给定筛选条件返回匹配数量 */
  count?: (filters: AskFilterItem[]) => number;
  /** 无筛选条件时的总记录数 */
  total?: number;
  /** 无筛选条件时的结果单位文案 */
  unit?: string;
  /** 将已生效筛选条件转译为自然语言回读文案 */
  readback?: (filters: AskFilterItem[]) => string;
  /** 空白态推荐问句 */
  suggestions?: string[];
  /** 非受控初始输入文本 */
  defaultQuery?: string;
  /** 非受控初始分句列表（可用于首屏直接展示解析或待消解态） */
  defaultClauses?: AskFilterClause[];
  /** 禁用输入与全部交互 */
  disabled?: boolean;
  /** 只读态：阻止修改查询与切换释义 */
  readOnly?: boolean;
  /** 外部注入的错误提示 */
  error?: ReactNode;
  /** 覆盖组件内部全部文案 */
  labels?: Partial<AskFilterLabels>;
  /** 命令式控制句柄 */
  handleRef?: Ref<AskFilterHandle>;
  /** 已生效筛选条件变更回调 */
  onFilters?: (filters: AskFilterItem[]) => void;
  /** 输入文本变化回调 */
  onQueryChange?: (query: string) => void;
  /** 分句状态变化回调 */
  onClausesChange?: (clauses: AskFilterClause[]) => void;
  /** 可选下方内容插槽（如实时过滤的数据表或结果列表） */
  children?: ReactNode;
}
