import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type RunningTaskState = "running" | "needs-you" | "paused" | "done";

export type RunningNowSurface = "clean" | "classic";

export type RunningNowAlign = "start" | "end";

/** 单条后台任务：组件数据模型的列表条目 */
export interface RunningTask {
  id: string;
  title: string;
  /** 当前步骤说明 */
  step: string;
  /** 已完成步骤数 */
  done: number;
  /** 总步骤数 */
  total: number;
  state: RunningTaskState;
}

/** 组件内部生成的全部文案，继承数据状态文案 */
export interface RunningNowLabels extends DataStateLabels {
  heading: string;
  running: string;
  needsYou: string;
  paused: string;
  done: string;
  /** 没有运行中、待处理或暂停任务时触发器显示的文案 */
  idle: string;
  open: string;
  openAll: string;
  pauseAction: string;
  resumeAction: string;
}

export interface RunningNowBaseProps
  extends Omit<ComponentProps<"div">, "children" | "onPause">, DataStatusProps {
  /** 受控的浮层展开状态 */
  open?: boolean;
  /** 非受控的初始展开状态 */
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 提供时运行中任务渲染暂停按钮 */
  onPause?: (id: string) => void;
  /** 提供时已暂停任务渲染继续按钮 */
  onResume?: (id: string) => void;
  /** 提供时任务行可点击打开，待处理任务渲染打开按钮 */
  onOpen?: (id: string) => void;
  /** 提供时浮层底部渲染查看全部按钮 */
  onOpenAll?: () => void;
  align?: RunningNowAlign;
  surface?: RunningNowSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunningNowLabels>;
}

export type RunningNowProps<TSource = readonly RunningTask[]> = RunningNowBaseProps &
  DataSourceProps<readonly RunningTask[], TSource>;
