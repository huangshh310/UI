"use client";

import { AutonomyDial } from "@matt-ui/motion";
import { POLICY_API_RESPONSE, toAutonomyItems } from "./data";

export default function AutonomyDialAdapterDemo() {
  return (
    <div className="flex w-full justify-center py-2">
      <AutonomyDial
        title={POLICY_API_RESPONSE.agentName}
        subtitle="Actions allowed without asking"
        data={POLICY_API_RESPONSE}
        adapter={toAutonomyItems}
        defaultLevel={1}
        defaultPinned={["billing.refund"]}
        labels={{
          levelGroup: "Autonomy level",
          levelAlwaysAsk: "Always ask",
          levelAlwaysAskDesc: "Confirm every action before running",
          levelAskRisky: "Ask on risk",
          levelAskRiskyDesc: "Run safe actions automatically and confirm risky ones",
          levelFullAuto: "Full auto",
          levelFullAutoDesc: "Run all unpinned actions automatically",
          autoHeading: "Runs on its own",
          autoEmpty: "Every action requires approval",
          askHeading: "Asks first",
          askEmpty: "All actions run automatically",
          riskRisky: "Risky",
          riskDestructive: "Destructive",
          pinAction: (label) => `Pin to always ask: ${label}`,
          unpinAction: (label) => `${label}: pinned to always ask, click to unpin`,
          summary: (level, auto, ask) => `${level}: ${auto} automatic, ${ask} ask first`,
        }}
      />
    </div>
  );
}
