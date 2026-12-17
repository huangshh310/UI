import type { ComponentProps, ReactNode } from "react";

export type SwimLaneKind = "person" | "agent" | "tool";

export type SwimLaneTone = "ink" | "blue" | "violet" | "teal" | "green" | "orange" | "rose";

export type SwimTaskStatus = "queued" | "active" | "waiting" | "done" | "failed" | "skipped";

export type SwimTaskKind = "task" | "gate" | "start" | "end";

export type SwimRunStatus = "idle" | "running" | "waiting" | "done" | "failed";

export type SwimlanesSurface = "clean" | "classic";

export interface SwimLane {
  id: string;
  name: string;
  kind?: SwimLaneKind;
  role?: string;
  logo?: ReactNode;
  tone?: SwimLaneTone;
  description?: string;
}

export interface SwimTask {
  id: string;
  lane: string;
  title: string;
  status?: SwimTaskStatus;
  kind?: SwimTaskKind;
  /** 前驱任务 ID 列表；省略时承接上一项，传 [] 表示独立起点 */
  after?: readonly string[];
  duration?: string;
  detail?: string;
}

export interface HandoffSwimlanesProps extends Omit<
  ComponentProps<"section">,
  "title" | "onSelect"
> {
  lanes: readonly SwimLane[];
  tasks: readonly SwimTask[];
  title?: ReactNode;
  surface?: SwimlanesSurface;
  /** 单条泳道高度（px），默认 60，最小 48 */
  laneHeight?: number;
  /** 限高模式：提供后超出宽度时锁定左侧泳道栏并允许横向滚动 */
  fitHeight?: number;
  /** 展开或关闭任务详情时触发 */
  onSelect?: (task: SwimTask | null) => void;
  /** 审批门处于 waiting 态点击批准时触发 */
  onApprove?: (task: SwimTask) => void;
  /** 审批门处于 waiting 态点击拒绝时触发 */
  onReject?: (task: SwimTask) => void;
}
