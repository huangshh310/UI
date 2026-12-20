"use client";

import { ProgressTracker } from "@matt-ui/ui";
import { SETUP_CHECKLIST_RESPONSE, toProgressTracker } from "./data";

export default function ProgressTrackerAdapterDemo() {
  return (
    <ProgressTracker
      className="max-w-md"
      data={SETUP_CHECKLIST_RESPONSE}
      adapter={toProgressTracker}
      labels={{
        title: "Getting started",
        allDone: "All done",
        count: (done, total) => `${done} of ${total}`,
        progress: (title) => `${title} progress`,
        progressValue: (done, total) => `${done} of ${total} complete`,
      }}
    />
  );
}
