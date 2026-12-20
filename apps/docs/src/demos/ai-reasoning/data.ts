/**
 * AiReasoning 示例数据。正式组件不内置任何推理步骤，这里的数据只服务于展示站示例。
 */
import type { AiReasoningStep } from "@matt-ui/motion";

export const KYOTO_TRIP_STEPS: AiReasoningStep[] = [
  {
    id: "s1",
    tag: "天气",
    title: "查询京都本周末天气与日落时间",
    detail: "周六多云转晴 21°C，鸭川日落约 17:42，适合户外步行。",
    duration: "0.6s",
  },
  {
    id: "s2",
    tag: "路线",
    title: "按步行距离串联东山与冈崎街区",
    detail: "南禅寺 → 哲学之道 → 京瓷美术馆总步行约 3.2 公里。",
    duration: "0.9s",
  },
  {
    id: "s3",
    tag: "精选",
    title: "筛选高评分手冲咖啡馆与晚餐位置",
    detail: "剔除需长队预约门店，保留三家可直接到店的小馆。",
    duration: "0.5s",
  },
];

/** 模拟流式推理过程中已经产生的步骤 */
export const STREAMING_STEPS: AiReasoningStep[] = KYOTO_TRIP_STEPS.slice(0, 2);

/** 模拟模型推理接口返回的原始轨迹结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface ReasoningTraceEvent {
  seq: number;
  kind: "tool_call" | "analysis";
  summary: string;
  output?: string;
  elapsed_ms: number;
}

export const REASONING_TRACE: ReasoningTraceEvent[] = [
  {
    seq: 1,
    kind: "tool_call",
    summary: "Search release checklist",
    output: "Found 12 open items in the release board.",
    elapsed_ms: 420,
  },
  {
    seq: 2,
    kind: "analysis",
    summary: "Compare regression results",
    output: "All 128 regression cases passed on the RC build.",
    elapsed_ms: 880,
  },
  { seq: 3, kind: "analysis", summary: "Draft go / no-go summary", elapsed_ms: 310 },
];

export const toReasoningSteps = (events: ReasoningTraceEvent[]): AiReasoningStep[] =>
  events.map((event) => ({
    id: String(event.seq),
    title: event.summary,
    detail: event.output,
    tag: event.kind === "tool_call" ? "tool" : undefined,
    duration: `${(event.elapsed_ms / 1000).toFixed(1)}s`,
  }));
