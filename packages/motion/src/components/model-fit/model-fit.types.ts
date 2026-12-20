import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type ModelFitSurface = "clean" | "classic";

export type ModelFitTier = "fast" | "well" | "tight" | "no";

export interface FitQuant {
  id: string;
  label: string;
  /** 每个参数占用的位数，用于未指定实测体积时估算内存占用 */
  bitsPerWeight: number;
}

export interface FitModel {
  id: string;
  name: string;
  /** 参数量（十亿 B），如 8、14、70 */
  params: number;
  context?: string;
  icon?: ReactNode;
  /** 可选按量化 id 指定的实测内存占用（GB） */
  sizes?: Record<string, number>;
}

export interface FitMachine {
  name: string;
  detail?: string;
  /** 机器总内存（GB） */
  total: number;
  /** 可供模型使用的内存上限（GB） */
  free: number;
  icon?: ReactNode;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface ModelFitData {
  /** 评估所在的机器 */
  machine: FitMachine;
  /** 待评估的模型 */
  models: FitModel[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ModelFitLabels extends DataStateLabels {
  /** 区域无障碍名称，无数据时也作为标题展示 */
  title: string;
  /** 量化切换组的无障碍名称 */
  quantGroup: string;
  /** 机器未提供 detail 时的内存说明，参数为已格式化的总内存 */
  machineMemory: (total: string) => string;
  /** 模型行的可用内存后缀，参数为已格式化的可用内存 */
  ofFree: (free: string) => string;
  /** 底部汇总：当前量化下可运行的模型数 */
  summary: (quant: string, fitCount: number, total: number) => string;
  /** 底部可用内存，参数为已格式化的可用内存 */
  available: (free: string) => string;
  /** 适配等级的读屏文案 */
  tiers: Record<ModelFitTier, string>;
}

export interface ModelFitBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 量化档位（UI 配置），默认 Q4 / Q5 / Q8 / F16 */
  quants?: FitQuant[];
  /** 受控的当前量化 id */
  quant?: string;
  /** 非受控的初始量化 id，默认第一档 */
  defaultQuant?: string;
  /** 切换量化时调用 */
  onQuantChange?: (quant: string) => void;
  surface?: ModelFitSurface;
  /** 覆盖内存数值（GB）格式化 */
  formatValue?: (gb: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<ModelFitLabels>;
}

export type ModelFitProps<TSource = ModelFitData> = ModelFitBaseProps &
  DataSourceProps<ModelFitData, TSource>;
