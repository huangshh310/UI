"use client";

import { SegmentedControl } from "@matt-ui/motion";
import { InlineDiff } from "@matt-ui/ui";
import { useState } from "react";
import { MEETING_ORIGINAL, MEETING_SUGGESTED } from "./data";

type Mode = "editable" | "readOnly" | "disabled" | "error";

const MODE_ITEMS: { value: Mode; label: string }[] = [
  { value: "editable", label: "可审阅" },
  { value: "readOnly", label: "只读" },
  { value: "disabled", label: "禁用" },
  { value: "error", label: "错误" },
];

const isMode = (value: string): value is Mode => MODE_ITEMS.some((item) => item.value === value);

export default function InlineDiffStatesDemo() {
  const [mode, setMode] = useState<Mode>("readOnly");
  return (
    <div className="mx-auto grid w-full max-w-[520px] justify-items-center gap-3">
      <SegmentedControl
        ariaLabel="审阅状态"
        value={mode}
        onValueChange={(value) => {
          if (isMode(value)) setMode(value);
        }}
        items={MODE_ITEMS}
      />
      <InlineDiff
        className="w-full"
        label="Meeting notice · English labels"
        original={MEETING_ORIGINAL}
        suggested={MEETING_SUGGESTED}
        readOnly={mode === "readOnly"}
        disabled={mode === "disabled"}
        error={mode === "error" ? "Please review every suggestion before sending." : undefined}
        labels={{
          acceptAll: "Accept all",
          rejectAll: "Reject all",
          accept: "Accept",
          reject: "Reject",
          undo: "Undo",
          allReviewed: "All changes reviewed",
          pendingCount: "suggestions",
          previous: "Previous suggestion",
          next: "Next suggestion",
          keyboardHint: "Press Y to accept, N to reject",
          suggestion: (index, total, description) =>
            `Suggestion ${index + 1} of ${total}. ${description}`,
          describeDelete: (removed) => `Delete "${removed}"`,
          describeInsert: (inserted) => `Insert "${inserted}"`,
          describeReplace: (removed, inserted) => `Replace "${removed}" with "${inserted}"`,
          announceDecision: (choice, count, index) =>
            `${choice === "accepted" ? "Accepted" : "Rejected"} ${index === null ? `${count} suggestions` : `suggestion ${index + 1}`}`,
          announceUndo: "Undone",
          announceReset: "Reset",
          announceRemaining: (count) => (count ? `${count} left` : "All reviewed"),
          announce: (action, summary) => `${action}. ${summary}`,
        }}
      />
    </div>
  );
}
