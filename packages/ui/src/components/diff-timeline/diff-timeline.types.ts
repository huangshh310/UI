/**
 * DiffTimeline 的公开类型：一次智能体运行的编辑序列、时间轴与受控浏览状态。
 */
import type { ComponentProps } from "react";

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

export interface DiffTimelineProps extends Omit<ComponentProps<"section">, "title"> {
  /** 代理身份与显示名 */
  agent: DiffTimelineAgent;
  /** 名称后的安静上下文文本，例如 PR 编号 */
  context?: string;
  /** 全部编辑；时间轴比例尺由全部编辑推导，播放过程中不会回缩 */
  edits: DiffEdit[];
  /** 运行已进行的秒数；缺省为最后一次编辑的时间，之后的编辑保持隐藏 */
  elapsed?: number;
  /** 仍在写入：像素标记闪烁、曲线端点呼吸、状态行播报当前文件 */
  live?: boolean;
  /** 时间轴总长度（秒）；缺省为运行时长向上取整到整分钟 */
  duration?: number;
  /** 文件列表滚动前显示的行数，卡片高度保持不变 */
  maxRows?: number;
  /** 受控打开的编辑在 edits 数组中的索引；null 表示关闭 */
  openEdit?: number | null;
  /** 非受控模式下初始打开的编辑索引 */
  defaultOpenEdit?: number | null;
  /** 打开或关闭编辑时触发；关闭时为 null */
  onOpenEditChange?: (index: number | null) => void;
}
