"use client";

import { AgentActivityLog, type AgentActivityAnswer } from "@matt-ui/ui";
import { useState } from "react";
import { PIPELINE_AUDIT_PAYLOAD, toActivityLogData } from "./data";

export default function AgentActivityLogAdapterDemo() {
  const [answers, setAnswers] = useState<Record<string, AgentActivityAnswer>>({});

  return (
    <div className="w-full max-w-[35rem]">
      <AgentActivityLog
        title="Release Pipeline"
        task="v2.4.0"
        data={PIPELINE_AUDIT_PAYLOAD}
        adapter={(payload) => {
          const adapted = toActivityLogData(payload);
          return {
            ...adapted,
            entries: adapted.entries.map((entry) => ({
              ...entry,
              answer: answers[entry.id] ?? entry.answer,
            })),
          };
        }}
        formatDate={(date) => `${date.toISOString().slice(11, 16)} UTC`}
        onAnswer={(entry, answer) => setAnswers((current) => ({ ...current, [entry.id]: answer }))}
        labels={{
          recordCount: (count) => `${count} events`,
          running: "Running",
          approve: "Approve",
          deny: "Hold",
          approved: "Approved",
          denied: "Held",
          waitingAnswer: "Awaiting decision",
        }}
      />
    </div>
  );
}
