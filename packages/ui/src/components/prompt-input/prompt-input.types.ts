/**
 * PromptInput 的类型定义：器物级多模态对话输入器，兼顾开箱即用 Props 与复合子部件拼装。
 */
import type { ComponentProps, ReactNode } from "react";

export interface PromptAttachment {
  id: string;
  name: string;
  size?: string;
  /** 附件类型提示，用于渲染区分图标或状态 */
  kind?: "file" | "image" | "code";
}

export interface PromptContextRef {
  id: string;
  /** 上下文引用标签（如 @tokens.css、@docs） */
  label: string;
}

export interface PromptSlashCommand {
  id: string;
  /** 斜杠命令名（不含前导斜杠，如 "review"） */
  command: string;
  /** 命令标题或简述 */
  description: string;
  /** 选中后回填的模板文本（省略时回填 `/command `） */
  template?: string;
}

export interface PromptModelOption {
  id: string;
  label: string;
}

export type PromptInputStatus = "idle" | "submitting" | "streaming" | "disabled";
export type PromptInputVariant = "default" | "filled" | "elevated";
export type PromptInputSize = "sm" | "md" | "lg";
export type PromptInputRadius = "lg" | "xl";

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PromptInputLabels {
  /** 输入框默认无障碍名称（aria-label 优先） */
  inputAria: string;
  /** 输入框默认占位提示（placeholder 优先） */
  placeholder: string;
  /** 添加附件按钮的无障碍名称 */
  attach: string;
  /** 发送按钮的无障碍名称 */
  send: string;
  /** 提交中按钮的无障碍名称 */
  submitting: string;
  /** 流式追问入队按钮的无障碍名称 */
  queue: string;
  /** 停止生成按钮的无障碍名称 */
  stop: string;
  /** 斜杠指令菜单的无障碍名称 */
  slashMenu: string;
  /** 移除上下文标签按钮的无障碍名称 */
  removeContext: (label: string) => string;
  /** 移除附件芯片按钮的无障碍名称 */
  removeAttachment: (name: string) => string;
}

export interface PromptInputProps extends Omit<
  ComponentProps<"div">,
  "children" | "onSubmit" | "defaultValue"
> {
  /** 受控输入值 */
  value?: string;
  /** 非受控初始值 */
  defaultValue?: string;
  /** 内容变更回调 */
  onValueChange?: (value: string) => void;
  /** 提交回调（Enter 或点击发送按钮）；未提供且无 onQueue 时默认工具栏不渲染发送按钮 */
  onSubmit?: (value: string) => void;
  /** 生成中继续提交时进入排队栈的回调（传入后 streaming 状态下输入非空文本可加入队列） */
  onQueue?: (value: string) => void;
  /** 生成中点击停止按钮的回调；未提供时 streaming 无草稿态不渲染停止按钮 */
  onStop?: () => void;
  /** 当前运行状态 */
  status?: PromptInputStatus;
  /** 禁用输入与操作控件 */
  disabled?: boolean;
  /** 只读模式：可聚焦与复制内容，禁止编辑与提交 */
  readOnly?: boolean;
  /** 标记输入必填 */
  required?: boolean;
  /** 输入器外壳视觉风格 */
  variant?: PromptInputVariant;
  /** 内边距与输入区尺寸密度 */
  size?: PromptInputSize;
  /** 外壳圆角等级 */
  radius?: PromptInputRadius;
  /** 校验或请求失败错误提示 */
  error?: ReactNode;
  /** 输入框占位提示 */
  placeholder?: string;
  /** 最大字符数，传入时在工具栏显示字数统计 */
  maxLength?: number;
  /** 已附加文件列表 */
  attachments?: PromptAttachment[];
  /** 移除附件回调 */
  onRemoveAttachment?: (id: string) => void;
  /** 点击添加附件图标的回调 */
  onAttach?: () => void;
  /** 已关联的 @ 上下文引用胶囊 */
  contextRefs?: PromptContextRef[];
  /** 移除 @ 上下文引用回调 */
  onRemoveContextRef?: (id: string) => void;
  /** 输入 `/` 前缀时呼出的快捷指令列表 */
  slashCommands?: PromptSlashCommand[];
  /** 选中斜杠指令回调 */
  onSelectSlashCommand?: (cmd: PromptSlashCommand) => void;
  /** 可选模型/模式胶囊列表 */
  models?: PromptModelOption[];
  /** 受控当前选中的模型 ID */
  selectedModel?: string;
  /** 非受控初始选中的模型 ID */
  defaultSelectedModel?: string;
  /** 模型切换回调 */
  onModelChange?: (id: string) => void;
  /** 快捷提示词建议 */
  suggestions?: string[];
  /** 快捷提示词位置：底部或顶部 */
  suggestionsPosition?: "bottom" | "top";
  /** 点击快捷提示词时的回调 */
  onSelectSuggestion?: (text: string) => void;
  /** 底部工具栏左侧自定义插槽（可嵌入 ModelSelector、Context 等紧凑组件） */
  toolbarLeft?: ReactNode;
  /** 底部工具栏右侧附加插槽（位于发送按钮左侧，如语音输入按钮） */
  toolbarRight?: ReactNode;
  /** 卡片下方的键盘辅助说明 */
  hint?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<PromptInputLabels>;
  /** 复合子部件模式：传入 children 时按复合结构自由编排内部区域 */
  children?: ReactNode;
}

export interface PromptInputHeaderProps extends ComponentProps<"div"> {}
export interface PromptInputFooterProps extends ComponentProps<"div"> {}
export interface PromptInputToolsProps extends ComponentProps<"div"> {}
export interface PromptInputTextareaProps extends Omit<
  ComponentProps<"textarea">,
  "value" | "onChange"
> {}
export interface PromptInputSubmitProps extends ComponentProps<"button"> {}
