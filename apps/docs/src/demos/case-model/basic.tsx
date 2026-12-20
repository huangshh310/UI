"use client";

import { CaseModel } from "@matt-ui/ui";
import { useState } from "react";
import { CLAIM_CASES } from "./data";

export default function CaseModelBasic() {
  const [log, setLog] = useState("切换案件、计划可选任务或批准后，这里显示回调载荷");

  return (
    <div className="mx-auto grid w-full max-w-[756px] gap-2">
      <CaseModel
        data={CLAIM_CASES}
        autoApprove
        onCaseChange={(id) => setLog(`onCaseChange("${id}")`)}
        onPlan={(id) => setLog(`onPlan("${id}")`)}
        onApprove={(id) => setLog(`onApprove("${id}")`)}
      />
      <p className="m-0 text-xs text-muted-foreground" aria-live="polite">
        {log}
      </p>
    </div>
  );
}
