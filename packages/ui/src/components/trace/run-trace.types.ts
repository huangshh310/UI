import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type RunTraceStatus = "running" | "waiting" | "done" | "failed";

export type RunTraceView = "story" | "steps";

export type RunTraceCategory = "waiting" | "thinking" | "tool" | "retry";

export type RunTraceSpanStatus = "done" | "running" | "waiting" | "failed";

export interface RunTraceSegment {
  /** 相对运行起点的开始毫秒数 */
  start: number;
  /** 相对运行起点的结束毫秒数 */
  end: number;
  /** 该分段所属耗时类别 */
  category: RunTraceCategory;
}

export interface RunTraceSpan {
  /** 步骤唯一标识 */
  id: string;
  /** Steps 技术视图中的步骤名（如 fetch_invoice、policy_check） */
  name: string;
  /** Story 业务视图中的自然语言描述 */
  story: string;
  /** 内联副说明（如接口路径、状态码、命中条数或审批明细） */
  detail?: string;
  /** 主耗时类别 */
  category: RunTraceCategory;
  /** 步骤状态 */
  status: RunTraceSpanStatus;
  /** 相对运行起点的开始毫秒数 */
  start: number;
  /** 相对运行起点的结束毫秒数；进行中或等待中可省略 */
  end?: number;
  /** 可选多段轨道（如多次超时重试、等待审批后执行写入） */
  segments?: RunTraceSegment[];
  /** 是否为子代理跨度容器，在轨道上以工字括号呈现 */
  subagent?: boolean;
  /** Steps 视图中的嵌套缩进深度（默认 0） */
  depth?: number;
  /** 是否在 Story 视图中隐藏（用于子代理内部细粒度调用） */
  storyHidden?: boolean;
  /** 该步消耗的 Token 数量 */
  tokens?: number;
  /** 该步产生的费用金额 */
  cost?: number;
  /** 等待审批悬浮卡片标题，缺省取 story */
  approvalTitle?: string;
  /** 等待审批悬浮卡片副说明，缺省取 detail */
  approvalDetail?: string;
}

/** RunTrace 组件数据模型：由使用者提供，或经 adapter 从自有追踪日志转换 */
export interface RunTraceData {
  /** 运行任务标题，头部等宽大写展示 */
  title: string;
  /** 本次运行的唯一标识 */
  runId: string;
  /** 运行整体状态 */
  status: RunTraceStatus;
  /** 全部智能体、模型与工具调用步骤 */
  spans: RunTraceSpan[];
  /** 总耗时（毫秒）；缺省时按 spans 最大结束时间推导 */
  durationMs?: number;
  /** 进行中或等待中的当前游标时刻（毫秒），用于绘制游标竖线与暂停时长 */
  nowMs?: number;
  /** 费用币种代码，如 USD、EUR、CNY */
  currency?: string;
  /** 自定义动态主标题；缺省时由状态与耗时占比自动生成 */
  headline?: ReactNode;
}

/** RunTrace 内部生成的全部可见文案 */
export interface RunTraceLabels extends DataStateLabels {
  /** 根容器无障碍名称 */
  region: string;
  /** 视图切换器无障碍名称 */
  viewSwitcher: string;
  /** 叙事视角页签名称 */
  storyTab: string;
  /** 技术步骤视角页签名称 */
  stepsTab: string;
  /** Story 视角列标题 */
  whatItDid: string;
  /** Steps 视角列标题 */
  stepsHeading: string;
  /** 等待人工耗时类别名称 */
  waiting: string;
  /** 模型思考耗时类别名称 */
  thinking: string;
  /** 工具调用耗时类别名称 */
  tools: string;
  /** 重试耗时类别名称 */
  retries: string;
  /** 审批批准按钮文案 */
  approve: string;
  /** 审批拒绝按钮文案 */
  deny: string;
  /** 悬浮审批卡片无障碍名称 */
  approvalCard: string;
  /** 轨道滚动画布无障碍名称 */
  timelineList: string;
  /** 暂停主标题前缀 */
  waitingHeadline: (label: string) => string;
  /** 暂停主标题副句 */
  pausedSoFar: (duration: string) => string;
  /** 运行中主标题前缀 */
  runningHeadline: (duration: string) => string;
  /** 失败主标题前缀 */
  failedHeadline: (duration: string) => string;
  /** 失败主标题副句 */
  failedAtStep: (stepStory: string) => string;
  /** 主导耗时说明副句（参数为占比描述与主导类别） */
  dominantShare: (
    share: "most" | "half" | "part",
    category: RunTraceCategory,
    waitingLabel: string,
  ) => string;
}

export interface RunTraceBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 列表发生内部滚动前最多展示的行数，默认 10 */
  rows?: number;
  /** 为 true 时无外框平铺填充父容器 */
  flush?: boolean;
  /** 桌面端左侧步骤名称列的最小宽度（像素） */
  nameWidth?: number;
  /** 受控视图模式 */
  view?: RunTraceView;
  /** 非受控初始视图模式，默认 "story" */
  defaultView?: RunTraceView;
  /** 快捷覆盖等待人工类别在标题与图例中的展示文案 */
  waitingLabel?: string;
  /** 覆盖费用币种代码（默认读取 data.currency 或 "USD"） */
  currency?: string;
  /** 视图切换回调 */
  onViewChange?: (view: RunTraceView) => void;
  /** 点击审批卡片批准按钮时触发，未提供时不渲染批准按钮 */
  onApprove?: (spanId: string) => void;
  /** 点击审批卡片拒绝按钮时触发，未提供时不渲染拒绝按钮 */
  onDeny?: (spanId: string) => void;
  /** 覆盖时长格式化 */
  formatDuration?: (ms: number) => string;
  /** 覆盖费用金额格式化 */
  formatCost?: (amount: number, currency: string) => string;
  /** 覆盖 Token 数量格式化 */
  formatTokens?: (tokens: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunTraceLabels>;
}

export type RunTraceProps<TSource = RunTraceData> = RunTraceBaseProps &
  DataSourceProps<RunTraceData, TSource>;
