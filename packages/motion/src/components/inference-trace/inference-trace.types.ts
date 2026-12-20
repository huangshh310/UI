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

export interface InferenceTraceLabels {
  /** 完成态徽章前缀，默认「已完成」 */
  donePrefix?: string;
  /** 生成态徽章前缀，默认「生成中」 */
  runningPrefix?: string;
  /** 底部首字延迟标签，默认「首字延迟」 */
  firstTokenLabel?: string;
  /** 底部生成 token 数标签，默认「输出 Token」 */
  tokensLabel?: string;
  /** 吞吐速率单位，默认「tok/s」 */
  speedUnit?: string;
}

export interface InferenceTraceProps extends Omit<ComponentProps<"article">, "title"> {
  model: InferenceTraceModel;
  steps: InferenceTraceStep[];
  /** 请求自开始以来的当前时刻（毫秒）；省略时默认展示全部阶段完成态 */
  now?: number;
  /** 固定时间轴总长度（毫秒）；省略时自动向上取整至整洁刻度 */
  span?: number;
  /** 首字延迟时间（毫秒），绘制纵向首字参考虚线并填充底部首字指标 */
  firstToken?: number;
  /** 当前已生成的输出 token 数量 */
  tokens?: number;
  /** 当前生成速率（tokens/s） */
  speed?: number;
  /** 视觉表面：clean 为轻量精致圆角条，classic 为胶囊徽章与圆润条带 */
  surface?: InferenceTraceSurface;
  /** 区域无障碍名称，默认「推理轨迹」 */
  title?: string;
  /** 可选文案定制 */
  labels?: InferenceTraceLabels;
}
