"use client";

import { ApprovalGates, type ApprovalGate, type GateDecision } from "@matt-ui/ui";
import { useState } from "react";

const initial: ApprovalGate[] = [
  {
    id: "mail",
    agent: "增长智能体",
    kind: "message",
    action: "给 1,284 位试用用户发邮件",
    reason: "面向团队之外的客户发送",
    status: "open",
    at: "刚刚",
    input:
      "Subject: 新套餐，价格不变\n你好，周一我们会调整套餐。作为试用用户，你仍可按今天的价格使用一年。",
    context: ["读取试用用户名单", "生成邮件草稿", "核对退订链接"],
    holds: ["安排发送"],
  },
  {
    id: "price",
    agent: "Coder",
    kind: "file",
    action: "修改 pricing.ts 中的价格",
    reason: "周一起改变客户实际支付金额",
    status: "open",
    at: "1 分钟前",
    diff: [
      {
        file: "src/billing/pricing.ts",
        lines: [
          { type: "ctx", text: "export const plans = {" },
          { type: "del", text: '  pro: { seat: 8, currency: "usd" },' },
          { type: "add", text: '  pro: { seat: 10, currency: "usd" },' },
          { type: "del", text: '  team: { seat: 12, currency: "usd" },' },
          { type: "add", text: '  team: { seat: 15, currency: "usd", minSeats: 3 },' },
          { type: "ctx", text: "};" },
        ],
      },
    ],
    holds: ["部署到生产", "发布到 #launch"],
  },
  {
    id: "agent",
    agent: "研究员",
    kind: "agent",
    action: "启动浏览器智能体",
    reason: "它会自行注册竞品试用",
    status: "open",
    at: "30 秒前",
    input: "用新邮箱注册 Linear、Notion 与 Figma 的免费试用，并记录每个结账页要求的信息。",
    holds: ["比较结账流程"],
  },
  {
    id: "migrate",
    agent: "Coder",
    kind: "tool",
    action: "运行数据库迁移",
    reason: "会修改生产库结构",
    status: "approved",
    at: "6 分钟前",
  },
];
export function ApprovalGatesBasic() {
  const [log, setLog] = useState("");
  function decide(id: string, decision: GateDecision, value?: string) {
    const names = { approved: "批准", edited: "修改后批准", rejected: "拒绝" } as const;
    setLog(`${names[decision]} ${id}${value ? `：${value.slice(0, 24)}` : ""}`);
  }
  return (
    <div className="mx-auto flex w-full max-w-[560px] flex-col gap-2">
      <ApprovalGates gates={initial} task="上线新价格页" live onDecide={decide} />
      <output className="px-1 text-[12px] text-muted-foreground">{log}</output>
    </div>
  );
}
