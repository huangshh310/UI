"use client";

import { ToolActivity } from "@matt-ui/motion";
import { TOOL_USAGE_API_RESPONSE, toToolActivity } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function ToolActivityAdapter() {
  return (
    <div className="mx-auto w-full max-w-[31.25rem]">
      <ToolActivity
        data={TOOL_USAGE_API_RESPONSE}
        adapter={toToolActivity}
        title="Agent tool usage"
        unit="calls"
        formatValue={(value) => compact.format(value)}
        labels={{
          title: "Tool activity",
          today: "Today",
          action: "Open",
          summary: (days, tools) => `${days} days · ${tools} tools`,
          cell: (tool, day, count, unit) => `${tool}, ${day}, ${count} ${unit}`,
          picked: (tool, day, count, unit) => `${tool} · ${day} · ${count} ${unit}`,
        }}
        onAction={() => {}}
      />
    </div>
  );
}
