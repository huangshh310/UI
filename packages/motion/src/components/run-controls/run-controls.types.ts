import type { ComponentProps, ReactNode } from "react";

export type RunStatus = "idle" | "running" | "stopped" | "error" | "done";
export type RunMode = "chat" | "act";
export type RunPermission = "ask" | "edits" | "full";
export type RunControlsSurface = "clean" | "classic";

export interface RunAgent {
  id: string;
  name: string;
}

export interface RunSteer {
  at: number;
  text: string;
}

export interface RunQueueItem {
  id: string;
  text: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface RunControlsLabels {
  modeGroup: string;
  chat: string;
  act: string;
  permissionGroup: string;
  permissionCurrent: (label: string) => string;
  permissionAsk: string;
  permissionAskDesc: string;
  permissionEdits: string;
  permissionEditsDesc: string;
  permissionFull: string;
  permissionFullDesc: string;
  contextUsage: (pct: number) => string;
  queueList: string;
  queueNext: string;
  unqueue: (text: string) => string;
  queue: string;
  steer: string;
  stop: string;
  send: string;
  inputRunning: string;
  inputIdle: string;
  placeholderRunning: string;
  placeholderIdle: string;
  hintRunning: string;
  hintIdle: string;
  copy: string;
  copied: string;
  resume: string;
  retry: string;
  dismiss: string;
  escStop: string;
  stoppedSummary: (count: number) => string;
  errorSummary: (count: number) => string;
  doneTook: (elapsed: string) => string;
  done: string;
  thinking: string;
  streaming: string;
  stopped: string;
  failed: string;
  queueAnnounce: (status: string, count: number) => string;
  /** 空闲态提示；未提供 agent 时 agentName 为 undefined */
  idleHint: (agentName: string | undefined) => string;
}

export interface RunControlsProps extends Omit<
  ComponentProps<"div">,
  "children" | "defaultValue" | "onCopy"
> {
  /** 执行代理；提供时显示名称并以 id 生成像素标识 */
  agent?: RunAgent;
  prompt?: string;
  answer?: string;
  status?: RunStatus;
  /** status 为 "error" 时展示的错误信息，以 role=alert 播报 */
  error?: ReactNode;
  steers?: readonly RunSteer[];
  queue?: readonly RunQueueItem[];
  /** 受控的输入框内容 */
  value?: string;
  /** 非受控的输入框初始内容 */
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** 禁用输入框与发送、纠偏、排队按钮 */
  disabled?: boolean;
  mode?: RunMode;
  defaultMode?: RunMode;
  onModeChange?: (mode: RunMode) => void;
  permission?: RunPermission;
  defaultPermission?: RunPermission;
  onPermissionChange?: (permission: RunPermission) => void;
  /** 上下文窗口占用比例 0~1 */
  context?: number;
  /** 完成耗时（秒） */
  took?: number;
  placeholder?: string;
  surface?: RunControlsSurface;
  /** 覆盖完成耗时格式，默认 "1:06" */
  formatElapsed?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunControlsLabels>;
  onSend?: (text: string) => void;
  onSteer?: (text: string) => void;
  onQueue?: (text: string) => void;
  onUnqueue?: (id: string) => void;
  onStop?: () => void;
  onResume?: () => void;
  onRetry?: () => void;
  onDismiss?: () => void;
  /** 复制回答后触发 */
  onCopy?: (answer: string) => void;
}
