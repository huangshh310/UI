"use client";

/**
 * 示例：EmailDraft 展示续费助手起草的订阅续费邮件。
 * 收件人点击循环切换，附件可移除撤回，正文行内编辑，三档语气切换换文案。
 */
import { EmailDraft } from "@matt-ui/ui";
import type { EmailDraftData, EmailDraftTone } from "@matt-ui/ui";

const TONES: EmailDraftTone[] = [
  {
    id: "friendly",
    label: "亲切",
    body: "你好 Jonas，提醒一下：你的 Growth 版订阅将于 10 月 9 日续费，费用为每年 $8,900。如果想增加席位或改为按月付款，可以先看看这里的报价：[查看报价]",
  },
  {
    id: "short",
    label: "简洁",
    body: "Growth 版订阅将于 10 月 9 日续费（$8,900 / 年）。如需调整席位或付款方式，请查收附件报价：[查看报价]",
  },
  {
    id: "formal",
    label: "正式",
    body: "尊敬的 Jonas：\n贵团队的 Growth 版订阅即将于 10 月 9 日续费，年度费用为 $8,900。如需调整席位数量或变更付款方式，敬请查阅随附报价：[查看报价]\n顺祝商祺",
  },
];

const DRAFT: EmailDraftData = {
  ref: "SUB-1182",
  company: "北风物流",
  amount: "$8,900",
  renewsIn: "5 天后续费",
  agent: "续费助手",
  to: [
    { name: "Jonas Weber", email: "jonas@northwind.io" },
    { name: "陈晓", email: "chenxiao@northwind.io" },
    { name: "Priya Nair", email: "priya@northwind.io" },
  ],
  subject: "Growth 版订阅续费报价",
  body: TONES[0]?.body ?? "",
  tone: "亲切",
  attachments: [{ id: "quote", name: "续费报价.pdf", size: "248 KB" }],
};

export default function EmailDraftBasicDemo() {
  return <EmailDraft className="max-w-xl" draft={DRAFT} tones={TONES} />;
}
