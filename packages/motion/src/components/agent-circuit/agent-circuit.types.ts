import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type AgentCircuitSurface = "clean" | "classic";

export type AgentCircuitToolKind = "service" | "rule" | "person";

export type AgentCircuitRunPhase = "ready" | "thinking" | "calling" | "done" | "stopped";

export interface AgentCircuitModel {
  /** 模型标识名称，如 claude-opus-4 */
  name: string;
  /** 模型强调色，用于思考中斜纹进度条 */
  color?: string;
  /** 模型品牌图标 */
  icon?: ReactNode;
}

export interface AgentCircuitTool {
  /** 工具唯一标识，与步骤中的 tool 字段对应 */
  id: string;
  /** 工具显示名称 */
  name: string;
  /** 工具类型：外部服务、规则策略、人工审批 */
  kind?: AgentCircuitToolKind;
  /** 走线与耗时块强调色；缺省时由内置色板按顺序分配 */
  color?: string;
  /** 服务图标（kind="service"）或自定义前置标识 */
  icon?: ReactNode;
  /** 规则徽章文本或节点（kind="rule"） */
  badge?: ReactNode;
  /** 审批人头像地址（仅允许安全协议或相对路径） */
  avatar?: string;
  /** 审批人头像替代文本 */
  avatarAlt?: string;
}

export interface AgentCircuitStep {
  /** 步骤唯一标识；缺省时自动按索引生成 */
  id?: string;
  /** 目标工具 id */
  tool: string;
  /** 操作名称（如 get_ticket、create_refund） */
  op?: string;
  /** 参数摘要，调用进行中时展示在工具卡片右上角 */
  arg?: string;
  /** 回放演示时的动画时长（毫秒），用于视觉节奏控制 */
  duration?: number;
  /** 该次调用的真实延迟（毫秒），决定耗时块宽度与尺寸标注线数值 */
  latency: number;
  /** 调用返回结果摘要，悬停或选中时展示在工具卡片右上角 */
  result?: string;
  /** 是否为写入/副作用操作：true 为实心块，false 为 45° 斜纹块 */
  write?: boolean;
  /** 是否失败或超时：true 为危险红交叉网格块 */
  fail?: boolean;
  /** 调用前芯片思考时长（毫秒） */
  thinkingMs?: number;
}

export interface AgentCircuitOutcome {
  /** 全部调用顺利完成时的结果文案 */
  done: string;
  /** 因步骤失败而中止时的结果文案 */
  stopped: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有日志结构转换 */
export interface AgentCircuitData {
  /** 智能体名称 */
  agent: string;
  /** 当前任务说明 */
  task?: ReactNode;
  /** 使用的模型信息 */
  model: AgentCircuitModel;
  /** 连接到芯片的工具列表 */
  tools: AgentCircuitTool[];
  /** 按执行顺序排列的工具调用步骤 */
  steps: AgentCircuitStep[];
  /** 运行开始时刻（自午夜起的秒数），用于格式化起始时间 */
  startedAt?: number;
  /** 运行结束时的芯片结果文案 */
  outcome?: AgentCircuitOutcome;
}

/** 组件内部生成的全部用户可见文案 */
export interface AgentCircuitLabels extends DataStateLabels {
  /** 区域无障碍名称，无数据时也作为标题展示 */
  title: string;
  /** autoplay=false 且尚未开始时的状态文案 */
  ready: string;
  /** 调用前芯片思考状态文案 */
  thinking: string;
  /** 调用工具时的状态文案 */
  calling: (toolName: string) => string;
  /** 同一工具连续失败后重试时的状态文案 */
  retrying: (toolName: string, attempt: number, total: number) => string;
  /** 调用人工审批节点时的状态文案 */
  waitingPerson: (personName: string) => string;
  /** 默认完成态文案（未提供 data.outcome.done 时生效） */
  done: string;
  /** 默认失败中止文案（未提供 data.outcome.stopped 时生效） */
  stopped: string;
  /** 运行失败中止时，芯片下方重试按钮文案 */
  retryRun: string;
  /** 起始时间前缀（参数为已格式化的时钟字符串） */
  startedFrom: (time: string) => string;
  /** 多次调用汇总文案（次数与总耗时） */
  callsSummary: (count: number, totalDuration: string) => string;
  /** 屏幕阅读器步骤进度说明 */
  stepProgress: (completed: number, total: number) => string;
  /** 读/写/失败语义的读屏标签 */
  callAriaLabel: (toolName: string, latency: string, kind: "read" | "write" | "fail") => string;
}

export interface AgentCircuitBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 断点续跑起始索引：该索引之前的步骤视为已完成，运行从此索引继续 */
  from?: number;
  /** 挂载后是否自动播放运行动画；为 false 且未传 at 时停留在就绪态 */
  autoplay?: boolean;
  /** 将运行定格在指定回放时刻（毫秒）；传入 Infinity 可直接定格在完成态 */
  at?: number;
  /** 视觉表面风格：clean 为紧凑工程线框，classic 为柔和圆润卡片 */
  surface?: AgentCircuitSurface;
  /** 受控：当前选中的步骤 id */
  selectedStepId?: string | null;
  /** 非受控：默认选中的步骤 id */
  defaultSelectedStepId?: string | null;
  /** 选中或取消选中步骤时的回调 */
  onStepSelect?: (step: AgentCircuitStep | null, index: number) => void;
  /** 覆盖时长格式化（芯片总耗时、工具汇总与尺寸标注线） */
  formatDuration?: (ms: number) => string;
  /** 覆盖起始时刻格式化（输入为自午夜起的秒数） */
  formatStartTime?: (seconds: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentCircuitLabels>;
  /** 运行结束时触发一次的回调；因失败中止时 stopped 为 true */
  onFinish?: (stopped: boolean) => void;
}

export type AgentCircuitProps<TSource = AgentCircuitData> = AgentCircuitBaseProps &
  DataSourceProps<AgentCircuitData, TSource>;
