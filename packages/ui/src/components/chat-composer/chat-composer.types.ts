/**
 * ChatComposer 的类型定义：模型、应用、工具选项、发送详情、文案与 Props。
 */
import type { ComponentProps, ReactNode } from "react";

export interface ChatComposerApp {
  id: string;
  name: string;
  logo?: ReactNode;
}
export interface ChatComposerModel extends ChatComposerApp {
  description?: string;
}
/** 添加菜单中的自定义工具；点击时以 id 调用 onAttach */
export interface ChatComposerTool extends ChatComposerModel {
  /** 分组标题，显示在该项上方 */
  group?: string;
}
export type ChatApprovalMode = "ask" | "auto" | "full";
export interface ChatComposerSendDetails {
  /** 当前模型 id；未提供 models 时为 null */
  model: string | null;
  folder: string | null;
  apps: string[];
  source: "typed" | "voice";
  approval: ChatApprovalMode;
  plan: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ChatComposerLabels {
  /** 输入框的可访问名称 */
  message: string;
  /** 未传 placeholder 时的占位文字 */
  placeholder: string;
  add: string;
  voice: string;
  send: string;
  discardVoice: string;
  useVoice: string;
  listening: string;
  sent: string;
  modelSelected: (name: string) => string;
  folder: string;
  folderShort: string;
  folderDescription: string;
  folderSelected: (name: string) => string;
  folderLeft: string;
  apps: string;
  appsGroup: string;
  appConnected: (name: string) => string;
  appDisconnected: (name: string) => string;
  plan: string;
  planEnable: string;
  planDisable: string;
  planOn: string;
  planOff: string;
  approvalTitle: string;
  learnMore: string;
  approvalHint: string;
  approvalAsk: string;
  approvalAskDescription: string;
  approvalAuto: string;
  approvalAutoDescription: string;
  approvalFull: string;
  approvalFullDescription: string;
}

export type ChatComposerProps = Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onChange"
> & {
  /** 受控的输入内容 */
  value?: string;
  /** 非受控的初始输入内容 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  placeholder?: string;
  /** 禁用输入、菜单与发送 */
  disabled?: boolean;
  /** 只读：可查看内容，不能编辑或发送 */
  readOnly?: boolean;
  /** 发送前必须有内容，同时标记 aria-required */
  required?: boolean;
  /** 错误提示，提供时输入框标记 aria-invalid */
  error?: ReactNode;
  /** 模型选项；为空时不渲染模型选择器 */
  models?: readonly ChatComposerModel[];
  /** 受控的当前模型 id */
  model?: string;
  /** 非受控的初始模型 id，默认首项 */
  defaultModel?: string;
  onModelChange?: (model: ChatComposerModel) => void;
  /** 语音识别得到的文本，提供时渲染语音输入按钮并逐词呈现 */
  dictation?: string;
  onSend?: (message: string, details: ChatComposerSendDetails) => void;
  /** 添加菜单中的自定义工具；需同时提供 onAttach */
  tools?: readonly ChatComposerTool[];
  /** 选择自定义工具时触发；未提供时不渲染自定义工具 */
  onAttach?: (toolId: string) => void;
  /** 受控的审批策略 */
  approval?: ChatApprovalMode;
  /** 非受控的初始审批策略 */
  defaultApproval?: ChatApprovalMode;
  onApprovalChange?: (mode: ChatApprovalMode) => void;
  /** 打开审批菜单时触发，可用于拉取最新策略 */
  onRequestApproval?: () => void;
  /** 审批策略加载中：按钮显示加载并标记 aria-busy */
  approvalLoading?: boolean;
  /** 提供时「了解更多」调用它，否则展开内置说明 */
  onLearnMore?: () => void;
  /** 受控的计划模式 */
  plan?: boolean;
  /** 非受控的初始计划模式 */
  defaultPlan?: boolean;
  onPlanChange?: (plan: boolean) => void;
  /** 文件夹选项；为空时不渲染文件夹入口 */
  folders?: readonly string[];
  /** 受控的当前文件夹，null 表示未选择 */
  folder?: string | null;
  /** 非受控的初始文件夹 */
  defaultFolder?: string | null;
  onFolderChange?: (folder: string | null) => void;
  /** 可连接的应用；为空时不渲染应用入口 */
  apps?: readonly ChatComposerApp[];
  /** 受控的已连接应用 id */
  connectedApps?: readonly string[];
  /** 非受控的初始已连接应用 id */
  defaultConnectedApps?: readonly string[];
  onConnectedAppsChange?: (connected: string[]) => void;
  /** 是否显示底栏（文件夹与应用）；关闭时应用移入添加菜单 */
  tray?: boolean;
  foot?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<ChatComposerLabels>;
};
