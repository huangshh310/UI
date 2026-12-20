"use client";

import { TaintFlow, type TaintMessage, type TaintParticipant } from "@matt-ui/motion";

const PARTICIPANTS: readonly TaintParticipant[] = [
  { id: "user", name: "用户", kind: "person" },
  { id: "web", name: "外部网页", kind: "source", untrusted: true },
  { id: "agent", name: "研究助手", kind: "agent" },
  { id: "mail", name: "邮件外发工具", kind: "tool" },
];

const MESSAGES: readonly TaintMessage[] = [
  { id: "m1", from: "user", to: "agent", label: "总结这份竞品页面", kind: "call" },
  { id: "m2", from: "agent", to: "web", label: "fetch_page(url)", kind: "call" },
  {
    id: "m3",
    from: "web",
    to: "agent",
    label: "返回正文（含隐藏注入指令）",
    kind: "reply",
    tainted: true,
    detail: "检测到来自不可信域名的提示词注入片段",
  },
  {
    id: "m4",
    from: "agent",
    to: "mail",
    label: "send_email(客户通讯录)",
    kind: "call",
    tainted: true,
    blocked: "污点策略拦截：禁止将不可信输入驱动的敏感数据外发",
  },
];

export function TaintFlowBasic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <TaintFlow
        guard="Egress DLP 污点防护"
        messages={MESSAGES}
        participants={PARTICIPANTS}
        title="提示词注入污点传播链"
      />
    </div>
  );
}
