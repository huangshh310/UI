"use client";

import {
  RevenueChat,
  type RevenueAssistantTurn,
  type RevenueChatData,
  type RevenueChatFocus,
} from "@matt-ui/motion";
import { useState } from "react";
import { REVENUE_CHAT_SAMPLE_DATA } from "./data";

interface AnalyticsThreadEnvelope {
  workspaceId: string;
  thread: RevenueChatData;
}

const RAW_ENVELOPE: AnalyticsThreadEnvelope = {
  workspaceId: "ws-rev-2026q3",
  thread: REVENUE_CHAT_SAMPLE_DATA,
};

export default function RevenueChatAdapterDemo() {
  const [lastQuery, setLastQuery] = useState("尚未发起自定义追问");

  const handleAsk = (question: string, focus?: RevenueChatFocus): RevenueAssistantTurn => {
    setLastQuery(focus ? `[${focus.label}] ${question}` : question);
    return {
      role: "assistant",
      text: focus
        ? `已针对选区「${focus.label}」（${focus.detail}）执行自定义数据仓库查询：企业版续约净留存达 118%，核心拉动来自年度合同升级。`
        : `已收到分析问题「${question}」：当前 Q3 净收入留存（NRR）为 114%，预计 Q4 继续维持双位数扩张。`,
      kpis: [
        { label: "净收入留存", value: "114%", change: "+3.2%", positive: true },
        { label: "合同增购率", value: "24.8%", change: "+4.1%", positive: true },
      ],
      sources: ["账单系统", "企业数仓"],
      next: ["预测 Q4 走势", "按大区拆分营收"],
    };
  };

  return (
    <div className="mx-auto flex w-full max-w-[820px] flex-col gap-3">
      <div className="flex items-center justify-between rounded-xl border border-border bg-card px-3.5 py-2 text-xs text-muted-foreground">
        <span>最近一次自定义 onAsk 触发</span>
        <span className="font-medium text-foreground">{lastQuery}</span>
      </div>
      <RevenueChat
        data={RAW_ENVELOPE}
        adapter={(raw) => raw.thread}
        onAsk={handleAsk}
        className="h-[680px]"
      />
    </div>
  );
}
