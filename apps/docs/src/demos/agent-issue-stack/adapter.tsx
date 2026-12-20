"use client";

import { AgentIssueStack } from "@matt-ui/motion";
import { useState } from "react";
import { ISSUE_FEED_RESPONSE, toIssueStackData } from "./data";

export default function AgentIssueStackAdapterDemo() {
  const [activeId, setActiveId] = useState("ISS-901");

  return (
    <AgentIssueStack
      title={ISSUE_FEED_RESPONSE.repo}
      data={ISSUE_FEED_RESPONSE}
      adapter={toIssueStackData}
      activeId={activeId}
      onActiveIdChange={setActiveId}
      autoPlay={false}
      formatValue={(value) => value.toLocaleString()}
      labels={{
        previousIssue: "Previous issue",
        nextIssue: "Next issue",
        priorityUrgent: "Urgent",
        priorityHigh: "High",
        priorityMedium: "Medium",
        priorityLow: "Low",
        ownerWorking: (name) => `${name} working`,
      }}
    />
  );
}
