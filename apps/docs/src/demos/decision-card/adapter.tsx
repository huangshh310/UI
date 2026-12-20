"use client";

/**
 * 示例：DecisionCard 的 adapter。data 直接传入后端审批工单，adapter 转换为 DecisionCardItem[]；
 * 作答、稍后处理与当前问题均由使用者接管，labels 改为中文文案。
 */
import { DecisionCard } from "@matt-ui/ui";
import { useState } from "react";
import { APPROVAL_TICKETS, toDecisionItems } from "./data";

export default function DecisionCardAdapterDemo() {
  const [tickets, setTickets] = useState(APPROVAL_TICKETS);
  const [log, setLog] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[560px] gap-2">
      <DecisionCard
        data={tickets}
        adapter={toDecisionItems}
        onDecide={(id, answer) => {
          setTickets((rows) => rows.filter((row) => row.ticketId !== id));
          setLog(`${id} · ${answer === "approve" ? "已批准" : "已拒绝"}`);
        }}
        onLater={(id) => setLog(`${id} · 稍后处理`)}
        labels={{
          needsYou: "待你审批",
          later: "稍后",
          show: "展开",
          approve: "批准",
          decline: "拒绝",
          own: "其他意见",
          send: "发送",
          previous: "上一条",
          next: "下一条",
          waiting: (n) => `${n} 条待审批`,
          of: (i, n) => `${i} / ${n}`,
          empty: "审批队列已清空",
        }}
      />
      <output className="min-h-4 text-xs text-muted-foreground">{log}</output>
    </div>
  );
}
