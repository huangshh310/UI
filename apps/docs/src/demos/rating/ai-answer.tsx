"use client";

/**
 * 示例：Rating 用在 AI 回答下方，收集 1–5 星质量反馈。
 */
import { Rating } from "@matt-ui/ui";
import { Sparkles } from "lucide-react";
import { useState } from "react";

export default function RatingAiAnswerDemo() {
  const [value, setValue] = useState(0);
  return (
    <div className="w-full max-w-lg rounded-2xl border border-solid border-border/75 bg-card p-4">
      <div className="flex items-start gap-2.5">
        <span
          aria-hidden="true"
          className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-lg bg-foreground text-background"
        >
          <Sparkles className="size-3.5" />
        </span>
        <div className="min-w-0">
          <p className="m-0 text-xs font-semibold text-foreground">Agent</p>
          <p className="m-0 mt-1.5 text-sm leading-relaxed text-foreground/90">
            已把 14 份会议记录压缩为 6 条决策摘要，并为每条标注了负责人和截止日期。
          </p>
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-solid border-border/55 pt-3">
        <span className="text-[11px] text-muted-foreground">
          {value > 0 ? `已记录 ${value} 星反馈` : "这条回答有帮助吗？"}
        </span>
        <Rating
          aria-label="为这条回答评分"
          value={value}
          onValueChange={setValue}
          showValue
          size="sm"
        />
      </div>
    </div>
  );
}
