"use client";

import { AiStackTrace } from "@matt-ui/ui";
import { adaptTelemetryCrash, RAW_TELEMETRY_CRASH } from "./data";

export default function AiStackTraceAdapterDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiStackTrace
        title="Telemetry Crash Report"
        data={RAW_TELEMETRY_CRASH}
        adapter={adaptTelemetryCrash}
        labels={{
          commandPrefix: "Ran",
          failedBadge: "Failed",
          frameworkFrames: (count) => `${count} vendor frames`,
          causedBy: "Root cause",
        }}
      />
    </div>
  );
}
