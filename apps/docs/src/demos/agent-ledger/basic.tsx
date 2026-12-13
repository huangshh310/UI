"use client";
import { useEffect, useState } from "react";
import { AgentLedger, type LedgerEntry } from "@matt-ui/motion";
import { GithubMark, HubSpotMark, SlackMark, StripeMark, VercelMark } from "./brand-marks";

const minute = 60_000;
const base = 1_800_000_000_000;

const entries: LedgerEntry[] = [
  {
    id: "email",
    action: "发送通知邮件",
    target: "3,812 位客户",
    system: "HubSpot",
    icon: <HubSpotMark />,
    at: base - 22 * 1000,
    detail: "新价格与优惠码 LAUNCH20",
    dependsOn: ["price"],
    reversible: false,
  },
  {
    id: "post",
    action: "发布到 #launch",
    target: "新价格已上线",
    system: "Slack",
    icon: <SlackMark />,
    at: base - 35 * 1000,
    detail: "附定价页链接",
    dependsOn: ["price"],
    reversible: false,
  },
  {
    id: "deals",
    action: "更新 212 笔交易",
    target: "第四季度续约",
    system: "HubSpot",
    icon: <HubSpotMark />,
    at: base - minute,
    change: ["每个席位 $29", "每个席位 $34"],
    dependsOn: ["price"],
  },
  {
    id: "coupon",
    action: "创建优惠码",
    target: "LAUNCH20",
    system: "Stripe",
    icon: <StripeMark />,
    at: base - minute,
    detail: "首年 8 折 · 7 天后截止",
    dependsOn: ["price"],
  },
  {
    id: "price",
    action: "修改价格",
    target: "专业版",
    system: "Stripe",
    icon: <StripeMark />,
    at: base - 2 * minute,
    change: ["$29 / 月", "$34 / 月"],
    dependsOn: ["deploy"],
  },
  {
    id: "deploy",
    action: "部署上线",
    target: "matt-ui.com",
    system: "Vercel",
    icon: <VercelMark />,
    at: base - 2 * minute,
    change: ["#481", "#483 已在生产环境"],
    dependsOn: ["merge"],
  },
  {
    id: "merge",
    action: "合并 PR #482",
    target: "定价页 v2",
    system: "GitHub",
    icon: <GithubMark />,
    at: base - 2 * minute - 20 * 1000,
    change: ["pricing-v2", "main"],
  },
];

/**
 * 定价发布协作：发布后助手在各系统留下的变更。
 * 悬停或聚焦「撤销」可预览级联范围;点击撤销后级联条目划线置灰，
 * 依赖已撤销变更的不可逆条目显示「不可撤销」。
 */
export function AgentLedgerBasic() {
  const [elapsed, setElapsed] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setElapsed((time) => time + 4000), 1000);
    return () => window.clearInterval(timer);
  }, []);
  const [log, setLog] = useState<string[]>([]);
  return (
    <div className="flex w-full max-w-[760px] flex-col gap-3">
      <div className="rounded-3xl bg-muted/40 p-4 sm:p-6">
        <AgentLedger
          entries={entries}
          agent="发布助手"
          now={base - 20 * 1000 + elapsed}
          onUndo={(ids) => setLog((prev) => ["撤销 " + ids.join("、"), ...prev].slice(0, 4))}
          onRedo={(ids) => setLog((prev) => ["重做 " + ids.join("、"), ...prev].slice(0, 4))}
        />
      </div>
      <div aria-live="polite" className="min-h-5 text-xs text-muted-foreground" data-ledger-log="">
        {log.length > 0 ? log.join("；") : "悬停撤销可预览受影响的变更"}
      </div>
    </div>
  );
}
