import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import type { PermissionPreviewItem, PermissionRequestData } from "@matt-ui/ui";
import { CreditCard, GitBranch, Mail, Receipt } from "lucide-react";

export const PUSH_FILES: PermissionPreviewItem[] = [
  {
    id: "f1",
    label: "src/checkout/cart.ts",
    meta: (
      <span>
        <span style={{ color: "var(--pr-ok-fg)" }}>+12</span>{" "}
        <span style={{ color: "var(--pr-danger-fg)" }}>−4</span>
      </span>
    ),
  },
  {
    id: "f2",
    label: "src/checkout/payment-mock.ts",
    meta: (
      <span>
        <span style={{ color: "var(--pr-ok-fg)" }}>+34</span>{" "}
        <span style={{ color: "var(--pr-danger-fg)" }}>−0</span>
      </span>
    ),
  },
  {
    id: "f3",
    label: "tests/checkout.spec.ts",
    meta: (
      <span>
        <span style={{ color: "var(--pr-ok-fg)" }}>+18</span>{" "}
        <span style={{ color: "var(--pr-danger-fg)" }}>−9</span>
      </span>
    ),
  },
];

export const RECIPIENTS: PermissionPreviewItem[] = [
  { id: "r1", label: "lin.wei@acme.io", meta: "财务审批人", icon: <Mail className="size-3.5" /> },
  { id: "r2", label: "chen.yu@acme.io", meta: "客户成功", icon: <Mail className="size-3.5" /> },
  { id: "r3", label: "zhao.ming@acme.io", meta: "技术支持", icon: <Mail className="size-3.5" /> },
  { id: "r4", label: "wang.qi@acme.io", meta: "大客户经理", icon: <Mail className="size-3.5" /> },
  { id: "r5", label: "sun.tao@acme.io", meta: "合规复核", icon: <Mail className="size-3.5" /> },
];

export const PUSH_REQUEST: PermissionRequestData = {
  agent: { name: "Coder", avatar: <Claude.Color size={16} /> },
  action: "推送至 main 分支",
  target: "acme/web",
  toolIcon: <GitBranch className="size-3" />,
  risk: "risky",
  reason: "结账测试稳定性修复已通过评审并完成全部 214 项 CI 检查。",
  preview: PUSH_FILES,
};

export const MAIL_REQUEST: PermissionRequestData = {
  agent: { name: "Sales Agent", avatar: <OpenAI size={16} /> },
  action: "发送 5 封续约提醒邮件",
  target: "Resend · production",
  toolIcon: <Mail className="size-3" />,
  risk: "risky",
  reason: "下周即将到期的企业客户清单已核对完成，准备批量发送续约通知。",
  previewTitle: "收件人",
  preview: RECIPIENTS,
};

export const REFUND_REQUEST: PermissionRequestData = {
  agent: { name: "Billing Agent", avatar: <Gemini.Color size={18} /> },
  action: "执行退款 $240",
  target: "Stripe · live mode",
  toolIcon: <CreditCard className="size-3" />,
  risk: "destructive",
  reason: "工单 #4812 确认发生重复扣款，需原路退回重复收取的 240 美元。",
  previewTitle: "将执行的财务变更",
  preview: [
    {
      id: "p1",
      label: "订单 #INV-4812 原路退款",
      meta: "$240.00",
      icon: <Receipt className="size-3.5" />,
    },
    {
      id: "p2",
      label: "同步更新订阅账单状态",
      meta: "已退款",
      icon: <CreditCard className="size-3.5" />,
    },
  ],
};

export interface RawMcpApprovalEvent {
  caller: string;
  capability: string;
  server: string;
  severity: "safe" | "risky" | "destructive";
  justification: string;
  affected: { key: string; path: string; summary: string }[];
}

export const RAW_MCP_APPROVAL: RawMcpApprovalEvent = {
  caller: "Deploy Agent",
  capability: "回滚生产集群副本",
  server: "k8s-mcp · ap-east",
  severity: "risky",
  justification: "金丝雀发布错误率升至 1.8%，建议回滚至上一个稳定镜像。",
  affected: [
    { key: "d1", path: "deployment/api-gateway", summary: "v2.14 → v2.13" },
    { key: "d2", path: "deployment/worker-pool", summary: "v2.14 → v2.13" },
  ],
};
