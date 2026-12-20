"use client";

/**
 * 示例：AiReasoning 极简无框内联披露形态（inline），无缝贴合 C 端对话正文上方。
 */
import { AiReasoning } from "@matt-ui/motion";
import { KYOTO_TRIP_STEPS } from "./data";

export default function AiReasoningInlineDemo() {
  return (
    <div className="flex w-full max-w-xl flex-col gap-3 rounded-2xl border border-solid border-border/80 bg-card p-5 shadow-xs dark:border-white/10">
      <AiReasoning
        data={KYOTO_TRIP_STEPS}
        variant="inline"
        phase="completed"
        title="已完成深度思考"
        duration="2.1s"
        tokens="312 tok"
        defaultExpanded
      />
      <p className="m-0 text-[14.5px] leading-[1.78] text-foreground/90">
        周六天气清朗、日落约在 17:42，建议从南禅寺沿哲学之道一路步行至冈崎街区，全程约 3.2
        公里，傍晚顺路在鸭川附近吃晚餐。
      </p>
    </div>
  );
}
