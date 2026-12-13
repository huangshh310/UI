"use client";

import { AgentSequence, type SeqMessage, type SeqParticipant } from "@matt-ui/ui";
import { useState } from "react";

const people: SeqParticipant[] = [
  { id: "owner", name: "负责人", kind: "person" },
  {
    id: "review",
    name: "审查助手",
    model: "Claude Sonnet",
    description: "检查发布条件并请求人工批准。",
  },
];
const pending: SeqMessage[] = [
  { id: "review", from: "owner", to: "review", label: "检查发布条件", at: 0 },
  {
    id: "note",
    from: "review",
    to: "review",
    label: "核对回归结果",
    at: 3600000,
    detail: "所有浏览器回归测试已通过。",
  },
  {
    id: "approval",
    from: "review",
    to: "owner",
    label: "确认发布窗口",
    at: 3725000,
    status: "waiting",
    detail: "请确认是否按计划在今晚发布。",
  },
];
const approved: SeqMessage[] = [
  ...pending,
  {
    id: "ok",
    from: "owner",
    to: "review",
    label: "已确认",
    kind: "reply",
    replyTo: "approval",
    at: 3740000,
  },
  {
    id: "complete",
    from: "review",
    to: "owner",
    label: "已安排发布",
    kind: "reply",
    replyTo: "review",
    at: 3742000,
  },
];
export function AgentSequenceApproval() {
  const [done, setDone] = useState(false);
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <AgentSequence
        title="发布审批"
        participants={people}
        messages={done ? approved : pending}
        running={!done}
      />
      <button
        type="button"
        className="mt-4 cursor-pointer rounded-lg bg-primary px-3 py-2 text-xs font-medium text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
        onClick={() => setDone(!done)}
      >
        {done ? "重置审批" : "确认发布"}
      </button>
    </div>
  );
}
