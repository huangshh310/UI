"use client";

import { ApprovalCard } from "@matt-ui/ui";
import { Mail } from "lucide-react";
import { useState } from "react";

const people = [
  { name: "Mia", tone: "bg-violet-100 text-violet-900" },
  { name: "Jonas", tone: "bg-sky-100 text-sky-900" },
  { name: "Sara", tone: "bg-amber-100 text-amber-900" },
  { name: "Alex", tone: "bg-emerald-100 text-emerald-900" },
];
function Audience() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex shrink-0" aria-hidden>
        {people.map((person) => (
          <span
            key={person.name}
            className={`grid size-6 place-items-center rounded-full text-[10.5px] font-semibold ring-2 ring-card ${person.tone} -ml-1 first:ml-0`}
          >
            {person.name[0]}
          </span>
        ))}
      </div>
      <div className="min-w-0 text-[13px]">
        <span className="text-card-foreground">Mia、Jonas、Sara、Alex</span>
        <span className="ml-1 text-muted-foreground">+38 人</span>
      </div>
    </div>
  );
}
export default function ApprovalCardBasic() {
  const [round, setRound] = useState(0);
  return (
    <div className="mx-auto flex w-full max-w-[420px] flex-col items-end gap-3">
      <div className="flex max-w-full items-start gap-2.5 self-start">
        <span
          aria-hidden
          className="grid size-6 shrink-0 place-items-center rounded-full bg-card-foreground text-[10px] font-semibold text-card"
        >
          AI
        </span>
        <p className="m-0 rounded-2xl rounded-tl-md bg-muted px-3 py-2 text-[13px]">
          十月通讯草稿已写好，可以发送吗？
        </p>
      </div>
      <ApprovalCard
        key={round}
        title="发送活动邮件"
        description="十月产品更新 · 通讯"
        risk="medium"
        icon={<Mail size={16} strokeWidth={1.6} />}
        preview={<Audience />}
        details={[
          { label: "主题", value: "十月有哪些新东西" },
          { label: "发送", value: "今天 9:00" },
        ]}
        onApprove={() => undefined}
        onDeny={() => undefined}
      />
      {round > 0 && (
        <button
          type="button"
          onClick={() => setRound(0)}
          className="cursor-pointer border-0 bg-transparent p-0 text-xs text-muted-foreground underline-offset-2 outline-none hover:underline focus-visible:ring-2 focus-visible:ring-ring"
        >
          重新发起审批
        </button>
      )}
    </div>
  );
}
