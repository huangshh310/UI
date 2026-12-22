/**
 * AiChatRevenueScreen 公开类型定义。
 */
import type { ComponentProps } from "react";
import type { AppShellData, AppShellFrameVariant } from "../app-shell-inset/index.js";
import type { DataSourceProps, DataStateLabels, DataStatusProps } from "../data-state/index.js";

/** 可切换的营收分析视图 */
export type RevenueAnalysisView = "yoy" | "region" | "forecast";

/** 指标变化方向 */
export type RevenueTrendDirection = "up" | "down" | "flat";

/** 嵌入式 KPI 指标卡条目 */
export interface RevenueKpiMetric {
  id: string;
  label: string;
  value: number;
  formattedValue?: string;
  delta: string;
  trend: RevenueTrendDirection;
  note?: string;
}

/** 周度同比双折线图数据点 */
export interface RevenueYoyPoint {
  id: string;
  period: string;
  current: number;
  previous: number;
}

/** 按大区拆分横向占比条目 */
export interface RevenueRegionItem {
  id: string;
  name: string;
  revenue: number;
  share: number;
  growth: string;
  trend: RevenueTrendDirection;
  accounts?: number;
}

/** 营收预测趋势与置信区间数据点 */
export interface RevenueForecastPoint {
  id: string;
  period: string;
  actual?: number;
  projected: number;
  low: number;
  high: number;
}

/** 时间范围筛选选项 */
export interface RevenueTimeRangeOption {
  id: string;
  label: string;
}

/** 对话流消息条目 */
export interface RevenueChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp?: string;
  kpis?: readonly RevenueKpiMetric[];
  insights?: readonly string[];
  showAnalytics?: boolean;
  sourceNote?: string;
}

/** AiChatRevenueScreen 数据模型 */
export interface AiChatRevenueScreenData {
  title: string;
  subtitle?: string;
  datasetLabel?: string;
  ranges?: readonly RevenueTimeRangeOption[];
  messages: readonly RevenueChatMessage[];
  yoySeries: readonly RevenueYoyPoint[];
  regions: readonly RevenueRegionItem[];
  forecastSeries: readonly RevenueForecastPoint[];
  forecastTarget?: number;
  followUps?: readonly string[];
}

/** 组件全部可见文案与无障碍标签 */
export interface AiChatRevenueScreenLabels extends DataStateLabels {
  threadRegion: string;
  rangeGroup: string;
  viewTabsLabel: string;
  yoyTab: string;
  regionTab: string;
  forecastTab: string;
  currentSeries: string;
  previousSeries: string;
  actualSeries: string;
  projectedSeries: string;
  confidenceBand: string;
  targetLine: string;
  yoyChartLabel: string;
  regionChartLabel: string;
  forecastChartLabel: string;
  yoyDeltaLabel: string;
  selectedPointPrefix: string;
  regionAccountsSuffix: string;
  insightsHeading: string;
  exportAction: string;
  composerLabel: string;
  composerPlaceholder: string;
  sendAction: string;
  followUpHeading: string;
  userRole: string;
  analystRole: string;
  justNow: string;
}

export interface AiChatRevenueScreenBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 可选应用外壳形态，传 false 或省略时不包裹外壳 */
  shell?: AppShellFrameVariant | false;
  /** 启用 shell 时透传给 AppShell 的导航数据 */
  shellData?: AppShellData;
  /** 受控当前分析视图 */
  activeView?: RevenueAnalysisView;
  /** 非受控初始分析视图 */
  defaultActiveView?: RevenueAnalysisView;
  /** 切换分析视图回调 */
  onViewChange?: (view: RevenueAnalysisView) => void;
  /** 受控时间范围 ID */
  range?: string;
  /** 非受控初始时间范围 ID */
  defaultRange?: string;
  /** 切换时间范围回调 */
  onRangeChange?: (rangeId: string) => void;
  /** 受控当前选中大区 ID */
  selectedRegionId?: string;
  /** 非受控初始选中大区 ID */
  defaultSelectedRegionId?: string;
  /** 点击大区行下钻回调 */
  onSelectRegion?: (region: RevenueRegionItem) => void;
  /** 点击同比折线图数据点回调 */
  onSelectPoint?: (point: RevenueYoyPoint) => void;
  /** 提交继续追问回调 */
  onSendPrompt?: (prompt: string, context: { range: string; view: RevenueAnalysisView }) => void;
  /** 导出当前分析视图回调 */
  onExport?: (view: RevenueAnalysisView, range: string) => void;
  /** 自定义数值格式化函数 */
  formatValue?: (v: number) => string;
  /** 覆盖组件内部文案与无障碍标签 */
  labels?: Partial<AiChatRevenueScreenLabels>;
}

export type AiChatRevenueScreenProps<TSource = AiChatRevenueScreenData> =
  AiChatRevenueScreenBaseProps & DataSourceProps<AiChatRevenueScreenData, TSource>;
