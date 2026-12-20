import type { DataSourceProps, DataStateLabels, DataStatusProps } from "@matt-ui/ui/data-state";
import type { ComponentProps, ReactNode } from "react";

export type InferenceTraceSurface = "clean" | "classic";

export type InferenceTraceStepKind =
  "load" | "tokenize" | "prefill" | "cache" | "decode" | "stream" | "other";

export type InferenceTraceStepState = "waiting" | "running" | "done";

export interface InferenceTraceModel {
  /** 模型名称，如 Llama 3.1 8B */
  name: string;
  /** 量化精度、运行硬件等辅助信息 */
  detail?: string;
  /** 模型厂商图标 */
  icon?: ReactNode;
}

export interface InferenceTraceStep {
  id: string;
  label: string;
  /** 阶段起点时间（毫秒） */
  start: number;
  /** 阶段结束时间（毫秒） */
  end: number;
  /** 阶段副信息（如 4.9 GB、1,240 tokens） */
  detail?: string;
  /** 阶段语义类别，决定默认图标与瀑布条色彩 */
  kind?: InferenceTraceStepKind;
  /** 可选自定义阶段图标 */
  icon?: ReactNode;
}

/** 组件数据模型：由使用者直接提供，或经 adapter 从自有接口数据转换 */
export interface InferenceTraceData {
  /** 执行推理的模型 */
  model: InferenceTraceModel;
  /** 推理阶段 */
  steps: InferenceTraceStep[];
  /** 首字延迟时间（毫秒），绘制纵向首字参考虚线并填充底部首字指标 */
  firstToken?: number;
  /** 当前已生成的输出 token 数量 */
  tokens?: number;
  /** 当前生成速率（tokens/s） */
  speed?: number;
}

/** 组件内部生成的全部文案；含变量的文案为函数 */
export interface InferenceTraceLabels extends DataStateLabels {
  /** 区域无障碍名称，无数据时也作为标题展示 */
  title: string;
  /** 完成态徽章前缀 */
  done: string;
  /** 生成态徽章前缀 */
  running: string;
  /** 底部首字延迟标签 */
  firstToken: string;
  /** 底部生成 token 数标签 */
  tokens: string;
  /** 吞吐速率，参数为已格式化的数值 */
  speed: (value: string) => string;
}

export interface InferenceTraceBaseProps
  extends Omit<ComponentProps<"article">, "title" | "children">, DataStatusProps {
  /** 请求自开始以来的当前时刻（毫秒）；省略时展示全部阶段完成态 */
  now?: number;
  /** 固定时间轴总长度（毫秒）；省略时自动向上取整至整洁刻度 */
  span?: number;
  /** 视觉表面：clean 为轻量精致圆角条，classic 为胶囊徽章与圆润条带 */
  surface?: InferenceTraceSurface;
  /** 覆盖时长格式化（徽章、阶段耗时、首字延迟） */
  formatDuration?: (ms: number) => string;
  /** 覆盖数值格式化（输出 token 数、吞吐速率） */
  formatValue?: (value: number, decimals: number) => string;
  /** 覆盖组件内部文案 */
  labels?: Partial<InferenceTraceLabels>;
}

export type InferenceTraceProps<TSource = InferenceTraceData> = InferenceTraceBaseProps &
  DataSourceProps<InferenceTraceData, TSource>;
