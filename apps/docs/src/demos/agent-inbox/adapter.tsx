"use client";

import { AgentInbox } from "@matt-ui/ui";
import { JOB_RECORDS, toInboxTasks } from "./data";

export default function AgentInboxAdapterDemo() {
  return (
    <AgentInbox
      className="max-w-5xl"
      title="Agent jobs"
      crumb="Ops"
      data={JOB_RECORDS}
      adapter={toInboxTasks}
      defaultView="list"
      onOpen={() => {}}
      labels={{
        viewGroup: "View",
        view: { board: "Board", list: "List" },
        status: { "needs-you": "Needs you", running: "Running", done: "Done" },
        columnEmpty: "No jobs",
        failed: "Failed",
        open: "Open",
      }}
    />
  );
}
