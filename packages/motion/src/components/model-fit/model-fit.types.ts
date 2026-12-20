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

export interface ModelFitProps extends Omit<ComponentProps<"article">, "title"> {
  models: FitModel[];
  machine: FitMachine;
  quants?: FitQuant[];
  quant?: string;
  defaultQuant?: string;
  onQuantChange?: (quant: string) => void;
  surface?: ModelFitSurface;
  title?: string;
}
