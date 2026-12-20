"use client";

import { TaintFlow, type TaintMessage, type TaintParticipant } from "@matt-ui/motion";

const PARTICIPANTS: readonly TaintParticipant[] = [
  { id: "ticket", name: "工单附件", kind: "source", untrusted: true },
  { id: "triage", name: "分诊代理", kind: "agent" },
  { id: "shell", name: "诊断命令工具", kind: "tool" },
];

const MESSAGES: readonly TaintMessage[] = [
  {
    id: "c1",
    from: "ticket",
    to: "triage",
    label: "日志文本含未转义命令片段",
    kind: "reply",
    tainted: true,
  },
  {
    id: "c2",
    from: "triage",
    to: "shell",
    label: "exec_diag(param)",
    kind: "call",
    tainted: true,
    blocked: "参数未通过白名单净化，已阻止执行",
  },
];

export function TaintFlowClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <TaintFlow
        guard="Shell 沙箱策略"
        messages={MESSAGES}
        participants={PARTICIPANTS}
        running
        surface="classic"
        title="实时污点拦截泳道"
      />
    </div>
  );
}
