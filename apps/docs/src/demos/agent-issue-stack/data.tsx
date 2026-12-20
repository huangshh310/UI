import type { AgentIssue, AgentIssueStackData } from "@matt-ui/motion";
import {
  ArrowUpFromLine,
  CreditCard,
  FileText,
  KeyRound,
  ReceiptText,
  RotateCw,
} from "lucide-react";

export const DEMO_ISSUES: AgentIssue[] = [
  {
    id: "session",
    ref: { kind: "pr", label: "#412" },
    icon: <KeyRound />,
    color: "#e23796",
    time: "4 分钟前",
    title: "修复密钥轮换后新用户无法登录的问题",
    text: "签名密钥更新后，新注册的账号无法创建会话。排查助手已定位旧密钥缓存，正在验证修复。",
    priority: "high",
    users: 78,
    owner: { id: "triage", name: "排查助手", color: "#4388ef", working: true },
  },
  {
    id: "export",
    ref: { kind: "branch", label: "feat/csv-export" },
    icon: <CreditCard />,
    color: "#dc802a",
    time: "18 分钟前",
    title: "账单页面支持导出 CSV 文件",
    text: "财务团队需要批量下载发票明细。新增日期范围筛选，并把退款记录列入导出结果。",
    diff: { add: 214, del: 12 },
    owner: { id: "coder", name: "开发助手", color: "#9951dc", working: true },
  },
  {
    id: "upgrade",
    ref: { kind: "pr", label: "#415" },
    icon: <ArrowUpFromLine />,
    color: "#2d95df",
    time: "32 分钟前",
    title: "升级表单依赖，移除兼容代码",
    text: "账户页和设置页已迁移到新的表单提交接口。预发布环境的回归测试通过，等待代码审核。",
    diff: { add: 96, del: 131 },
    owner: { id: "maintenance", name: "维护助手", color: "#e6832f" },
  },
  {
    id: "docs",
    ref: { kind: "merged", label: "#405" },
    icon: <FileText />,
    color: "#1a9c60",
    time: "1 小时前",
    title: "更新 2.4 版本的接口文档",
    text: "补充分页参数、请求示例和错误响应说明。示例代码已通过校验，文档随本次版本发布。",
    priority: "low",
    diff: { add: 138, del: 28 },
    owner: { id: "docs", name: "文档助手", color: "#179967" },
  },
  {
    id: "retry",
    ref: { kind: "branch", label: "fix/tool-backoff" },
    icon: <RotateCw />,
    color: "#9c55df",
    time: "刚刚",
    title: "限制工具请求失败后的重复调用次数",
    text: "检索服务返回 429 后，调研助手仍在重复请求。加入指数退避，并在三次重试后暂停任务。",
    priority: "urgent",
    owner: { id: "watch", name: "监控助手", color: "#d44361", working: true },
  },
  {
    id: "rounding",
    ref: { kind: "pr", label: "#409" },
    icon: <ReceiptText />,
    color: "#14a698",
    time: "2 小时前",
    title: "调整发票金额的舍入顺序",
    text: "逐行舍入导致部分账单与发票总额相差一分钱。改为汇总后统一舍入，补充了多币种测试。",
    users: 207,
    owner: { id: "billing", name: "账务助手", color: "#14a698", working: true },
  },
];

export interface IssueFeedResponse {
  repo: string;
  items: {
    key: string;
    headline: string;
    summary: string;
    branch: string;
    severity: "urgent" | "high" | "medium" | "low";
    impactedUsers?: number;
    additions?: number;
    deletions?: number;
    assignee: { uid: string; label: string; active: boolean };
    updatedAgo: string;
  }[];
}

export const ISSUE_FEED_RESPONSE: IssueFeedResponse = {
  repo: "acme/billing-api",
  items: [
    {
      key: "ISS-901",
      headline: "Fix webhook signature verification skew",
      summary: "Reject replays outside a 5-minute tolerance window and log clock drift metrics.",
      branch: "fix/webhook-skew",
      severity: "urgent",
      impactedUsers: 1420,
      assignee: { uid: "sec-bot", label: "Security Bot", active: true },
      updatedAgo: "2m ago",
    },
    {
      key: "ISS-894",
      headline: "Add idempotency key to refund retries",
      summary: "Prevent duplicate refund disbursements when upstream gateway returns 502.",
      branch: "feat/refund-idempotency",
      severity: "high",
      additions: 184,
      deletions: 29,
      assignee: { uid: "pay-bot", label: "Billing Bot", active: false },
      updatedAgo: "25m ago",
    },
  ],
};

export function toIssueStackData(source: IssueFeedResponse): AgentIssueStackData {
  return source.items.map((item) => ({
    id: item.key,
    title: item.headline,
    text: item.summary,
    time: item.updatedAgo,
    ref: { kind: "branch", label: item.branch },
    priority: item.severity,
    users: item.impactedUsers,
    diff:
      item.additions !== undefined && item.deletions !== undefined
        ? { add: item.additions, del: item.deletions }
        : undefined,
    owner: { id: item.assignee.uid, name: item.assignee.label, working: item.assignee.active },
  }));
}
