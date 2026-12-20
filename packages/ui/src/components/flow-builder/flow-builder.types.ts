/**
 * FlowBuilder 的类型定义：自上而下的自动化流程，第一步是触发器，branch 步骤分叉出命名路径。
 */
import type { ComponentProps, ReactNode } from "react";

/** 步骤类别：触发器、普通动作、智能体、条件分支、等待 */
export type FlowStepKind = "trigger" | "action" | "agent" | "branch" | "wait";

/** 步骤图标名；agent 步骤忽略 icon，显示像素点阵标记 */
export type FlowStepIcon =
  | "webhook"
  | "schedule"
  | "form"
  | "mail"
  | "message"
  | "slack"
  | "database"
  | "http"
  | "wait"
  | "branch"
  | "user"
  | "task"
  | "flash";

/** 测试运行中单个步骤（或整条路径）的状态 */
export type FlowStatus = "idle" | "running" | "done" | "failed" | "skipped";

/** 按步骤 id / 路径 id 索引的运行状态；路径 id 设为 skipped 时整条路径淡出 */
export type FlowStatusMap = Record<string, FlowStatus>;

/** If / else 的一条命名路径，内部是独立的步骤序列 */
export interface FlowPath {
  id: string;
  label: string;
  steps: FlowStep[];
}

/** 流程中的一个步骤；note 是运行时闪烁的那行说明 */
export interface FlowStep {
  id: string;
  kind: FlowStepKind;
  title: string;
  detail?: string;
  note?: string;
  icon?: FlowStepIcon;
  /** 仅 kind 为 branch 时有意义 */
  paths?: FlowPath[];
}

/** 「+」菜单提供的步骤模板；paths 命名新 If / else 的路径 */
export interface FlowTemplate {
  kind: FlowStepKind;
  title: string;
  detail?: string;
  icon?: FlowStepIcon;
  paths?: Array<{ id?: string; label: string }>;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface FlowBuilderLabels {
  /** 未提供 name 时的工作流名称 */
  untitled: string;
  stepCount: (count: number) => string;
  run: string;
  stop: string;
  undo: string;
  /** 未运行且无错误时底部的操作提示 */
  hint: string;
  /** 只读或没有模板时空流程的提示 */
  empty: string;
  addTrigger: string;
  addTriggerDetail: string;
  addAtStart: string;
  addAtPathStart: (path: string) => string;
  addAfter: (step: string) => string;
  deleteStep: (step: string) => string;
  deleteHint: string;
  kindTrigger: string;
  kindAction: string;
  kindAgent: string;
  kindBranch: string;
  kindWait: string;
  statusRunning: string;
  statusPassed: string;
  statusFailed: string;
  statusSkipped: string;
  summaryFailed: (failed: number, total: number) => string;
  summaryPassed: (done: number) => string;
  /** If / else 模板未命名路径时的两条默认路径名 */
  branchYes: string;
  branchNo: string;
  announceAdded: (step: string) => string;
  announceRemoved: (step: string) => string;
  announceUndone: string;
  /** 步骤耗时，入参为毫秒 */
  elapsed: (ms: number) => string;
}

export interface FlowBuilderProps extends Omit<ComponentProps<"div">, "onSelect"> {
  /** 工作流名称，显示在头部；省略时为 labels.untitled */
  name?: ReactNode;
  /** 受控流程；第一步是触发器 */
  steps?: FlowStep[];
  /** 非受控初始流程 */
  defaultSteps?: FlowStep[];
  /** 每次添加、移动、删除后回调 */
  onStepsChange?: (steps: FlowStep[]) => void;
  /** 「+」菜单提供的模板；为空时不渲染「+」 */
  templates?: FlowTemplate[];
  /** 流程为空时「Add a trigger」提供的模板；为空时只显示空态提示 */
  triggers?: FlowTemplate[];
  /** 测试运行状态，按步骤 id 索引 */
  status?: FlowStatusMap;
  /** 受控选中步骤 */
  selected?: string | null;
  /** 非受控初始选中 */
  defaultSelected?: string | null;
  /** 选中变化回调，用于打开自己的检查器 */
  onSelect?: (id: string | null) => void;
  /** 点击 Run test；需要至少两个步骤才可运行 */
  onRun?: () => void;
  /** 运行中点击 Stop */
  onStop?: () => void;
  /** 画布高度（px），内部滚动与平移 */
  height?: number;
  /** 只读：可选中与运行，但不能添加、移动、删除或撤销 */
  readOnly?: boolean;
  /** 禁用：在只读基础上禁止选中与运行 */
  disabled?: boolean;
  /** 流程校验错误，显示在底部并以 role="alert" 播报 */
  error?: ReactNode;
  /** 覆盖组件内部文案 */
  labels?: Partial<FlowBuilderLabels>;
}
