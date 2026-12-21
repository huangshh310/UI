import type { ComponentProps, ReactNode } from "react";

export interface LivePerson {
  id: string;
  name: string;
  /** OKLCH 色相角（0-360），用于头像色块与新条目到达高亮 */
  hue: number;
  /** 自定义缩写；未指定时由 name 自动提取 */
  initials?: string;
}

export interface LiveGroup {
  id: string;
  label: string;
  /** OKLCH 色相角（0-360），用于分组色块标识 */
  hue: number;
}

export interface LiveItem {
  id: string;
  title: string;
  group: string;
  by: string;
  done?: boolean;
  /** 到达或创建时间戳（ms），用于新到达高亮 */
  at?: number;
}

export interface LiveListData {
  title: string;
  people: readonly LivePerson[];
  groups: readonly LiveGroup[];
  items?: readonly LiveItem[];
  me: string;
}

export interface LiveListLabels {
  progressSuffix: (total: number) => string;
  doneGroup: string;
  emptyGroup: string;
  emptyList: string;
  justNow: (firstName: string) => string;
  newPillSuffix: string;
  newPillAria: (count: number) => string;
  inputPlaceholder: string;
  inputAria: string;
  addButton: string;
  groupsPopoverAria: string;
  tabHint: string;
  toggleItemAria: (title: string, done: boolean) => string;
  participantsAria: string;
  morePeopleAria: (count: number) => string;
  loadingLabel: string;
}

export interface LiveListProps extends Omit<ComponentProps<"div">, "title" | "defaultValue"> {
  /** 聚合数据对象，可替代分散的 title / people / groups / items / me */
  data?: LiveListData;
  /** 清单标题 */
  title?: string;
  /** 参与者列表 */
  people?: readonly LivePerson[];
  /** 分组列表 */
  groups?: readonly LiveGroup[];
  /** 受控条目数组 */
  items?: readonly LiveItem[];
  /** 非受控初始条目数组 */
  defaultItems?: readonly LiveItem[];
  /** 当前用户 ID，新增条目归属此人 */
  me?: string;
  /** 列表滚动区域高度（像素），默认 340 */
  height?: number;
  /** 勾选完成后移入已完成区的沉降延迟（毫秒），默认 700 */
  settleMs?: number;
  /** 新到达条目高亮持续时长（毫秒），默认 2200 */
  freshMs?: number;
  /** 触摸交互后自动释放阅读冻结的时长（毫秒），默认 4000 */
  idleHoldMs?: number;
  /** 已完成区是否默认折叠，默认 true */
  defaultDoneCollapsed?: boolean;
  /** 条目新增或勾选变更后回调完整列表 */
  onItemsChange?: (items: LiveItem[]) => void;
  /** 单条勾选状态变更回调 */
  onToggleItem?: (item: LiveItem, nextDone: boolean) => void;
  /** 新增条目回调 */
  onAddItem?: (item: LiveItem) => void;
  /** 禁用全部交互 */
  disabled?: boolean;
  /** 只读态：隐藏输入框并禁止勾选，保留浏览与折叠 */
  readOnly?: boolean;
  /** 加载态 */
  loading?: boolean;
  /** 错误提示 */
  error?: ReactNode;
  /** 文案与无障碍标签覆写 */
  labels?: Partial<LiveListLabels>;
}

export interface ResolvedLiveListData {
  title: string;
  people: readonly LivePerson[];
  groups: readonly LiveGroup[];
  controlledItems: readonly LiveItem[] | undefined;
  me: string;
}

export interface DraftGroupQuery {
  tokenStart: number;
  query: string;
  matches: readonly LiveGroup[];
}
