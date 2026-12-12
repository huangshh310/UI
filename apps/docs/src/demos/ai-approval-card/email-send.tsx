"use client";

/**
 * 示例：AiApprovalCard 以邮件发送为例复刻参考布局——风险徽章、收件人头像预览、
 * 倒计时（hover 暂停）、「始终允许」复选框与 ⌘A / ⌘D 快捷键。
 */
import { AiApprovalCard, Avatar } from "@matt-ui/ui";

const RECIPIENTS = ["Mia", "Jonas", "Sara", "Alex"];

export default function AiApprovalCardEmailSendDemo() {
  return (
    <AiApprovalCard
      className="w-full max-w-xl"
      title="发送活动推广邮件"
      description="十月产品更新 · Newsletter；审批后立即发送给全部订阅者。"
      agentName="Writer · Gmail"
      riskLevel="medium"
      countdown={47}
      details={[
        {
          label: "收件人",
          value: (
            <span className="inline-flex items-center gap-2">
              <span className="inline-flex -space-x-1.5">
                {RECIPIENTS.map((name) => (
                  <Avatar key={name} name={name} size="sm" className="ring-2 ring-card" />
                ))}
              </span>
              <span>Mia、Jonas、Sara、Alex 等 42 人</span>
            </span>
          ),
        },
        { label: "主题", value: "十月有什么新东西" },
        { label: "发送时间", value: "今天 09:00" },
      ]}
      options={[
        { id: "once", label: "仅发送这一次", description: "下一次发送仍会请求确认。" },
        {
          id: "session",
          label: "本会话内允许同类邮件",
          description: "会话结束后自动回收权限。",
        },
      ]}
      allowAlways
    />
  );
}
