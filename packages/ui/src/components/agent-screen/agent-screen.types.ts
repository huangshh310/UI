/**
 * AgentScreen 的类型定义。
 */
import type { ComponentProps, ReactNode } from "react";

/** 智能体屏幕运行状态：working 实况工作中、loading 建立连接中、paused 已暂停、takeover 人工接管中 */
export type AgentScreenStatus = "working" | "loading" | "paused" | "takeover";

/** 沙盒环境模式：browser 浏览器、terminal 终端、desktop 桌面 */
export type AgentScreenMode = "browser" | "terminal" | "desktop";

export interface AgentScreenCursor {
  /** 光标在视口内的横向百分比位置（0–100） */
  x: number;
  /** 光标在视口内的纵向百分比位置（0–100） */
  y: number;
  /** 可选光标旁实时动作标签 */
  label?: string;
  /** 是否处于点击脉冲态 */
  clicking?: boolean;
}

export interface AgentScreenStep {
  /** 步骤唯一标识 */
  id: string;
  /** 步骤简短动作说明 */
  label: string;
  /** 可选该步骤对应的地址栏 URL 或命令路径 */
  url?: string;
  /** 可选耗时或时间戳标记 */
  timestamp?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentScreenLabels {
  title: string;
  loading: string;
  sandboxMode: (mode: AgentScreenMode) => string;
  statusWorking: string;
  statusLoading: string;
  statusPaused: string;
  statusTakeover: string;
  takeover: string;
  handBack: string;
  takeoverBanner: string;
  prevStep: string;
  nextStep: string;
  jumpToStep: (stepNumber: number, label: string) => string;
  backToLive: string;
  switchWorking: string;
  switchLoading: string;
}

export interface AgentScreenProps extends Omit<ComponentProps<"section">, "title"> {
  /** 受控的当前屏幕状态 */
  status?: AgentScreenStatus;
  /** 非受控的初始屏幕状态，默认 "loading" */
  defaultStatus?: AgentScreenStatus;
  /** 顶栏标题，默认取 labels.title */
  title?: ReactNode;
  /** 沙盒环境模式，默认 "browser" */
  mode?: AgentScreenMode;
  /** 顶栏中央展示的实时地址栏 URL 或工作目录路径 */
  url?: string;
  /** 连接中态的居中提示文案；省略时使用 labels.loading */
  loadingLabel?: string;
  /** 视口左下角可选实况步骤说明 */
  activityLabel?: string;
  /** 可选智能体实时虚拟光标叠加层 */
  cursor?: AgentScreenCursor;
  /** 可选步骤回放时间轴列表 */
  steps?: readonly AgentScreenStep[];
  /** 受控的当前步骤索引（0-based） */
  currentStep?: number;
  /** 非受控的初始步骤索引（0-based），默认停留在最新步骤 */
  defaultCurrentStep?: number;
  /** 视口宽高比，默认 "16 / 10" */
  aspectRatio?: string;
  /** 顶栏右侧可选扩展操作按钮 */
  actions?: ReactNode;
  /** 是否显示「接管控制 / 交还智能体」人机接管按钮 */
  allowTakeover?: boolean;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentScreenLabels>;
  /** 状态切换回调；传入时在底栏显示状态切换器 */
  onStatusChange?: (status: AgentScreenStatus) => void;
  /** 点击接管或交还控制时的回调 */
  onTakeoverChange?: (takingOver: boolean) => void;
  /** 切换步骤索引时的回调 */
  onStepChange?: (index: number) => void;
}
