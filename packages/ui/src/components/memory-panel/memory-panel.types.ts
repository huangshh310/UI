/**
 * MemoryPanel 的类型定义：记忆条目、文案与 Props。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 一条记忆：组件数据模型的列表条目 */
export interface MemoryPanelItem {
  id: string;
  /** 记忆正文 */
  text: string;
  /** 所属分类 */
  category: string;
  /** 来源说明，例如「来自对话」 */
  source?: string;
  /** 已格式化的日期文本 */
  date?: string;
  /** 暂停后下次对话不再使用 */
  paused?: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface MemoryPanelLabels extends DataStateLabels {
  /** 总开关的可见文字与无障碍名称 */
  useMemory: string;
  /** 关闭总开关后的说明 */
  disabledNote: string;
  /** 条目元信息中的暂停徽标 */
  paused: string;
  edit: string;
  pause: string;
  resume: string;
  forget: string;
  /** 条目操作按钮的无障碍名称，action 为上面四个动作文案之一 */
  itemAction: (action: string, text: string) => string;
  /** 记忆滚动列表的无障碍名称 */
  list: string;
  /** 所选分类没有记忆 */
  emptyCategory: string;
  /** 搜索无结果 */
  noMatch: (query: string) => string;
  /** 分类筛选组名称 */
  categories: string;
  /** 新建时的分类选择组名称 */
  newCategory: string;
  /** 「全部」分类 */
  all: string;
  /** 没有任何分类时新记忆的归属分类 */
  defaultCategory: string;
  search: string;
  closeSearch: string;
  /** 新建入口与新建输入框名称 */
  newMemory: string;
  /** 编辑输入框名称 */
  editMemory: string;
  /** 输入框占位文字 */
  draftPlaceholder: string;
  cancel: string;
  save: string;
  undo: string;
  /** 底部状态：遗忘后的提示 */
  forgotten: (text: string) => string;
  /** 底部状态：新建中的提示 */
  creatingHint: string;
  /** 底部状态：编辑中的提示 */
  editingHint: string;
  /** 底部状态：总开关关闭 */
  off: string;
  /** 底部计数后的单位 */
  countUnit: string;
  /** 底部暂停计数 */
  pausedCount: (count: number) => string;
}

export interface MemoryPanelBaseProps
  extends
    Omit<ComponentProps<"fieldset">, "children" | "onChange" | "onPause" | "title">,
    DataStatusProps {
  /** 非受控的初始记忆列表（未传 data 时生效） */
  defaultData?: readonly MemoryPanelItem[];
  /** 新增、编辑、暂停、遗忘或撤销后的完整列表；受控时据此写回 data */
  onDataChange?: (data: MemoryPanelItem[]) => void;
  onAdd?: (memory: MemoryPanelItem) => void;
  onEdit?: (id: string, text: string) => void;
  onPause?: (id: string, paused: boolean) => void;
  onForget?: (id: string) => void;
  onRestore?: (memory: MemoryPanelItem) => void;
  /** 受控的总开关 */
  enabled?: boolean;
  /** 非受控的总开关初始值 */
  defaultEnabled?: boolean;
  onEnabledChange?: (enabled: boolean) => void;
  /** 固定展示且按此顺序排列的分类；条目中的其他分类追加在后 */
  categories?: readonly string[];
  /** 面板标题与 fieldset 无障碍名称 */
  title?: string;
  /** 列表最大高度（像素） */
  maxHeight?: number;
  /** 遗忘后可撤销的时长（毫秒），0 表示不可撤销 */
  undoFor?: number;
  /** 新增记忆的来源说明 */
  addedSource?: string;
  /** 新增记忆的日期格式化；默认按运行环境语言显示月日 */
  formatDate?: (date: Date) => string;
  /** 底部行动按钮 */
  action?: { label: string; onClick: () => void };
  /** 覆盖组件内部文案 */
  labels?: Partial<MemoryPanelLabels>;
}

/** data 为受控记忆列表（可经 adapter 转换）；与 defaultData 二选一 */
export type MemoryPanelProps<TSource = MemoryPanelItem[]> = MemoryPanelBaseProps &
  DataSourceProps<MemoryPanelItem[], TSource>;
