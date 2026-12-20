"use client";

import { CaseModel } from "@matt-ui/ui";
import { useState } from "react";
import { REFUND_CASE } from "./data";

export default function CaseModelManual() {
  const [approved, setApproved] = useState<string[]>([]);

  return (
    <div className="mx-auto grid w-full max-w-[572px] gap-2">
      <CaseModel
        data={[REFUND_CASE]}
        loop={false}
        onApprove={(id) => setApproved((prev) => [...prev, id])}
        onRestart={() => setApproved([])}
      />
      <p className="m-0 text-xs text-muted-foreground" aria-live="polite">
        {approved.length ? `已提交审批：${approved.join("、")}` : "人工任务等待你批准"}
      </p>
    </div>
  );
}
