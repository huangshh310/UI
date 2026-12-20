"use client";

/**
 * 示例：ReactionBar 作为一条 AI 回答底部的轻量反馈条。
 * 点击点赞：心形填充红色并 pop 弹跳，计数逐位滚动进位；再次点击滚回原值。
 */
import { ReactionBar } from "@matt-ui/ui";
import { ANSWER_REACTIONS } from "./data";

export default function ReactionBarBasicDemo() {
  return (
    <div className="flex w-full max-w-lg flex-col gap-3 rounded-2xl border border-solid border-border/70 bg-card p-4">
      <p className="m-0 text-sm leading-relaxed text-foreground">
        已将 14 份会议记录压缩为 6 条决策摘要，并标注了 3 处待确认的负责人。
      </p>
      <ReactionBar reactions={ANSWER_REACTIONS} />
    </div>
  );
}
