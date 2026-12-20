"use client";

import { ThreatModel } from "@matt-ui/motion";
import { useState } from "react";
import { SUPPORT_AGENT_THREAT_DATA } from "./data";

export default function ThreatModelBasic() {
  const [resolved, setResolved] = useState<string[]>([]);

  return (
    <div className="mx-auto flex w-full max-w-[48rem] flex-col gap-2">
      <ThreatModel
        title="客服智能体数据流威胁模型"
        data={SUPPORT_AGENT_THREAT_DATA}
        resolvedIds={resolved}
        onResolve={(flowId) =>
          setResolved((prev) => (prev.includes(flowId) ? prev : [...prev, flowId]))
        }
      />
      {resolved.length > 0 ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          已标记处置的风险流：{resolved.join(", ")}
        </p>
      ) : null}
    </div>
  );
}
