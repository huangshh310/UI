"use client";

import { CaseModel } from "@matt-ui/ui";
import { TICKET_FLOW_RESPONSE, toCaseModelItems } from "./data";

const STATUS_TEXT = {
  waiting: "Waiting",
  optional: "Optional",
  running: "Running",
  awaiting: "Needs approval",
  done: "Done",
  unreached: "Pending",
  reached: "Reached",
} as const;

export default function CaseModelAdapterDemo() {
  return (
    <CaseModel
      className="mx-auto max-w-[572px]"
      data={TICKET_FLOW_RESPONSE}
      adapter={toCaseModelItems}
      loop={false}
      onApprove={() => {}}
      labels={{
        cases: "Incidents",
        materials: "Attachments",
        pause: "Pause",
        resume: "Resume",
        restart: "Restart",
        approve: "Approve",
        milestone: "Milestone",
        requirements: "Starts after",
        milestoneRequirements: "Reached when",
        stage: "Stage",
        startedAt: "Started",
        duration: "Duration",
        notStarted: "Not started",
        status: (status) => STATUS_TEXT[status],
        announce: (event, label) => `${label}: ${event}. `,
        milestoneName: (label, status) => `Milestone ${label} ${status}`,
        formatDuration: (ms) => `${Math.round(ms / 1000)}s`,
        ago: (text) => `${text} ago`,
      }}
    />
  );
}
