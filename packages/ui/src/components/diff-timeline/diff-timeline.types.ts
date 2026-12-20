/**
 * DiffTimeline 的公开类型：数据模型、文案、事件与 Props。
 */
import type { ComponentProps } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 差异行的类型 */
export type DiffTimelineLineType = "add" | "remove" | "context";

/** 一条可选的差异行，悬停或键盘浏览编辑时展示 */
export interface DiffTimelineLine {
  type: DiffTimelineLineType;
  content: string;
}

/** 一次文件编辑：at 为距运行开始的秒数 */
export interface DiffEdit {
  at: number;
  file: string;
  added: number;
  removed: number;
  diff?: DiffTimelineLine[];
}

/** 执行本次运行的代理；id 用于生成稳定的像素标记 */
export interface DiffTimelineAgent {
  id: string;
  name: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface DiffTimelineData {
  /** 全部编辑；时间轴比例尺由全部编辑推导，播放过程中不会回缩 */
  edits: readonly DiffEdit[];
  /** 可选代理信息，可被顶层 agent 属性覆盖 */
  agent?: DiffTimelineAgent;
  /** 可选上下文文本，可被顶层 context 属性覆盖 */
  context?: string;
  /** 可选已进行秒数，可被顶层 elapsed 属性覆盖 */
  elapsed?: number;
  /** 可选时间轴总长度（秒），可被顶层 duration 属性覆盖 */
  duration?: number;
  /** 可选实时写入状态，可被顶层 live 属性覆盖 */
  live?: boolean;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface DiffTimelineLabels extends DataStateLabels {
  defaultAgent: string;
  editingPrefix: string;
  waitingForFirstEdit: string;
  noEditsYet: string;
  doneSummary: (count: number, clock: string) => string;
  acrossFiles: (count: number) => string;
  added: string;
  removed: string;
  net: string;
  changedLines: string;
  filesLabel: string;
  binary: string;
  waitingForChanges: string;
  noFileChanges: string;
  chartAria: (agentName: string) => string;
}

export interface DiffTimelineBaseProps
  extends Omit<ComponentProps<"section">, "title" | "children">, DataStatusProps {
  /** 代理身份与显示名；省略时取 data.agent 或 labels.defaultAgent */
  agent?: DiffTimelineAgent;
  /** 名称后的安静上下文文本，例如 PR 编号 */
  context?: string;
  /** 运行已进行的秒数；缺省为 data.elapsed 或最后一次编辑的时间 */
  elapsed?: number;
  /** 仍在写入：像素标记闪烁、曲线端点呼吸、状态行播报当前文件 */
  live?: boolean;
  /** 时间轴总长度（秒）；缺省为 data.duration 或运行时长向上取整到整分钟 */
  duration?: number;
  /** 文件列表滚动前显示的行数，卡片高度保持不变 */
  maxRows?: number;
  /** 受控打开的编辑在 edits 数组中的索引；null 表示关闭 */
  openEdit?: number | null;
  /** 非受控模式下初始打开的编辑索引 */
  defaultOpenEdit?: number | null;
  /** 打开或关闭编辑时触发；关闭时为 null */
  onOpenEditChange?: (index: number | null) => void;
  /** 覆盖行数/刻度数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖时长（秒）格式化 */
  formatDuration?: (seconds: number) => string;
  /** 覆盖组件内部文案与状态文案 */
  labels?: Partial<DiffTimelineLabels>;
}

export type DiffTimelineProps<TSource = DiffTimelineData> = DiffTimelineBaseProps &
  DataSourceProps<DiffTimelineData, TSource>;
