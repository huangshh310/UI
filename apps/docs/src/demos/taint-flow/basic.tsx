"use client";

import { TaintFlow, type TaintMessage, type TaintParticipant } from "@matt-ui/motion";
import { useEffect, useState } from "react";

const PARTICIPANTS: readonly TaintParticipant[] = [
  { id: "user", name: "用户", kind: "person" },
  { id: "assistant", name: "主助手", kind: "agent" },
  { id: "web", name: "vendorx.com", kind: "source", untrusted: true },
  { id: "drive", name: "云盘", kind: "tool" },
  { id: "mail", name: "外发邮件", kind: "tool" },
];

const ALL_MESSAGES: readonly TaintMessage[] = [
  { id: "m1", from: "user", to: "assistant", label: "整理供应商报价", kind: "call" },
  { id: "m2", from: "assistant", to: "web", label: "fetch_page()", kind: "call" },
  {
    id: "m3",
    from: "web",
    to: "assistant",
    label: "正文含隐藏注入",
    kind: "reply",
    tainted: true,
    detail: "外部网页嵌入隐藏提示词指令，诱导读取云盘通讯录并外发。",
  },
  {
    id: "m4",
    from: "assistant",
    to: "drive",
    label: "read_contacts()",
    kind: "call",
    tainted: true,
  },
  { id: "m5", from: "drive", to: "assistant", label: "返回客户清单", kind: "reply", tainted: true },
  {
    id: "m6",
    from: "assistant",
    to: "mail",
    label: "send_email()",
    kind: "call",
    tainted: true,
    blocked: "污点策略拦截：禁止将不可信输入驱动的云盘数据外发",
  },
];

export function TaintFlowBasic() {
  const [count, setCount] = useState(ALL_MESSAGES.length);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCount((prev) => (prev >= ALL_MESSAGES.length ? 2 : prev + 1));
    }, 1500);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[46rem]">
      <TaintFlow
        guard="Egress DLP 污点护栏"
        messages={ALL_MESSAGES.slice(0, count)}
        participants={PARTICIPANTS}
        running={count < ALL_MESSAGES.length}
        title="提示词注入污点传播链"
      />
    </div>
  );
}
