/// <reference lib="es2024.promise" />
"use client";

import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import { AgentRecap, Dialog, type RecapEvent } from "@matt-ui/ui";
import { useId, useState } from "react";

const events: RecapEvent[] = [
  {
    id: "refund",
    kind: "needs",
    at: "2026-12-13T02:14",
    logo: <Gemini.Color size={13} />,
    title: "向远山科技退款 ¥240",
    detail: "超出 ¥200 自动审批上限",
    action: "批准",
    doneLabel: "已批准",
  },
  {
    id: "checkout",
    kind: "needs",
    at: "2026-12-13T04:37",
    logo: <OpenAI size={13} />,
    title: "合并结账页修复",
    detail: "212 项测试通过 · 待确认",
    action: "合并",
    doneLabel: "已合并",
  },
  {
    id: "sync",
    kind: "failed",
    at: "2026-12-13T03:02",
    logo: <Claude.Color size={13} />,
    title: "同步联系人到 CRM",
    detail: "令牌过期 · 1,284 / 3,900",
  },
  {
    id: "tickets",
    kind: "done",
    at: "2026-12-12T19:05",
    logo: <Gemini.Color size={13} />,
    title: "回复客户工单",
    detail: "首次响应用时 2 分钟",
    count: 38,
  },
  {
    id: "requests",
    kind: "done",
    at: "2026-12-12T20:10",
    logo: <OpenAI size={13} />,
    title: "关闭过期的合并请求",
    count: 6,
  },
  {
    id: "triage",
    kind: "done",
    at: "2026-12-12T22:30",
    logo: <Claude.Color size={13} />,
    title: "分类新问题",
    detail: "4 项标记为紧急",
    count: 17,
  },
];

export function AgentRecapBasic() {
  const instanceId = useId();
  const [review, setReview] = useState<RecapEvent | null>(null);
  return (
    <div className="mx-auto w-full max-w-[804px]">
      <AgentRecap
        aria-label={`夜间任务回顾 ${instanceId}`}
        events={events}
        since="2026-12-12T18:40"
        until="2026-12-13T08:10"
        onAction={(event, action) => {
          if (action === "review") return setReview(event);
          const { promise, resolve } = Promise.withResolvers<void>();
          window.setTimeout(resolve, 650);
          return promise;
        }}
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
