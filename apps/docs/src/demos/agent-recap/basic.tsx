/// <reference lib="es2024.promise" />
"use client";

import { AgentRecap, Dialog, type AgentRecapItem } from "@matt-ui/ui";
import { useId, useState } from "react";
import { RECAP_EVENTS, RECAP_SINCE, RECAP_UNTIL } from "./data";

/** 模拟业务接口：约 650ms 后完成 */
const settle = () => {
  const { promise, resolve } = Promise.withResolvers<void>();
  window.setTimeout(resolve, 650);
  return promise;
};

export default function AgentRecapBasic() {
  const instanceId = useId();
  const [review, setReview] = useState<AgentRecapItem | null>(null);
  return (
    <div className="mx-auto w-full max-w-[804px]">
      <AgentRecap
        aria-label={`夜间任务回顾 ${instanceId}`}
        data={RECAP_EVENTS}
        since={RECAP_SINCE}
        until={RECAP_UNTIL}
        onAction={(event, action) => (action === "review" ? setReview(event) : settle())}
        onUndo={settle}
        onRedo={settle}
      />
      <Dialog
        open={!!review}
        onOpenChange={(open) => {
          if (!open) setReview(null);
        }}
        size="sm"
        icon={review?.logo}
        title={review?.title ?? "任务详情"}
        description={review?.detail}
      >
        {review &&
          (review.id === "refund"
            ? "订单 #4821 重复扣款。批准后，款项将退回原支付账户。"
            : "合并请求 #317 修复了返回结账页后优惠码失效的问题，目标分支为 main。")}
      </Dialog>
    </div>
  );
}
