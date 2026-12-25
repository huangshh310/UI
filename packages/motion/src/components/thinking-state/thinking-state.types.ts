import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps } from "react";

export type ThinkingStateSurface = "clean" | "classic";

export type ThinkingStateVariant = "timeline" | "minimal";

export interface ThinkingSource {
  label: string;
  href?: string;
  domain?: string;
  badge?: string;
}

export interface ThinkingStep {
  id: string;
  label: string;
  sources?: readonly ThinkingSource[];
  moreSources?: readonly ThinkingSource[];
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface ThinkingStateLabels extends DataStateLabels {
  /** 思考进行中的标题 */
  thinking: (seconds: number) => string;
  /** 思考结束后的标题 */
  thought: (seconds: number) => string;
  /** 时间线末尾的完成行 */
  done: string;
  /** 极简模式下的默认思考文案 */
  minimal: string;
  /** 极简模式下的默认完成文案 */
  minimalDone: string;
  /** 展开更多来源按钮 */
  moreSources: (count: number) => string;
  /** 收起更多来源按钮 */
  lessSources: string;
}

export interface ThinkingStateBaseProps
  extends Omit<ComponentProps<"div">, "children">, DataStatusProps {
  /** 展示形态：timeline 分步时间线（默认）或 minimal 极简微光标签 */
  variant?: ThinkingStateVariant;
  /** 极简模式下的自定义文案；省略时按 done / showElapsed 选用默认文案 */
  label?: string;
  /** 极简模式是否进入完成态（停止扫光与计时） */
  done?: boolean;
  /** 极简模式下是否显示像素点阵指示器，默认 false */
  showIndicator?: boolean;
  /** 极简模式下是否显示思考计时，默认 false */
  showElapsed?: boolean;
  /** 每条步骤逐条出现的间隔（毫秒）；0 表示一次性展示全部并直接进入完成态 */
  stepMs?: number;
  /** 完成后是否在 2.8 秒后从头重播 */
  loop?: boolean;
  /** 完成时自动收起时间线（经 onExpandedChange 上报） */
  collapseOnDone?: boolean;
  /** 受控的时间线展开状态 */
  expanded?: boolean;
  /** 非受控的初始展开状态 */
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
  /** 全部步骤展示完成时触发，参数为思考耗时（秒） */
  onDone?: (seconds: number) => void;
  surface?: ThinkingStateSurface;
  /** 覆盖组件内部文案 */
  labels?: Partial<ThinkingStateLabels>;
}

/** data 为思考步骤列表，可经 adapter 从自有结构转换 */
export type ThinkingStateProps<TSource = ThinkingStep[]> = ThinkingStateBaseProps &
  DataSourceProps<ThinkingStep[], TSource>;
