import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type TokenBudgetSurface = "clean" | "classic";

export interface BudgetRun {
  id: string;
  tokens: number;
  model?: string;
  label?: string;
}

export interface BudgetModel {
  id: string;
  name: string;
  color?: string;
}

/** 组件数据模型：由使用者提供，或经 adapter 从自有接口数据转换 */
export interface TokenBudgetData {
  runs: readonly BudgetRun[];
  limit: number;
  models: readonly BudgetModel[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface TokenBudgetLabels extends DataStateLabels {
  defaultTitle: string;
  action: string;
  avgUnit: string;
  limitTag: string;
  overCount: (count: number) => string;
  withinBudget: string;
  unknownModel: string;
  runFallback: (index: number) => string;
  overBy: (diff: string) => string;
  barAriaLabel: (name: string, model: string, value: string, over: boolean) => string;
  moreModels: (count: number) => string;
}

export interface TokenBudgetBaseProps
  extends Omit<ComponentProps<"article">, "children" | "title">, DataStatusProps {
  /** 卡片标题，非成功态下保持可见 */
  title?: ReactNode;
  /** 标题左侧自定义图标 */
  icon?: ReactNode;
  /** 外观风格 */
  surface?: TokenBudgetSurface;
  /** 模型未指定 color 时依次使用的颜色列表 */
  palette?: readonly string[];
  /** 受控的当前选中运行 ID */
  selectedRunId?: string | null;
  /** 非受控的初始选中运行 ID */
  defaultSelectedRunId?: string | null;
  /** 选中柱条变更时回调（取消选中时为 null） */
  onSelectedRunIdChange?: (runId: string | null, run: BudgetRun | null) => void;
  /** 标题栏右上角动作按钮回调；未提供时不渲染该按钮 */
  onAction?: () => void;
  /** 覆盖 Token 数值格式化 */
  formatValue?: (value: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<TokenBudgetLabels>;
}

export type TokenBudgetProps<TSource = TokenBudgetData> = TokenBudgetBaseProps &
  DataSourceProps<TokenBudgetData, TSource>;
