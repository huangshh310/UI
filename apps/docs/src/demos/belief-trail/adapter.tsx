"use client";

import { BeliefTrail } from "@matt-ui/ui";
import { adaptEvidenceRows, RAW_EVIDENCE_RESPONSE } from "./data";

export default function BeliefTrailAdapterDemo() {
  return (
    <BeliefTrail
      className="mx-auto max-w-[620px]"
      title="Launch readiness"
      question="Can we enable the new region today?"
      data={RAW_EVIDENCE_RESPONSE}
      adapter={adaptEvidenceRows}
      agent={{ id: "sre", name: "SRE Agent" }}
      labels={{
        no: "Hold",
        yes: "Ship",
        undecided: "Unclear",
        entryRead: "Read",
        entryReading: "Reading",
        conclusion: "Verdict",
        verdict: (answer, percent) => `${answer} · ${percent}%`,
        entryDetail: (shift, yes, value, note) =>
          `, shift ${shift} pts, ${yes} probability ${value}%. ${note ?? ""}`,
      }}
    />
  );
}
