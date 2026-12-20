"use client";

import { Context } from "@matt-ui/ui";
import { toContextData, TOKEN_TELEMETRY_RESPONSE } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function ContextAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-md">
      <Context
        variant="inline"
        title="Context window"
        data={TOKEN_TELEMETRY_RESPONSE}
        adapter={toContextData}
        formatValue={(tokens) => compact.format(tokens)}
        labels={{
          compact: "Compact",
          remaining: (tokens) => `${tokens} available`,
          statusHealthy: "Healthy",
          statusSuggestCompact: "Compact soon",
          statusNearLimit: "Near limit",
          segmentAria: (label, share, tokens) => `${label} ${share}% (${tokens})`,
        }}
      />
    </div>
  );
}
