"use client";

import { ExtractionReview } from "@matt-ui/motion";
import { AUDIT_API_RESPONSE, toExtractionReviewData } from "./data";

export default function ExtractionReviewAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[900px] min-w-0">
      <ExtractionReview
        title="Contract Audit"
        data={AUDIT_API_RESPONSE}
        adapter={toExtractionReviewData}
        formatValue={(v) => `${v}`}
        labels={{
          documentsNav: "Documents",
          inputLabel: "Input",
          whereItCameFrom: "Where it came from",
          fromInputCount: (m, t) => `${m}/${t} from input`,
          badgeInput: "From input",
          casesTitle: "Failure cases",
          casesSubtitle: (m) => `${m} reads these before every lookup`,
          avoidedPrefix: "Avoided ",
          avoidedCount: (c) => `${c}×`,
        }}
      />
    </div>
  );
}
