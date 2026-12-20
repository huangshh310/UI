import type { ComponentProps, ReactNode } from "react";

export type RunWindowSurface = "clean" | "classic";

export interface RunWindowAgent {
  id: string;
  name: string;
}

/** 运行窗口的起止分钟数（自当日 00:00 起） */
export type RunWindowValue = readonly [start: number, end: number];

/** 组件内部生成的全部文案；含变量的文案为函数，时间与时长参数已按 formatTime / formatSpan 格式化 */
export interface RunWindowLabels {
  /** 未传 title 时的默认标题 */
  title: string;
  /** 未传 label 时底部的任务名称 */
  task: string;
  /** 右上角动作按钮文字 */
  action: string;
  startsIn: (span: string) => string;
  remaining: (span: string) => string;
  done: string;
  adjustStart: (time: string) => string;
  adjustEnd: (time: string) => string;
  /** 窗口主体的读屏补充说明 */
  windowRange: (start: string, end: string) => string;
}

export interface RunWindowProps extends Omit<
  ComponentProps<"div">,
  "children" | "onChange" | "title" | "defaultValue"
> {
  /** 标尺可视起止分钟数 */
  range: RunWindowValue;
  /** 受控的窗口起止分钟数 */
  value?: RunWindowValue;
  /** 非受控的初始窗口；缺省为整个 range */
  defaultValue?: RunWindowValue;
  /** 拖拽、缩放或键盘微调后回调新的起止分钟数 */
  onValueChange?: (value: [number, number]) => void;
  /** 当前时刻分钟数，决定现在标线与阶段 */
  now: number;
  /** 拖拽与方向键的分钟步长，同时是最短窗口时长 */
  step?: number;
  /** 禁用调整，窗口降低不透明度 */
  disabled?: boolean;
  /** 只读：展示窗口但不可调整 */
  readOnly?: boolean;
  /** 错误提示，提供时窗口标记 data-invalid 并在底部以 role=alert 展示 */
  error?: ReactNode;
  agent: RunWindowAgent;
  /** 底部任务名称，默认 labels.task */
  label?: ReactNode;
  /** 顶栏标题，默认 labels.title */
  title?: ReactNode;
  icon?: ReactNode;
  /** 提供时右上角渲染动作按钮 */
  onAction?: () => void;
  surface?: RunWindowSurface;
  /** 覆盖时刻格式化，默认 "HH:mm" */
  formatTime?: (minutes: number) => string;
  /** 覆盖时长格式化，默认 "1 小时 30 分" */
  formatSpan?: (minutes: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<RunWindowLabels>;
}
