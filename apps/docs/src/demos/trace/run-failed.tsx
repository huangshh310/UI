"use client";

import { RunTrace } from "@matt-ui/ui";
import { FAILED_WEEKLY_REPORT_RUN } from "./run-waterfall.data";

export default function TraceRunFailedDemo() {
  return <RunTrace data={FAILED_WEEKLY_REPORT_RUN} rows={6} />;
}
