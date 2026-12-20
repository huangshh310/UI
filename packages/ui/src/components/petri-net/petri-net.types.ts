import type { ComponentProps, ReactNode } from "react";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

export type PetriNetSurface = "clean" | "classic";

export type PetriStatus =
  "waiting" | "ready" | "approval" | "starting" | "working" | "sending" | "done";

interface PetriNode {
  id: string;
  label: string;
  /** 网格坐标允许小数。 */
  col: number;
  row: number;
}

export interface PetriPlace extends PetriNode {
  tokens?: number;
  kind?: "end";
}

export interface PetriTransition extends PetriNode {
  /** 每条输入弧消耗一枚令牌。 */
  inputs: readonly string[];
  /** 完成后向每条输出弧交付一枚令牌。 */
  outputs: readonly string[];
  agent?: { id: string; name: string; color?: string };
  person?: { name: string; photo?: string };
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有工作流定义转换 */
export interface PetriNetData {
  /** 可选流程名称（未传 title 时作为标题） */
  name?: string;
  places: readonly PetriPlace[];
  transitions: readonly PetriTransition[];
  /** 自动触发顺序，嵌套数组表示并行组。省略时手动触发。 */
  run?: readonly (string | readonly string[])[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PetriNetLabels extends DataStateLabels {
  title: string;
  play: string;
  pause: string;
  reset: string;
  tokens: string;
  fired: string;
  boardAria: string;
  placeTitle: (label: string, count: number) => string;
  defaultActor: string;
  inputsProgress: (ready: number, total: number) => string;
  inputsLabel: string;
  outputsLabel: string;
  none: string;
  inputReady: string;
  inputPending: string;
  approve: string;
  trigger: string;
  status: Record<PetriStatus, string>;
  announcePaused: string;
  announceCompleted: (label: string) => string;
  announceWorking: (label: string) => string;
  announceWaitingApproval: (label: string, person: string) => string;
}

export interface PetriNetBaseProps
  extends Omit<ComponentProps<"section">, "children" | "title">, DataStatusProps {
  /** 流程标题；缺省时回退到 data.name 或 labels.title */
  title?: ReactNode;
  /** 自动演示结束后重新开始，默认开启 */
  loop?: boolean;
  /** 收取、交付令牌各需的毫秒数，默认 650，工作阶段耗时为两倍 */
  pace?: number;
  /** 受控暂停状态 */
  paused?: boolean;
  /** 非受控初始暂停状态，默认 false */
  defaultPaused?: boolean;
  /** 暂停/继续状态变化回调 */
  onPausedChange?: (paused: boolean) => void;
  /** 成功取得输入令牌时调用；未提供时详情浮层不渲染手动批准/触发动作按钮 */
  onFire?: (transitionId: string) => void;
  /** 点击重置按钮时回调 */
  onReset?: () => void;
  /** 覆盖智能体未指定 color 时循环使用的色板（CSS 颜色值） */
  palette?: readonly string[];
  surface?: PetriNetSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<Omit<PetriNetLabels, "status">> & {
    status?: Partial<Record<PetriStatus, string>>;
  };
}

export type PetriNetProps<TSource = PetriNetData> = PetriNetBaseProps &
  DataSourceProps<PetriNetData, TSource>;
