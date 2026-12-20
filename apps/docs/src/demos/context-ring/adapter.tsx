"use client";

import { ContextRing } from "@matt-ui/ui";
import { useState } from "react";
import { TELEMETRY_API_RESPONSE, toContextRingData } from "./data";

export default function ContextRingAdapterDemo() {
  const [message, setMessage] = useState("点击环形表盘触发自定义压缩回调");

  return (
    <div className="mx-auto flex w-full max-w-md flex-col items-center gap-2">
      <div className="flex w-full items-center gap-2.5 rounded-xl border border-solid border-border bg-card px-3.5 py-2.5">
        <ContextRing
          size={22}
          title="Context Budget"
          data={TELEMETRY_API_RESPONSE}
          adapter={toContextRingData}
          formatValue={(tokens) => `${(tokens / 1000).toFixed(0)}k`}
          labels={{
            compact: "Compact history",
            paceAhead: (pace, points) => `Target ${pace}% (+${points}pt)`,
            paceBehind: (pace, points) => `Target ${pace}% (-${points}pt)`,
            paceEqual: (pace) => `On pace (${pace}%)`,
          }}
          onCompact={(current) =>
            setMessage(`已请求压缩 ${Math.round(current.used / 1000)}k tokens`)
          }
        />
        <span className="text-sm font-medium text-foreground">{TELEMETRY_API_RESPONSE.model}</span>
        <span className="ml-auto text-xs text-muted-foreground">adapter + labels</span>
      </div>
      <output className="min-h-4 text-xs text-muted-foreground">{message}</output>
    </div>
  );
}
