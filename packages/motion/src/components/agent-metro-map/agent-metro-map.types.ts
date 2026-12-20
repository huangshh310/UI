import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type MetroLabelSide = "below" | "above" | "left" | "right";
export type MetroStationStatus = "waiting" | "failed";
export type MetroLineStatus = "running" | "done" | "idle";

/** 站点的派生展示状态：显式 status 优先，否则按经过线路的列车位置推导 */
export type MetroStationState = "waiting" | "failed" | "current" | "passed" | "upcoming";

export interface MetroTool {
  name: string;
  description?: string;
  logo?: ReactNode;
}

export interface MetroStation {
  id: string;
  label: string;
  col: number;
  row: number;
  labelSide?: MetroLabelSide;
  status?: MetroStationStatus;
  detail?: string;
  tools?: MetroTool[];
  duration?: string;
}

export interface MetroLine {
  id: string;
  name: string;
  stations: string[];
  at?: string;
  status?: MetroLineStatus;
  color?: string;
  model?: string;
  logo?: ReactNode;
}

/** 组件数据模型：站点网格与线路列表 */
export interface AgentMetroMapData {
  stations: MetroStation[];
  lines: MetroLine[];
}

export type MetroSelection = { station: MetroStation } | { line: MetroLine } | null;

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface AgentMetroMapLabels extends DataStateLabels {
  stateWaiting: string;
  stateFailed: string;
  stateCurrent: string;
  statePassed: string;
  stateUpcoming: string;
  /** 换乘站徽标与读屏文案 */
  interchange: string;
  /** 站点读屏文案中的经过线路，names 已按顿号拼接 */
  passingLines: (names: string) => string;
  lineIdle: string;
  lineDone: string;
  linePosition: (station: string, stop: number, total: number) => string;
  /** 站点详情中线路的站序 */
  stopOf: (stop: number, total: number) => string;
  /** 线路详情中当前站的徽标 */
  currentStop: string;
  approve: string;
  reject: string;
  closeDetail: string;
  stationDetail: (label: string) => string;
  lineDetail: (name: string) => string;
}

export interface AgentMetroMapBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 卡片标题，同时作为区域的可访问名称 */
  title?: ReactNode;
  /** 受控的当前详情选择；null 表示关闭 */
  selection?: MetroSelection;
  /** 非受控的初始详情选择 */
  defaultSelection?: MetroSelection;
  /** 打开或关闭站点与线路详情时触发，关闭时为 null */
  onSelectionChange?: (selection: MetroSelection) => void;
  /** 提供时待审批站点详情渲染「批准」按钮 */
  onApprove?: (station: MetroStation) => void;
  /** 提供时待审批站点详情渲染「拒绝」按钮 */
  onReject?: (station: MetroStation) => void;
  /** 覆盖组件内部文案 */
  labels?: Partial<AgentMetroMapLabels>;
}

export type AgentMetroMapProps<TSource = AgentMetroMapData> = AgentMetroMapBaseProps &
  DataSourceProps<AgentMetroMapData, TSource>;
