"use client";
import { DecisionTree, type TreeDecision } from "@matt-ui/motion";
import Claude from "@lobehub/icons/es/Claude";
import { VercelLogo, GitHubLogo } from "@/demos/agent-loop/marks";
import { SlackLogo, StripeLogo, GmailLogo } from "@/demos/agent-mailroom/logos";
import { Flag, Radio } from "lucide-react";
import { useState } from "react";
const decisions: TreeDecision[] = [
  {
    id: "billing",
    agent: "Billing agent",
    icon: <Claude.Color size={16} />,
    model: "Sonnet 5.5",
    question: "Three customers have two active subscriptions. How should I proceed?",
    context: "The checkout outage caused three duplicate signups.",
    risk: "high",
    options: [
      {
        label: "Cancel the newer ones",
        pick: true,
        effects: ["Cancels 3 subscriptions · reversible", "Sends 3 emails"],
      },
      {
        label: "Refund the newer ones",
        icon: <StripeLogo />,
        effects: [
          [
            "Refunds ",
            {
              text: "$147 · irreversible",
              note: "One payment is two cycles old.",
              source: "Billing history",
            },
          ],
          "Keeps the older plan active",
        ],
      },
      {
        label: "Ask the customers",
        icon: <GmailLogo />,
        effects: ["Sends 3 emails · waits for answers"],
      },
    ],
  },
  {
    id: "sales",
    agent: "Sales agent",
    icon: <Claude.Color size={16} />,
    question: "How should I handle this renewal?",
    model: "Opus 5.5",
    risk: "medium",
    options: [
      {
        label: "Offer an extension",
        pick: true,
        next: {
          question: "How long should the extension last?",
          options: [
            { label: "One week", pick: true, effects: ["Keeps the current price"] },
            { label: "One month", effects: ["Defers the next invoice"] },
          ],
        },
      },
      { label: "Schedule a call", effects: ["Invites the account owner"] },
    ],
  },
  {
    id: "incident",
    agent: "Incident agent",
    icon: <Claude.Color size={16} />,
    model: "Opus 5.5",
    risk: "high",
    question: "Checkout errors jumped to 18% after deploy #482 – what should I do?",
    context: "2,140 errors in 12 minutes · about $3.2k in orders an hour at risk.",
    options: [
      {
        label: "Roll back to #481",
        icon: <VercelLogo />,
        pick: true,
        next: {
          question: "Tell customers about it?",
          options: [
            {
              label: "Post on the status page",
              icon: <Radio size={13} />,
              pick: true,
              effects: ["Public · updates every 15 min"],
              apps: [
                <Radio key="status" size={12} className="text-trail" />,
                <SlackLogo key="team" />,
              ],
            },
            {
              label: "Only tell the team",
              icon: <SlackLogo />,
              effects: ["Incidents channel only"],
              apps: [<SlackLogo key="team" />],
            },
          ],
        },
      },
      {
        label: "Ship a hotfix",
        icon: <GitHubLogo />,
        next: {
          question: "Wait for the test run?",
          options: [
            {
              label: "Ship right away",
              apps: [<GitHubLogo key="code" />, <VercelLogo key="deploy" />],
              effects: [
                [
                  {
                    text: "Skips 1,284 tests",
                    note: "The test suite is still running.",
                    source: "CI",
                  },
                ],
              ],
            },
            {
              label: "After the tests",
              apps: [<GitHubLogo key="code" />],
              effects: ["14 min · errors keep coming"],
            },
          ],
        },
      },
      {
        label: "Turn the flag off",
        icon: <Flag size={13} />,
        effects: ["New checkout off for 30%", "The old one takes over"],
        apps: [<Flag key="flag" size={12} />, <VercelLogo key="deploy" />],
      },
    ],
  },
];
export function DecisionTreeBasic() {
  const [run, reset] = useState(0);
  const [count, set] = useState(0);
  return (
    <div className="grid w-full min-w-0 gap-2 max-sm:-mx-7 max-sm:w-[calc(100%+3.5rem)] max-sm:shrink-0">
      <DecisionTree
        key={run}
        decisions={[decisions[2]!, decisions[1]!, decisions[0]!]}
        onChoose={(d, choice) => {
          set((n) => n + 1);
          if ("other" in choice) return d.agent + " received your instructions.";
        }}
      />
      {count === decisions.length && (
        <button
          type="button"
          className="justify-self-center rounded-md px-2 py-1 text-xs ring-1 ring-border"
          onClick={() => {
            reset(run + 1);
            set(0);
          }}
        >
          Restart decisions
        </button>
      )}
    </div>
  );
}
