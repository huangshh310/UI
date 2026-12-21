"use client";

import { RunTrace } from "@matt-ui/ui";
import { TICKET_TRIAGE_TOKENS_RUN } from "./run-waterfall.data";

export default function TraceRunTokensDemo() {
  return <RunTrace data={TICKET_TRIAGE_TOKENS_RUN} defaultView="steps" currency="EUR" rows={8} />;
}
