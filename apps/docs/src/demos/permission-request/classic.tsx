"use client";

import { PermissionRequest, type PermissionDecision } from "@matt-ui/ui";
import { useState } from "react";
import { REFUND_REQUEST } from "./data";

export default function PermissionRequestClassicDemo() {
  const [decision, setDecision] = useState<PermissionDecision | null>(null);

  return (
    <div className="mx-auto flex w-full justify-center">
      <PermissionRequest
        surface="classic"
        data={REFUND_REQUEST}
        decision={decision}
        onDecisionChange={setDecision}
      />
    </div>
  );
}
