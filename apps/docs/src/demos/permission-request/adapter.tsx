"use client";

import {
  PermissionRequest,
  type PermissionDecision,
  type PermissionRequestData,
} from "@matt-ui/ui";
import { useState } from "react";
import { RAW_MCP_APPROVAL, type RawMcpApprovalEvent } from "./data";

const toPermissionData = (evt: RawMcpApprovalEvent): PermissionRequestData => ({
  agent: { name: evt.caller },
  action: evt.capability,
  target: evt.server,
  risk: evt.severity,
  reason: evt.justification,
  previewTitle: "受影响工作负载",
  preview: evt.affected.map((item) => ({
    id: item.key,
    label: item.path,
    meta: item.summary,
  })),
});

export default function PermissionRequestAdapterDemo() {
  const [decision, setDecision] = useState<PermissionDecision | null>(null);

  return (
    <div className="mx-auto flex w-full justify-center">
      <PermissionRequest
        data={RAW_MCP_APPROVAL}
        adapter={toPermissionData}
        decision={decision}
        onDecisionChange={setDecision}
        labels={{ deny: "暂缓", allowOnce: "批准执行" }}
        formatDate={(ts) =>
          new Intl.DateTimeFormat(undefined, {
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: false,
          }).format(new Date(ts))
        }
      />
    </div>
  );
}
