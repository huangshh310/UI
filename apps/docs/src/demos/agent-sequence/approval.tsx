"use client";

import { AgentSequence } from "@matt-ui/ui";
import { useState } from "react";
import { APPROVAL_DONE_MESSAGES, APPROVAL_PARTICIPANTS, APPROVAL_PENDING_MESSAGES } from "./data";

export default function AgentSequenceApproval() {
  const [done, setDone] = useState(false);
  return (
    <div className="mx-auto w-full max-w-[540px]">
      <AgentSequence
        title="发布审批"
        data={{
          participants: APPROVAL_PARTICIPANTS,
          messages: done ? APPROVAL_DONE_MESSAGES : APPROVAL_PENDING_MESSAGES,
        }}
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
