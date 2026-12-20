import type { ComponentProps, ReactNode } from "react";

export type CommandMenuSize = "sm" | "md" | "lg";
export type CommandMenuSurface = "default" | "clean" | "classic";

export interface CommandMenuSubPage {
  heading: string;
  items: Omit<CommandMenuItem, "subPage">[];
}

export interface CommandMenuItem {
  id: string;
  label: string;
  /** 选项同行辅助说明（例如所属工具或通道名） */
  hint?: string;
  description?: string;
  keywords?: string[];
  badge?: string;
  shortcut?: string;
  icon?: ReactNode;
  /** 是否将 icon 包裹在带描边的方形工具瓷砖内 */
  tile?: boolean;
  disabled?: boolean;
  onSelect?: () => void;
  /** 点击后进入二级子命令页面栈 */
  subPage?: CommandMenuSubPage;
}

export interface CommandMenuGroup {
  id?: string;
  heading: string;
  /** 为该分组前 5 项自动分配 ⌘1–⌘5 快捷键并支持快捷执行 */
  quickShortcuts?: boolean;
  items: CommandMenuItem[];
}

export interface CommandMenuAssistantFallback {
  id?: string;
  heading?: string;
  label?: (query: string) => string;
  icon?: ReactNode;
}

/** CommandMenu 内部生成的全部用户可见与无障碍文案；含变量的文案为函数 */
export interface CommandMenuLabels {
  trigger: string;
  placeholder: string;
  title: string;
  description: string;
  empty: string;
  back: string;
  selectHint: string;
  runHint: string;
  executeHint: string;
  backHint: string;
  closeHint: string;
  openHint: string;
  assistantHeading: string;
  assistantPrompt: (query: string) => string;
}

export interface CommandMenuProps extends Omit<
  ComponentProps<"div">,
  "children" | "onSelect" | "title"
> {
  /** 受控打开状态 */
  open?: boolean;
  /** 非受控初始打开状态 */
  defaultOpen?: boolean;
  /** 开关状态回调 */
  onOpenChange?: (open: boolean) => void;
  /** 受控搜索词 */
  query?: string;
  /** 非受控初始搜索词 */
  defaultQuery?: string;
  /** 搜索词变化回调 */
  onQueryChange?: (query: string) => void;
  /** 受控子页面栈 */
  pages?: string[];
  /** 非受控初始子页面栈 */
  defaultPages?: string[];
  /** 子页面栈变化回调 */
  onPagesChange?: (pages: string[]) => void;
  /** 直接内嵌渲染命令面板（不包裹模态对话框与触发器） */
  inline?: boolean;
  /** 视觉表面：default（磨砂弹窗）、clean（极简单层卡）或 classic（外层灰托盘嵌卡） */
  surface?: CommandMenuSurface;
  /** 默认触发按钮文案；传 null 时不渲染触发按钮 */
  triggerLabel?: string | null;
  /** 是否注册全局 ⌘K / Ctrl+K 快捷键（默认 false，避免多实例冲突） */
  enableGlobalShortcut?: boolean;
  /** 全局快捷键字母，默认 k */
  shortcutKey?: string;
  /** 搜索输入框占位符 */
  placeholder?: string;
  /** 弹窗无障碍标题 */
  title?: string;
  /** 分组命令列表 */
  groups: CommandMenuGroup[];
  /** 无匹配结果时的提示 */
  emptyText?: string;
  /** 输入非空关键词时在顶部注入 AI 助手兜底命令项 */
  assistantFallback?: boolean | CommandMenuAssistantFallback;
  /** 弹窗最大宽度预设 */
  size?: CommandMenuSize;
  /** 是否在面板底部显示键盘操作提示栏 */
  showFooter?: boolean;
  /** 覆盖组件内部默认文案 */
  labels?: Partial<CommandMenuLabels>;
  /** 选中叶子命令后的回调；助手兜底项同时传递当前输入 query */
  onSelect?: (id: string, query?: string) => void;
}
