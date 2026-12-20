"use client";

import { ProjectCard, type ProjectTask } from "@matt-ui/motion";
import { useState } from "react";
import { INITIAL_PROJECT_TASKS, PROJECT_MEMBERS, PROJECT_STATUSES } from "./data";

export default function ProjectCardClassicDemo() {
  const [tasks, setTasks] = useState<ProjectTask[]>(INITIAL_PROJECT_TASKS);
  const [projectStatus, setProjectStatus] = useState("at-risk");

  return (
    <div className="mx-auto w-full max-w-[340px]">
      <ProjectCard
        data={{
          title: "Web Components 内核",
          tasks,
          status: projectStatus,
          due: "1 月 5 日",
          members: PROJECT_MEMBERS,
        }}
        projectStatus={projectStatus}
        statuses={PROJECT_STATUSES}
        onTasksChange={setTasks}
        onProjectStatusChange={setProjectStatus}
        defaultOpen
        trigger="click"
        onOpenProject={() => {}}
        surface="classic"
      />
    </div>
  );
}
