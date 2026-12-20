"use client";

import { AgentSteering, type SteerNote, type SteerStep } from "@matt-ui/motion";
import { useState } from "react";
import { MANUAL_INITIAL_QUEUE } from "./data";

function reportSteps(advanced: boolean, notes: SteerNote[]): SteerStep[] {
  return [
    {
      id: "read",
      title: "读取本周工单",
      status: advanced ? "done" : "active",
      notes: notes.filter((n) => n.picked === "now"),
    },
    {
      id: "report",
      title: "生成团队周报",
      status: advanced ? "active" : "pending",
      notes: notes.filter((n) => n.picked === "next"),
    },
  ];
}

export default function AgentSteeringManual() {
  const [queue, setQueue] = useState<SteerNote[]>(MANUAL_INITIAL_QUEUE);
  const [notes, setNotes] = useState<SteerNote[]>([]);
  const [draft, setDraft] = useState("按地区汇总本周的数据");
  const [advanced, setAdvanced] = useState(false);

  function remove(id: string) {
    setQueue((list) => list.filter((n) => n.id !== id));
  }

  function toggle() {
    setNotes(
      advanced ? [] : [...notes, ...queue.map((n): SteerNote => ({ ...n, picked: "next" }))],
    );
    setQueue([]);
    setAdvanced(!advanced);
  }

  return (
    <div className="mx-auto w-full max-w-[460px]">
      <AgentSteering
        title="整理客服工单"
        data={{ steps: reportSteps(advanced, notes), queue }}
        draft={draft}
        onDraftChange={setDraft}
        onRemove={remove}
        onQueue={
          advanced ? undefined : (text) => setQueue([...queue, { id: crypto.randomUUID(), text }])
        }
        onInterrupt={
          advanced
            ? undefined
            : (text, id) => {
                if (id) remove(id);
                setNotes([...notes, { id: id ?? crypto.randomUUID(), text, picked: "now" }]);
              }
        }
      />
      <button
        type="button"
        className="mt-3 cursor-pointer rounded-md bg-muted px-3 py-2 text-xs text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
        onClick={toggle}
      >
        {advanced ? "重新整理" : "进入下一步"}
      </button>
    </div>
  );
}
