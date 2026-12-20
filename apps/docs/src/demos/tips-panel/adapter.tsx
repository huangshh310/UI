"use client";

import { TipsPanel } from "@matt-ui/ui";
import { useState } from "react";
import { CHECKLIST_API_RESPONSE, toTipsPanelItems } from "./data";

export default function TipsPanelAdapterDemo() {
  const [doneIds, setDoneIds] = useState<string[]>(["api-key"]);

  return (
    <TipsPanel
      className="mx-auto w-full max-w-2xl"
      title="Quick start"
      description="Complete these workspace checks before inviting teammates."
      data={CHECKLIST_API_RESPONSE}
      adapter={toTipsPanelItems}
      doneIds={doneIds}
      onDoneIdsChange={setDoneIds}
      labels={{
        defaultAction: "Try it",
        done: "Done",
        allDone: "All done",
        progress: (done, total) => `${done} of ${total} done`,
        list: "Quick start tips",
        dismiss: "Dismiss",
      }}
      onClose={() => setDoneIds([])}
    />
  );
}
