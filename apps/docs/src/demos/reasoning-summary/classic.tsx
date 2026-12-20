"use client";

import { ReasoningSummary } from "@matt-ui/ui";
import { CLASSIC_SUMMARY_DATA } from "./data";

export default function ReasoningSummaryClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[460px]">
      <ReasoningSummary
        surface="classic"
        data={CLASSIC_SUMMARY_DATA}
        running
        estimate={9000}
        defaultOpen
        agent={{ id: "classic-agent" }}
      />
    </div>
  );
}
