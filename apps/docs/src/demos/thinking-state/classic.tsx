"use client";

import { ThinkingState } from "@matt-ui/motion";
import { useState } from "react";
import { TICKET_STEPS } from "./data";

/** 受控展开：完成后自动收起，使用者可在外部同步展开状态 */
export default function ThinkingStateClassic() {
  const [expanded, setExpanded] = useState(true);
  return (
    <div className="mx-auto w-full max-w-[36rem]">
      <ThinkingState
        data={TICKET_STEPS}
        collapseOnDone
        expanded={expanded}
        onExpandedChange={setExpanded}
        labels={{ done: "已完成分析" }}
        stepMs={800}
        surface="classic"
      />
    </div>
  );
}
