"use client";

import { PermissionRequest, type PermissionDecision } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { MAIL_REQUEST, PUSH_REQUEST } from "./data";

function ResetApprovalButton({ onReset }: { onReset: () => void }) {
  return (
    <div className="flex justify-center">
      <button
        type="button"
        onClick={onReset}
        className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
      >
        <RotateCcw className="size-3" />
        重置全部审批
      </button>
    </div>
  );
}

export default function PermissionRequestBasicDemo() {
  const [pushDecision, setPushDecision] = useState<PermissionDecision | null>(null);
  const [mailDecision, setMailDecision] = useState<PermissionDecision | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[824px] flex-col gap-4">
      <div className="flex flex-wrap items-start justify-center gap-4">
        <PermissionRequest
          data={PUSH_REQUEST}
          defaultScope="timed"
          duration={60}
          decision={pushDecision}
          onDecisionChange={setPushDecision}
        />
        <PermissionRequest
          data={MAIL_REQUEST}
          previewLimit={3}
          defaultScope="once"
          decision={mailDecision}
          onDecisionChange={setMailDecision}
        />
      </div>
      {(pushDecision !== null || mailDecision !== null) && (
        <ResetApprovalButton
          onReset={() => {
            setPushDecision(null);
            setMailDecision(null);
          }}
        />
      )}
    </div>
  );
}
