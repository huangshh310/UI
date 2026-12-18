"use client";

import { Claude, OpenAI } from "@lobehub/icons";
import {
  PermissionRequest,
  type PermissionDecision,
  type PermissionPreviewItem,
} from "@matt-ui/ui";
import { GitBranch, Mail, RotateCcw } from "lucide-react";
import { useState } from "react";

const PUSH_FILES: PermissionPreviewItem[] = [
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

const RECIPIENTS: PermissionPreviewItem[] = [
  { id: "r1", label: "lin.wei@acme.io", meta: "财务审批人", icon: <Mail className="size-3.5" /> },
  { id: "r2", label: "chen.yu@acme.io", meta: "客户成功", icon: <Mail className="size-3.5" /> },
  { id: "r3", label: "zhao.ming@acme.io", meta: "技术支持", icon: <Mail className="size-3.5" /> },
  { id: "r4", label: "wang.qi@acme.io", meta: "大客户经理", icon: <Mail className="size-3.5" /> },
  { id: "r5", label: "sun.tao@acme.io", meta: "合规复核", icon: <Mail className="size-3.5" /> },
];

function ResetApprovalButton({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={onReset}
        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
      >
        <RotateCcw className="size-3" />
        重置全部审批
      </button>
    </div>
  );
}

export function PermissionRequestBasicDemo() {
  const [pushDecision, setPushDecision] = useState<PermissionDecision | null>(null);
  const [mailDecision, setMailDecision] = useState<PermissionDecision | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[824px] flex-col gap-4">
      <div className="flex flex-wrap items-start justify-center gap-4">
        <PermissionRequest
          agent={{ name: "Coder", avatar: <Claude.Color size={16} /> }}
          action="推送至 main 分支"
          target="acme/web"
          toolIcon={<GitBranch className="size-3" />}
          risk="risky"
          reason="结账测试稳定性修复已通过评审并完成全部 214 项 CI 检查。"
          preview={PUSH_FILES}
          defaultScope="timed"
          duration={60}
          decision={pushDecision}
          onDecisionChange={setPushDecision}
        />
        <PermissionRequest
          agent={{ name: "Sales Agent", avatar: <OpenAI size={16} /> }}
          action="发送 5 封续约提醒邮件"
          target="Resend · production"
          toolIcon={<Mail className="size-3" />}
          risk="risky"
          reason="下周即将到期的企业客户清单已核对完成，准备批量发送续约通知。"
          previewTitle="收件人"
          preview={RECIPIENTS}
          previewLimit={3}
          defaultScope="once"
          decision={mailDecision}
          onDecisionChange={setMailDecision}
        />
      </div>
      {(pushDecision !== null || mailDecision !== null) && (
        <ResetApprovalButton
          onReset={() => {
            setPushDecision(null);
            setMailDecision(null);
          }}
        />
      )}
    </div>
  );
}
