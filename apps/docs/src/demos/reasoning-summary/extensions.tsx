"use client";

import { ReasoningSummary } from "@matt-ui/ui";
import { useState } from "react";
import { CUSTOM_KINDS, EXT_SUMMARY_DATA } from "./data";

export default function ReasoningSummaryExtensionsDemo() {
  const [lastCopied, setLastCopied] = useState<string>("");

  return (
    <div className="mx-auto flex w-full max-w-[500px] flex-col gap-2.5">
      <ReasoningSummary
        data={EXT_SUMMARY_DATA}
        kinds={CUSTOM_KINDS}
        defaultOpen
        showMetrics
        metricModes={["time", "tokens", "cost"]}
        copyable
        onCopySummary={(md) =>
          setLastCopied(`已导出 ${md.split("\n").length} 行 Markdown 推理摘要`)
        }
        agent={{ id: "audit-orchestrator", color: "#6547d4" }}
      />
      <p className="m-0 text-xs text-muted-foreground">
        {lastCopied ||
          "点击顶部耗时/Tokens/费用切换视图，点击推理步骤可展开推理细节，支持一键导出 Markdown"}
      </p>
    </div>
  );
}
