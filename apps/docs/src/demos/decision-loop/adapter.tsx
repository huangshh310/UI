"use client";

import { DecisionLoop } from "@matt-ui/motion";
import { CLASSIFIER_API_RESPONSE, toDecisionLoop } from "./data";

const compact = new Intl.NumberFormat("en-US", { notation: "compact" });

export default function DecisionLoopAdapterDemo() {
  return (
    <DecisionLoop
      data={CLASSIFIER_API_RESPONSE}
      adapter={toDecisionLoop}
      review={{ label: "Support lead", via: "On-call rotation" }}
      defaultThreshold={0.8}
      autoPlay={false}
      formatValue={(value) => compact.format(value)}
      labels={{ actAlone: "Route automatically", askPerson: "Escalate to a person" }}
    />
  );
}
