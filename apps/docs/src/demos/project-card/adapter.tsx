"use client";

import { ProjectCard } from "@matt-ui/motion";
import { ISSUE_TRACKER_PROJECT, PROJECT_STATUSES, toProjectCardData } from "./data";

export default function ProjectCardAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[340px]">
      <ProjectCard
        data={ISSUE_TRACKER_PROJECT}
        adapter={toProjectCardData}
        statuses={PROJECT_STATUSES}
        defaultOpen
        trigger="click"
        formatDate={(d) =>
          `${d.getUTCFullYear()}-${String(d.getUTCMonth() + 1).padStart(2, "0")}-${String(d.getUTCDate()).padStart(2, "0")}`
        }
        labels={{
          duePrefix: (due) => `Due ${due}`,
          remainingTasks: (count) => `${count} remaining`,
          allDone: "All completed",
          openAction: "Open board",
        }}
        onOpenProject={() => {}}
      />
    </div>
  );
}
