/**
 * AgentChatProgressScreen 公开类型定义。
 */
import type { ComponentProps, ReactNode } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";

/** 整体任务执行状态 */
export type AgentChatProgressRunStatus = "idle" | "running" | "paused" | "completed" | "failed";

/** 分步清单单步状态 */
export type AgentChatProgressStepStatus = "pending" | "running" | "completed" | "failed";

/** 上下文来源分类 */
export type AgentChatProgressContextCategory = "file" | "app" | "web" | "skill";

/** 左侧对话区消息项 */
export interface AgentChatProgressMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  stepId?: string;
  stepLabel?: string;
}

/** 右侧进度栏分步执行项 */
export interface AgentChatProgressStep {
  id: string;
  title: string;
  status: AgentChatProgressStepStatus;
  durationMs?: number;
  durationLabel?: string;
  detail?: string;
}

/** 右侧产物输出条目 */
export interface AgentChatProgressArtifact {
  id: string;
  title: string;
  kind: string;
  summary?: string;
  previewText?: string;
  meta?: string;
  href?: string;
  ready?: boolean;
}

/** 上下文来源芯片条目 */
export interface AgentChatProgressContextSource {
  id: string;
  category: AgentChatProgressContextCategory;
  label: string;
  meta?: string;
  href?: string;
  icon?: ReactNode;
}

/** AgentChatProgressScreen 完整数据模型 */
export interface AgentChatProgressData {
  title?: string;
  subtitle?: string;
  runStatus?: AgentChatProgressRunStatus;
  elapsedLabel?: string;
  messages?: readonly AgentChatProgressMessage[];
  steps?: readonly AgentChatProgressStep[];
  artifacts?: readonly AgentChatProgressArtifact[];
  contextSources?: readonly AgentChatProgressContextSource[];
  suggestedPrompts?: readonly string[];
}

/** 组件内部全部可见文案与无障碍标签 */
export interface AgentChatProgressLabels extends DataStateLabels {
  chatRegionLabel: string;
  progressPanelLabel: string;
  progressHeading: string;
  stepsHeading: string;
  artifactsHeading: string;
  artifactPreviewHeading: string;
  contextHeading: string;
  openProgressLabel: string;
  closeProgressLabel: string;
  composerPlaceholder: string;
  composerAriaLabel: string;
  sendAction: string;
  stopAction: string;
  userRoleLabel: string;
  assistantRoleLabel: string;
  openArtifactLink: string;
  blockedLinkNotice: string;
  generatingLabel: string;
  readyLabel: string;
  statusIdle: string;
  statusRunning: string;
  statusPaused: string;
  statusCompleted: string;
  statusFailed: string;
  stepPending: string;
  stepRunning: string;
  stepCompleted: string;
  stepFailed: string;
  categoryFile: string;
  categoryApp: string;
  categoryWeb: string;
  categorySkill: string;
  stepsSummary: (done: string, total: string) => string;
}

export interface AgentChatProgressBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时独立渲染 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时传递给 AppShell 的外壳数据 */
  shellData?: AppShellData;
  /** 受控当前选中步骤 ID */
  selectedStepId?: string;
  /** 非受控初始选中步骤 ID */
  defaultSelectedStepId?: string;
  /** 点击分步执行清单或消息内步骤锚点回调 */
  onSelectStep?: (stepId: string) => void;
  /** 受控当前选中产物 ID */
  selectedArtifactId?: string;
  /** 非受控初始选中产物 ID */
  defaultSelectedArtifactId?: string;
  /** 点击产物输出列表项进行预览或选择时触发 */
  onSelectArtifact?: (artifactId: string) => void;
  /** 点击通过协议白名单校验的产物链接回调 */
  onOpenArtifactLink?: (artifactId: string, href: string) => void;
  /** 受控当前选中上下文来源 ID */
  selectedContextId?: string;
  /** 非受控初始选中上下文来源 ID */
  defaultSelectedContextId?: string;
  /** 点击上下文来源芯片回调 */
  onSelectContextSource?: (sourceId: string) => void;
  /** 受控右侧进度栏展开态 */
  progressOpen?: boolean;
  /** 非受控右侧进度栏初始展开态 */
  defaultProgressOpen?: boolean;
  /** 切换右侧进度栏展开态回调 */
  onProgressOpenChange?: (open: boolean) => void;
  /** 发送对话消息回调 */
  onSendMessage?: (content: string) => void;
  /** 停止当前运行任务回调 */
  onStopRun?: () => void;
  /** 自定义数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AgentChatProgressLabels>;
}

export type AgentChatProgressScreenProps<TSource = AgentChatProgressData> =
  AgentChatProgressBaseProps & DataSourceProps<AgentChatProgressData, TSource>;
