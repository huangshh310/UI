import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type TaintFlowSurface = "clean" | "classic";
export type TaintParticipantKind = "person" | "agent" | "tool" | "source";

export interface TaintParticipant {
  id: string;
  name: string;
  kind?: TaintParticipantKind;
  /** 不可信来源：从它发出的消息自动标记为受污染 */
  untrusted?: boolean;
}

export interface TaintMessage {
  id: string;
  from: string;
  to: string;
  label: string;
  kind?: "call" | "reply";
  tainted?: boolean;
  /** 被护栏拦截；传字符串时作为拦截原因展示 */
  blocked?: boolean | string;
  detail?: string;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface TaintFlowData {
  /** 泳道参与方，按列顺序排列 */
  participants: TaintParticipant[];
  /** 按时间顺序排列的调用与返回消息 */
  messages: TaintMessage[];
  /** 拦截消息的护栏名称；省略时使用 labels.guard */
  guard?: string;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TaintFlowLabels extends DataStateLabels {
  /** 未传 title 时的标题 */
  title: string;
  /** 时序图滚动区域的无障碍名称 */
  region: string;
  taintedFrom: (step: number) => string;
  /** 消息按钮的读屏后缀 */
  stepSuffix: (step: number) => string;
  blockedSuffix: string;
  taintedSuffix: string;
  badgeBlocked: string;
  badgeTainted: string;
  badgeClean: string;
  detailHeading: (step: number, from: string, to: string) => string;
  taintSource: (step: number, source: string) => string;
  /** 数据未提供 guard 时的护栏名称 */
  guard: string;
  /** 拦截消息未提供原因时的说明 */
  blockedReason: string;
  closeDetail: string;
}

export interface TaintFlowBaseProps
  extends Omit<ComponentProps<"div">, "children" | "title">, DataStatusProps {
  /** 卡片标题 */
  title?: ReactNode;
  surface?: TaintFlowSurface;
  /** 受控的选中消息 id，null 表示未选中 */
  selectedId?: string | null;
  /** 非受控的初始选中消息 id */
  defaultSelectedId?: string | null;
  /** 选中消息变化时触发；再次点击同一消息或关闭详情时传 null */
  onSelectedIdChange?: (id: string | null, message: TaintMessage | null) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<TaintFlowLabels>;
}

export type TaintFlowProps<TSource = TaintFlowData> = TaintFlowBaseProps &
  DataSourceProps<TaintFlowData, TSource>;
