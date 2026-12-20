/**
 * EmailDraft 示例数据：续费助手起草的订阅续费邮件、三档语气，以及一份后端原始草稿结构。
 */
import type { EmailDraftData, EmailDraftTone } from "@matt-ui/ui";

export const RENEWAL_TONES: EmailDraftTone[] = [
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

export const RENEWAL_DRAFT: EmailDraftData = {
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
  body: RENEWAL_TONES[0]?.body ?? "",
  tone: "friendly",
  attachments: [{ id: "quote", name: "续费报价.pdf", size: "248 KB" }],
};

/** 后端返回的原始草稿结构，字段命名由业务接口决定 */
export interface DraftApiResponse {
  draft_id: string;
  author: string;
  mail: {
    subject: string;
    text: string;
    recipients: { display_name: string; address: string }[];
    files: { file_id: string; filename: string; bytes: number }[];
  };
}

export const DRAFT_API_RESPONSE: DraftApiResponse = {
  draft_id: "DRF-2207",
  author: "Billing assistant",
  mail: {
    subject: "Invoice #4471 is overdue",
    text: "Hi Mara, invoice #4471 ($1,240) was due on March 3. You can settle it here: [Pay invoice]",
    recipients: [
      { display_name: "Mara Lindqvist", address: "mara@fjord.studio" },
      { display_name: "Accounts", address: "accounts@fjord.studio" },
    ],
    files: [{ file_id: "inv-4471", filename: "invoice-4471.pdf", bytes: 182_400 }],
  },
};

/** 把后端草稿转换为 EmailDraftData */
export const toEmailDraft = (response: DraftApiResponse): EmailDraftData => ({
  ref: response.draft_id,
  agent: response.author,
  subject: response.mail.subject,
  body: response.mail.text,
  to: response.mail.recipients.map((item) => ({ name: item.display_name, email: item.address })),
  attachments: response.mail.files.map((file) => ({
    id: file.file_id,
    name: file.filename,
    size: `${Math.round(file.bytes / 1024)} KB`,
  })),
});
