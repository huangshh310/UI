"use client";

import { HandoffSwimlanes } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { buildSwimlanesData, type DemoStage } from "./data";

export default function HandoffSwimlanesBasic() {
  const [stage, setStage] = useState<DemoStage>("waiting");

  const handleApprove = () => {
    setStage("deploying");
    window.setTimeout(() => setStage("done"), 1100);
  };

  return (
    <div className="flex w-full flex-col gap-2.5">
      <HandoffSwimlanes
        title="发布账单精度修复"
        data={buildSwimlanesData(stage)}
        onApprove={handleApprove}
        onReject={() => setStage("rejected")}
      />
      {stage !== "waiting" && (
        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setStage("waiting")}
            className="m-0 inline-flex h-7 cursor-pointer appearance-none items-center gap-1.5 rounded-lg border-0 bg-card px-2.5 font-sans text-[12px] font-medium text-muted-foreground shadow-2xs ring-1 ring-border outline-none hover:bg-muted hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
          >
            <RotateCcw aria-hidden="true" className="size-3.5" />
            <span>重置到待审批</span>
          </button>
        </div>
      )}
    </div>
  );
}
