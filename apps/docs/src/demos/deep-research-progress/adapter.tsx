"use client";

import { DeepResearchProgress } from "@matt-ui/motion";
import { RESEARCH_JOB_RESPONSE, toResearchData } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact", maximumFractionDigits: 1 });

export default function DeepResearchProgressAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[756px]">
      <DeepResearchProgress
        title="Infra Research Agent"
        data={RESEARCH_JOB_RESPONSE}
        adapter={toResearchData}
        formatValue={(v) => compact.format(v)}
        labels={{
          sourcesHeading: "Sources",
          reportHeading: "Report",
          sourcesMetric: "Sources",
          citationsMetric: "Citations",
          wordsMetric: "Words",
          ready: "Ready",
          openReport: "Open report",
          citedIn: "Cited in",
          wordsCount: (v) => `${v} words`,
        }}
        onOpen={() => {}}
      />
    </div>
  );
}
