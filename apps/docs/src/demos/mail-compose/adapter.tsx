"use client";

import { MailCompose, type MailComposeData } from "@matt-ui/motion";
import { useState } from "react";
import { MAIL_CONTACTS, MAIL_MODELS } from "./data";

interface ExternalOutreachPayload {
  ownerName: string;
  ownerMail: string;
  targets: readonly { fullName: string; address: string }[];
  headline: string;
  leadVar: string;
  orgVar: string;
  bookingTitle: string;
  bookingUrl: string;
}

const EXTERNAL_OUTREACH: ExternalOutreachPayload = {
  ownerName: "林悦",
  ownerMail: "lin.yue@studio.example",
  targets: [
    { fullName: "宋知微", address: "song.zhiwei@xinghe.example" },
    { fullName: "顾明川", address: "gu.mingchuan@xinghe.example" },
  ],
  headline: "关于企业级智能体落地的 15 分钟交流",
  leadVar: "联系人名字",
  orgVar: "客户企业名称",
  bookingTitle: "林悦 · 预约沟通",
  bookingUrl: "https://calendar.studio.example/lin-yue",
};

const adaptOutreach = (raw: ExternalOutreachPayload): MailComposeData => ({
  from: { name: raw.ownerName, email: raw.ownerMail },
  to: raw.targets.map((t) => ({ name: t.fullName, email: t.address })),
  contacts: MAIL_CONTACTS,
  models: MAIL_MODELS,
  subject: raw.headline,
  body: [
    ["您好，", { variable: raw.leadVar, tone: "purple" }, "："],
    [],
    ["很高兴看到 ", { variable: raw.orgVar, tone: "pink" }, " 正在推进多智能体协同落地。"],
    ["方便安排一次 15 分钟线上交流吗？ ", { chip: raw.bookingTitle, href: raw.bookingUrl }],
    [],
    ["此致，"],
    [raw.ownerName],
  ],
});

export default function MailComposeAdapterDemo() {
  const [lastSent, setLastSent] = useState<string>("");

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col items-center gap-3 p-2">
      <MailCompose
        data={EXTERNAL_OUTREACH}
        adapter={adaptOutreach}
        onSend={(draft) =>
          setLastSent(`已提交至发件队列：${draft.subject}（${draft.recipients.length} 位收件人）`)
        }
      />
      {lastSent ? (
        <output aria-live="polite" className="text-xs text-muted-foreground">
          {lastSent}
        </output>
      ) : null}
    </div>
  );
}
