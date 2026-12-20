/**
 * SelectionActions 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

export interface SelectionActionOption {
  /** 子指令唯一标识 */
  id: string;
  /** 菜单项文案 */
  label: string;
  /** 可选简短说明 */
  description?: string;
  /** 可选前置图标 */
  icon?: ReactNode;
  /** 可选快捷键提示（例如 "⌘E"） */
  shortcut?: string;
  /** 是否禁用该选项 */
  disabled?: boolean;
}

export interface SelectionActionItem {
  /** 指令唯一标识 */
  id: string;
  /** 按钮文案（iconOnly 模式下仍作为 aria-label 与 title 保留） */
  label: string;
  /** 可选前置图标 */
  icon?: ReactNode;
  /** 可选快捷键提示（例如 "⌘R"） */
  shortcut?: string;
  /** 仅展示图标（适合加粗、斜体、代码等紧凑排版按钮） */
  iconOnly?: boolean;
  /** 切换态激活标记（自动同步 aria-pressed 与高亮底色） */
  active?: boolean;
  /** 是否禁用该按钮 */
  disabled?: boolean;
  /** 在此按钮之前渲染发丝分隔线 */
  separatorBefore?: boolean;
  /** 传入后转为下拉子菜单触发器（如「语气」「翻译」分组） */
  children?: SelectionActionOption[];
}

/** 浮条表面质感：card 跟随主题发丝卡片、obsidian 曜石暗色浮条 */
export type SelectionActionsSurface = "card" | "obsidian";

/** SelectionActions 内部生成的文案 */
export interface SelectionActionsLabels {
  /** 工具条的无障碍名称 */
  toolbar: string;
  /** 溢出菜单按钮的无障碍名称 */
  more: string;
  /** 指令提交按钮的无障碍名称 */
  submit: string;
  /** 复制按钮的无障碍名称 */
  copy: string;
  /** 复制成功后复制按钮的无障碍名称 */
  copied: string;
}

export interface SelectionActionsProps extends Omit<ComponentProps<"div">, "children" | "onCopy"> {
  /** 当前选中的文本内容 */
  selectedText?: string;
  /** 可选紧凑排版切换按钮组（如加粗 / 斜体 / 行内代码） */
  formatActions?: SelectionActionItem[];
  /** 主快捷动作列表，支持普通按钮与带 children 的下拉子菜单；由使用者提供，缺省不渲染 */
  actions?: SelectionActionItem[];
  /** 可选溢出折叠菜单项（渲染为末尾「更多」按钮） */
  moreActions?: SelectionActionOption[];
  /** 是否显示行内自然语言改写输入框，默认 true；需同时提供 onSubmitInstruction */
  showInput?: boolean;
  /** 是否显示内置一键复制选中文本按钮，默认 false */
  showCopy?: boolean;
  /** 行内输入框占位提示（同时作为输入框无障碍名称），默认 "描述修改意图…" */
  placeholder?: string;
  /** 受控的行内指令输入值 */
  instruction?: string;
  /** 非受控的行内指令初始值 */
  defaultInstruction?: string;
  /** 行内指令输入值变化回调（提交后回报空字符串） */
  onInstructionChange?: (instruction: string) => void;
  /** 浮条表面质感，默认 "card" */
  surface?: SelectionActionsSurface;
  /** 是否处于处理中状态 */
  loading?: boolean;
  /** 点击任意快捷动作、格式切换或子菜单项回调；未提供时不渲染动作按钮 */
  onAction?: (actionId: string, selectedText: string) => void;
  /** 提交自定义自然语言指令回调；未提供时不渲染行内输入框 */
  onSubmitInstruction?: (instruction: string, selectedText: string) => void;
  /** 点击内置复制按钮时的回调（组件已写入剪贴板） */
  onCopy?: (selectedText: string) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<SelectionActionsLabels>;
}
