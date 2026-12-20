"use client";

import { DecisionTree } from "@matt-ui/motion";
import { APPROVAL_TICKETS_API, toDecisionItems } from "./data";

export default function DecisionTreeAdapterDemo() {
  return (
    <div className="grid w-full min-w-0">
      <DecisionTree
        title="Decisions"
        data={APPROVAL_TICKETS_API}
        adapter={toDecisionItems}
        onChoose={(item, choice) =>
          "other" in choice
            ? `${item.agent} received: ${choice.other}`
            : `Approved "${choice.option.label}"`
        }
        labels={{
          waitingCount: (count) => `${count} waiting for you`,
          pagerPosition: (current, total) => `${current} of ${total}`,
          previousDecision: "Previous decision",
          nextDecision: "Next decision",
          riskHigh: "High risk",
          riskMedium: "Medium risk",
          agentPick: "Agent's pick",
          agentNote: "Agent's note",
          otherTrigger: "Other…",
          otherAria: "Other instruction",
          otherPlaceholder: "Tell the agent what to do instead…",
          send: "Send",
          sending: "Sending…",
          sentReceipt: (name) => `${name} · Sent`,
          hintPick: "Pick a branch",
          hintThen: "Then",
          hintNext: "next",
          allResolved: "All decisions handled",
        }}
      />
    </div>
  );
}
