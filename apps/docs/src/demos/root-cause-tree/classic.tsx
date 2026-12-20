"use client";

import { RootCauseTree } from "@matt-ui/motion";
import { useState } from "react";
import { buildDemoFailure, RESOLVED_RCT_STEP } from "./data";

export default function RootCauseTreeClassic() {
  const [detail, setDetail] = useState("4 / 12");
  return (
    <RootCauseTree
      surface="classic"
      title="根因定位"
      data={buildDemoFailure(RESOLVED_RCT_STEP, detail)}
      onAction={(cause, action) =>
        setDetail(action === "fix" ? `已推送「${cause.title}」修复` : `正在重试「${cause.title}」`)
      }
    />
  );
}
