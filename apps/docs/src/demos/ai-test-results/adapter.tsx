"use client";

import { AiTestResults } from "@matt-ui/ui";
import { RUNNER_REPORT, toTestResults } from "./data";

export default function AiTestResultsAdapterDemo() {
  return (
    <div className="w-full max-w-2xl">
      <AiTestResults
        data={RUNNER_REPORT}
        adapter={toTestResults}
        defaultFilter="failed"
        formatDuration={(ms) => `${ms} ms`}
        labels={{
          filterAll: "All",
          filterFailed: "Failed",
          filterSkipped: "Skipped",
          filterSlow: "Slow",
          copy: "Copy summary",
          copied: "Copied",
          copyReport: "Copy test report",
          skipped: "skipped",
          failedCount: (count) => `${count} failed`,
          fileMeta: (total, duration) => `${total} tests · ${duration}`,
          summaryLine: (s) =>
            `${s.passed} passed, ${s.failed} failed, ${s.skipped} skipped · ${s.duration}`,
          expandCase: (name) => `Expand ${name}`,
          collapseCase: (name) => `Collapse ${name}`,
        }}
      />
    </div>
  );
}
