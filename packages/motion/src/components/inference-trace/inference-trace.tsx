"use client";

/** InferenceTrace：将本地模型单次推理请求的权重加载、分词、预填充、KV 缓存、解码与流式输出绘制在同一时间轴瀑布图中。 */
import { cn } from "@matt-ui/utils";
import { useReducedMotion } from "motion/react";
import { useMemo } from "react";
import { buildInferenceTraceModel } from "./inference-trace.model.js";
import { TraceChart } from "./inference-trace.chart.js";
import { TraceHeader, TraceSummaryBar } from "./inference-trace.parts.js";
import type { InferenceTraceLabels, InferenceTraceProps } from "./inference-trace.types.js";
import { itrcRoot } from "./inference-trace.variants.js";

const DEFAULT_LABELS: Required<InferenceTraceLabels> = {
  donePrefix: "已完成",
  runningPrefix: "生成中",
  firstTokenLabel: "首字延迟",
  tokensLabel: "输出 Token",
  speedUnit: "tok/s",
};

export function InferenceTrace(props: InferenceTraceProps) {
  const {
    model,
    steps,
    now,
    span,
    firstToken,
    tokens,
    speed,
    surface = "clean",
    title = "推理轨迹",
    labels,
    className,
    ...rest
  } = props;
  const reducedMotion = Boolean(useReducedMotion());
  const mergedLabels = useMemo<Required<InferenceTraceLabels>>(
    () => ({ ...DEFAULT_LABELS, ...labels }),
    [labels],
  );
  const computed = useMemo(
    () => buildInferenceTraceModel({ steps, now, span, firstToken }),
    [steps, now, span, firstToken],
  );

  return (
    <article
      aria-label={title}
      data-slot="inference-trace"
      data-surface={surface}
      data-done={computed.done ? "true" : "false"}
      className={cn(itrcRoot, className)}
      {...rest}
    >
      <TraceHeader
        model={model}
        computed={computed}
        labels={mergedLabels}
        reducedMotion={reducedMotion}
      />
      <TraceChart computed={computed} reducedMotion={reducedMotion} />
      <TraceSummaryBar
        computed={computed}
        firstToken={firstToken}
        tokens={tokens}
        speed={speed}
        labels={mergedLabels}
      />
    </article>
  );
}
