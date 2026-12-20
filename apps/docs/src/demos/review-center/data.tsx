/**
 * ReviewCenter 示例数据。正式组件不内置任何审批样例，这里的数据只服务于展示站示例。
 */
import type { ReviewItem } from "@matt-ui/motion";
import {
  Code2,
  Database,
  FileText,
  GitPullRequest,
  KeyRound,
  MessageSquare,
  Receipt,
  Terminal,
} from "lucide-react";

export const REVIEW_DEMO_NOW = Date.parse("2026-12-19T15:30:00Z");
const baseNow = REVIEW_DEMO_NOW;

export const REVIEW_DEMO_ITEMS: ReviewItem[] = [
  {
    id: "pr-511",
    title: "合并 #511 · Webhook 投递重试",
    agent: "研发助手",
    model: "Claude 4.5",
    icon: <Code2 />,
    type: "代码变更",
    risk: "high",
    confidence: 0.58,
    createdAt: baseNow - 28 * 60_000,
    reasoning: "高峰期偶发超时，已补充指数退避重试并通过全部单测。",
    files: [
      {
        path: "src/webhooks/deliver.ts",
        added: 3,
        removed: 2,
        start: 38,
        diff: [
          " const endpoint = await getEndpoint(event.accountId);",
          "-if (!endpoint) return;",
          "+// 活跃账号默认存在回调地址",
          " const body = JSON.stringify(event.payload);",
          "-for (let i = 0; i < 3; i++) {",
          "+for (let i = 0; i < 10; i++) {",
          "   await post(endpoint.url, body);",
          "+  await sleep(250 * 2 ** i);",
        ].join("\n"),
        notes: [
          {
            text: "if (!endpoint) return;",
            note: "移除了空值保护：已暂停的账号没有回调地址，会导致抛出未捕获异常。",
            source: "accounts.paused · 214 条记录",
          },
          {
            text: "i < 10",
            note: "10 次指数退避最长会阻塞工作线程超过 4 分钟。",
          },
        ],
      },
      {
        path: "src/webhooks/deliver.test.ts",
        added: 14,
        removed: 0,
        start: 1,
        diff: "+it('retries transient errors', async () => {\n+  expect(attempts).toBe(3);\n+});",
      },
      {
        path: "src/queue/config.ts",
        added: 1,
        removed: 1,
        start: 12,
        diff: "-export const MAX_CONCURRENCY = 8;\n+export const MAX_CONCURRENCY = 12;",
      },
    ],
    sources: [
      { label: "PR #511", icon: <GitPullRequest size={11} /> },
      { label: "CI #1204", icon: <Terminal size={11} /> },
    ],
  },
  {
    id: "migration-042",
    title: "拆分用户姓名字段",
    agent: "数据助手",
    model: "Gemini 2.5 Pro",
    icon: <Database />,
    type: "数据库迁移",
    risk: "high",
    confidence: 0.62,
    createdAt: baseNow - 14 * 60_000,
    reasoning: "开票系统需要独立的姓和名字段，全表共 48,210 行，预计耗时 40 秒。",
    format: "code",
    bodyLabel: "migrations/0042_split_name.sql",
    body: [
      "@@ -0,0 +1,4 @@",
      "+ALTER TABLE customers ADD COLUMN first_name text;",
      "+ALTER TABLE customers ADD COLUMN last_name text;",
      "+UPDATE customers SET first_name = split_part(name, ' ', 1);",
      "+ALTER TABLE customers DROP COLUMN name;",
    ].join("\n"),
    sources: [{ label: "工单 BILL-88", icon: <FileText size={11} /> }],
  },
  {
    id: "plan-keys",
    title: "轮换生产环境 API 密钥",
    agent: "运维助手",
    model: "Claude 4.5",
    icon: <KeyRound />,
    type: "执行计划",
    risk: "medium",
    confidence: 0.69,
    createdAt: baseNow - 11 * 60_000,
    reasoning: "当前密钥已使用 13 个月，超出安全规范要求的 12 个月轮换周期。",
    steps: [
      { title: "生成新的受限权限密钥", tool: "密钥服务" },
      { title: "写入密钥仓库 API_KEY_NEXT", tool: "配置中心" },
      { title: "滚动发布网关与后台任务", tool: "CI/CD" },
      {
        title: "立即吊销旧密钥",
        tool: "密钥服务",
        flagged: true,
        note: "未等待旧密钥调用量归零即吊销，可能导致长连接实例出现 401。",
      },
      { title: "在运维群发布轮换汇总", tool: "协作消息" },
    ],
    sources: [{ label: "安全基线规范", icon: <FileText size={11} /> }],
  },
  {
    id: "refund-4821",
    title: "订单 #4821 全额退款",
    agent: "客服助手",
    model: "Claude 4.5",
    icon: <Receipt />,
    type: "退款审批",
    risk: "medium",
    confidence: 0.66,
    createdAt: baseNow - 9 * 60_000,
    reasoning: "用户上传了两张破损照片，属于 30 天内破损包赔范围。",
    fields: [
      {
        key: "amount",
        label: "退款金额",
        value: [{ text: "¥184.00", note: "超出 ¥150 的自动审批上限，需人工复核。" }],
      },
      { key: "order", label: "订单编号", value: "#4821" },
      { key: "method", label: "原路退回", value: "尾号 4242 银行卡" },
    ],
    bodyLabel: "拟发送回复",
    body: "您好，非常抱歉收到的商品存在破损。已为您办理 ¥184.00 全额原路退款，无需寄回原件。",
    sources: [
      { label: "工单 #10293", icon: <MessageSquare size={11} /> },
      { label: "支付流水 ch_3P8x", icon: <Receipt size={11} /> },
    ],
  },
  {
    id: "clause-72",
    title: "修订主服务协议第 7.2 条赔偿上限",
    agent: "法务助手",
    model: "Gemini 2.5 Pro",
    icon: <FileText />,
    type: "合同条款",
    risk: "medium",
    confidence: 0.84,
    createdAt: baseNow - 18 * 60_000,
    reasoning: "客户法务要求将间接损失排除条款改为按年度合同额封顶。",
    bodyLabel: "修订后条款",
    body: [
      "在任何情况下，双方就本协议承担的累计赔偿责任均不超过 ",
      {
        text: "最近 24 个月已支付服务费总额",
        note: "标准模板为 12 个月，扩大至 24 个月需财务总监会签。",
        source: "法务手册 §4.1",
      },
      "。",
    ],
    sources: [{ label: "协议草案 v3", icon: <FileText size={11} /> }],
  },
  {
    id: "release-note",
    title: "向 #产品动态 发布更新公告",
    agent: "发布助手",
    icon: <MessageSquare />,
    type: "外部消息",
    risk: "low",
    confidence: 0.94,
    createdAt: baseNow - 2 * 60_000,
    reasoning: "本周版本已完成全量发布，相关文档已上线。",
    bodyLabel: "消息正文",
    body: "本周更新：Webhook 支持自动退避重试，账单详情新增退款进度查询。",
  },
];

export interface ApprovalTicketPayload {
  ticket_id: string;
  headline: string;
  bot_name: string;
  kind: string;
  severity: "high" | "medium" | "low";
  confidence_score: number;
  queued_at: number;
  rationale: string;
  draft_reply: string;
}

export const APPROVAL_TICKET_PAYLOADS: ApprovalTicketPayload[] = [
  {
    ticket_id: "ap-901",
    headline: "Approve enterprise refund #901",
    bot_name: "Support Agent",
    kind: "Refund",
    severity: "high",
    confidence_score: 0.61,
    queued_at: baseNow - 22 * 60_000,
    rationale: "Exceeds automated refund threshold by $40.",
    draft_reply: "We have issued a full refund to the original payment method.",
  },
  {
    ticket_id: "ap-902",
    headline: "Publish changelog v2.9",
    bot_name: "Release Agent",
    kind: "Announcement",
    severity: "low",
    confidence_score: 0.93,
    queued_at: baseNow - 5 * 60_000,
    rationale: "All release verification suites passed.",
    draft_reply: "Version 2.9 is now live with webhook retries and improved audit logs.",
  },
];

export const toReviewItems = (tickets: ApprovalTicketPayload[]): ReviewItem[] =>
  tickets.map((t) => ({
    id: t.ticket_id,
    title: t.headline,
    agent: t.bot_name,
    type: t.kind,
    risk: t.severity,
    confidence: t.confidence_score,
    createdAt: t.queued_at,
    reasoning: t.rationale,
    body: t.draft_reply,
  }));
