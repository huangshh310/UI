"use client";

import { CollaborationStream } from "@matt-ui/ui";
import { toCollaborationStreamData, WORKFLOW_LOG_PAYLOAD } from "./data";

export default function CollaborationStreamAdapterDemo() {
  return (
    <div className="w-full max-w-[640px] min-w-0">
      <CollaborationStream
        title="Release stream"
        live
        data={WORKFLOW_LOG_PAYLOAD}
        adapter={toCollaborationStreamData}
        formatDate={(value) => `${String(value)} UTC`}
        labels={{
          everyone: "Everyone",
          self: "You",
          live: "Live",
          handoffBadge: "Handoff",
          awaitingReplyBadge: "Needs reply",
          sentToPrefix: "To",
          sentToText: (from, to) => `${from} to ${to}`,
        }}
      />
    </div>
  );
}
