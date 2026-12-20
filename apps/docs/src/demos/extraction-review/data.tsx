import { BookOpen, FileText, Receipt } from "lucide-react";
import { GmailLogo, HubSpotLogo, IntercomLogo } from "@/demos/agent-mailroom/logos";
import type { ExtractionReviewData, FailureCase, ReviewDoc, ReviewModel } from "@matt-ui/motion";

export const REVIEW_MODEL: ReviewModel = {
  id: "field-extractor",
  name: "Field extractor",
  subtitle: "结构化输出",
};

export const REVIEW_DOCS: ReviewDoc[] = [
  {
    id: "order",
    short: "Broken lamp",
    title: "My order arrived broken",
    meta: "Sam Ortega · Order help · 2 min ago",
    source: { name: "Intercom", logo: <IntercomLogo /> },
    text: "Hey, my order #48213 arrived today and the glass lamp is cracked right down the middle. I'd like my money back please – I don't need a replacement.\n\nYou can reach me at sam.ortega@example.com.",
    fields: [
      { id: "order_id", label: "order_id", type: "string", value: "48213", quote: "#48213" },
      { id: "product", label: "product", type: "string", value: "Glass lamp", quote: "glass lamp" },
      { id: "issue", label: "issue", type: "enum", value: "damaged", quote: "cracked" },
      {
        id: "wants_refund",
        label: "wants_refund",
        type: "boolean",
        value: "true",
        quote: "I'd like my money back",
      },
      {
        id: "email",
        label: "email",
        type: "string",
        value: "sam.ortega@example.com",
        quote: "sam.ortega@example.com",
      },
      {
        id: "order_total",
        label: "order_total",
        type: "number",
        value: "189.00",
        from: {
          source: "Orders",
          logo: <Receipt className="text-success" />,
          call: 'orders.get("48213")',
          record: "Order #48213 · $189.00",
        },
      },
      {
        id: "customer_tier",
        label: "customer_tier",
        type: "enum",
        value: "gold",
        from: {
          source: "CRM",
          logo: <HubSpotLogo />,
          call: 'contacts.find("sam.ortega@example.com")',
          record: "Sam Ortega · Gold since 2023",
        },
      },
    ],
  },
  {
    id: "invoice",
    short: "Invoice INV-20418",
    title: "Invoice INV-20418 – November retainer",
    meta: "billing@northwind.example · Nov 30",
    source: { name: "Gmail", logo: <GmailLogo /> },
    text: "Hi team,\n\nplease find attached invoice INV-20418 for the November retainer. The total due is $4,280.00, payable by December 15, 2026 by bank transfer to the account ending in 7731.\n\nThanks,\nMara Lindqvist – Northwind Studio",
    fields: [
      {
        id: "vendor",
        label: "vendor",
        type: "string",
        value: "Northwind Studio",
        quote: "Northwind Studio",
      },
      {
        id: "invoice_no",
        label: "invoice_no",
        type: "string",
        value: "INV-20418",
        quote: "INV-20418",
      },
      { id: "amount", label: "amount", type: "number", value: "4280.00", quote: "$4,280.00" },
      {
        id: "due_date",
        label: "due_date",
        type: "date",
        value: "2026-12-15",
        quote: "December 15, 2026",
      },
      {
        id: "vendor_id",
        label: "vendor_id",
        type: "string",
        value: "V-1182",
        from: {
          source: "Books",
          logo: <BookOpen className="text-success" />,
          call: 'vendors.find("Northwind Studio")',
          record: "Northwind Studio · V-1182",
        },
      },
      { id: "po_number", label: "po_number", type: "string", value: "Not in input" },
    ],
  },
  {
    id: "msa",
    short: "Acme MSA v3",
    title: "Master services agreement – §4 Term and fees",
    meta: "Page 2 of 14",
    source: { name: "Acme_MSA_v3.pdf", logo: <FileText className="text-destructive" /> },
    text: "4.1 This Agreement starts on January 1, 2027 and runs for an initial term of 24 months.\n4.2 Either party may end it with 60 days' written notice.\n4.3 Fees rise by no more than 5% per year, on each anniversary of the start date.",
    fields: [
      {
        id: "start_date",
        label: "start_date",
        type: "date",
        value: "2027-01-01",
        quote: "January 1, 2027",
      },
      { id: "term_months", label: "term_months", type: "number", value: "24", quote: "24 months" },
      { id: "notice_days", label: "notice_days", type: "number", value: "60", quote: "60 days'" },
      {
        id: "account_id",
        label: "account_id",
        type: "string",
        value: "ACME-0042",
        from: {
          source: "CRM",
          logo: <HubSpotLogo />,
          call: 'accounts.get("Acme MSA v3")',
          record: "Acme Inc. · ACME-0042",
        },
      },
      {
        id: "account_owner",
        label: "account_owner",
        type: "string",
        value: "Lena Park",
        from: {
          source: "CRM",
          logo: <HubSpotLogo />,
          call: 'accounts.owner("ACME-0042")',
          record: "Lena Park · Account owner",
        },
      },
      { id: "auto_renews", label: "auto_renews", type: "boolean", value: "Not in input" },
    ],
  },
];

export const INITIAL_FAILURE_CASES: FailureCase[] = [
  {
    id: "vendor-id-record",
    field: "vendor_id",
    source: "Books",
    wrong: "V-1128",
    right: "V-1182",
    reason: "记录匹配错误",
    lesson: "提取 vendor_id 前需先将 Books 记录与输入原文核对一致",
    logo: <BookOpen className="text-success" />,
    avoided: 6,
  },
  {
    id: "plan-stale",
    field: "plan",
    source: "CRM",
    wrong: "Starter",
    right: "Growth",
    reason: "数据已过期",
    lesson: "从 CRM 实时读取 plan，避免复用历史缓存结果",
    logo: <HubSpotLogo />,
    avoided: 3,
  },
];

export interface ExtractionAuditApiResponse {
  agent: { code: string; displayName: string; role: string };
  batches: {
    batchId: string;
    tabLabel: string;
    subject: string;
    rawContent: string;
    channelName: string;
    extractions: {
      key: string;
      fieldName: string;
      valueType: string;
      extractedValue: string;
      matchedText?: string;
    }[];
  }[];
  lessons: {
    lessonId: string;
    fieldName: string;
    channelName: string;
    before: string;
    after: string;
    category: string;
    note: string;
    preventedCount: number;
  }[];
}

export const AUDIT_API_RESPONSE: ExtractionAuditApiResponse = {
  agent: { code: "audit-bot-v2", displayName: "Contract Auditor", role: "JSON schema v2" },
  batches: [
    {
      batchId: "sla-2026",
      tabLabel: "SLA Addendum",
      subject: "Enterprise SLA Addendum – Section 3",
      rawContent:
        "Provider guarantees 99.95% monthly uptime. Service credits apply when downtime exceeds 22 minutes in a calendar month.",
      channelName: "Contract PDF",
      extractions: [
        {
          key: "uptime_sla",
          fieldName: "uptime_sla",
          valueType: "string",
          extractedValue: "99.95%",
          matchedText: "99.95%",
        },
        {
          key: "downtime_threshold",
          fieldName: "downtime_threshold_min",
          valueType: "number",
          extractedValue: "22",
          matchedText: "22 minutes",
        },
      ],
    },
  ],
  lessons: [
    {
      lessonId: "l-uptime",
      fieldName: "uptime_sla",
      channelName: "Contract PDF",
      before: "99.9%",
      after: "99.95%",
      category: "Misread",
      note: "Keep exact decimal precision for SLA percentages",
      preventedCount: 14,
    },
  ],
};

export const toExtractionReviewData = (res: ExtractionAuditApiResponse): ExtractionReviewData => ({
  model: { id: res.agent.code, name: res.agent.displayName, subtitle: res.agent.role },
  docs: res.batches.map((b) => ({
    id: b.batchId,
    short: b.tabLabel,
    title: b.subject,
    text: b.rawContent,
    source: { name: b.channelName, logo: <FileText className="text-destructive" /> },
    fields: b.extractions.map((item) => ({
      id: item.key,
      label: item.fieldName,
      type: item.valueType,
      value: item.extractedValue,
      quote: item.matchedText,
    })),
  })),
  cases: res.lessons.map((l) => ({
    id: l.lessonId,
    field: l.fieldName,
    source: l.channelName,
    wrong: l.before,
    right: l.after,
    reason: l.category,
    lesson: l.note,
    avoided: l.preventedCount,
  })),
});
