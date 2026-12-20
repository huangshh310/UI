import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

/** 视觉表面：clean 为单层卡片，classic 为外层托盘包裹内卡 */
export type PlanUsageMeterSurface = "clean" | "classic";

/** 尺寸：控制最大宽度、内边距与主数字字号 */
export type PlanUsageMeterSize = "sm" | "md" | "lg";

/** 用量状态：按已用比例与 warnAt 推导 */
export type PlanUsageState = "ok" | "warn" | "limit";

export interface PlanUsageCategory {
  /** 稳定标识；省略时以 label 作为渲染 key */
  id?: string;
  label: string;
  value: number;
  /** 分段颜色；省略时依次取 palette */
  color?: string;
}

export interface PlanUsageLimit {
  id?: string;
  label: string;
  used: number;
  /** 省略或传 null 表示无上限（展示斜纹轨道） */
  total?: number | null;
  unit?: string;
  decimals?: number;
}

export interface PlanUsagePeriod {
  id: string;
  label: string;
}

export interface PlanUsageDay {
  label: string;
  /** 未来日期传 null 显示为平底存根 */
  value: number | null;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface PlanUsageData {
  /** 套餐总额度 */
  total: number;
  /** 按业务分类的已用量 */
  categories: PlanUsageCategory[];
  /** 每日用量，提供时渲染趋势柱 */
  daily?: PlanUsageDay[];
  /** 附属资源限额，提供时渲染限额卡 */
  limits?: PlanUsageLimit[];
  /** 额度重置时间 */
  resetAt?: Date | string | number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface PlanUsageMeterLabels extends DataStateLabels {
  periodGroup: string;
  refresh: string;
  dailyTrend: string;
  dailyAverage: (value: string) => string;
  dayValue: (label: string, value: string, unit: string) => string;
  dayNoData: (label: string) => string;
  remaining: (value: string, unit: string) => string;
  limitReached: string;
  nearLimit: string;
  unlimited: string;
  upgrade: string;
  topUp: string;
  resetToday: string;
  resetIn: (days: number) => string;
  resetDate: (date: Date) => string;
}

export interface PlanUsageMeterBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 卡片标题 */
  title?: ReactNode;
  /** 标题下方的套餐名称 */
  plan?: ReactNode;
  /** 用量单位，例如「次调用」「积分」 */
  unit?: string;
  /** 统计周期选项，提供时渲染周期切换 */
  periods?: PlanUsagePeriod[];
  /** 受控的当前周期 */
  period?: string;
  /** 非受控的初始周期 */
  defaultPeriod?: string;
  onPeriodChange?: (id: string) => void;
  /** 进入预警状态的已用比例，0~1 */
  warnAt?: number;
  surface?: PlanUsageMeterSurface;
  size?: PlanUsageMeterSize;
  /** 分类未指定 color 时依次使用的颜色 */
  palette?: readonly string[];
  /** 覆盖数值格式化 */
  formatValue?: (value: number, decimals: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<PlanUsageMeterLabels>;
  /** 底部行动按钮：正常态为升级，预警与超限态为补充额度；未提供时不渲染按钮 */
  onUpgrade?: (state: PlanUsageState) => void;
  /** 提供时标题栏渲染刷新按钮；加载态自动禁用 */
  onRefresh?: () => void;
  /** 点击分类图例时触发 */
  onCategorySelect?: (category: PlanUsageCategory) => void;
  /** 点击每日趋势柱时触发 */
  onDaySelect?: (day: PlanUsageDay) => void;
}

export type PlanUsageMeterProps<TSource = PlanUsageData> = PlanUsageMeterBaseProps &
  DataSourceProps<PlanUsageData, TSource>;
