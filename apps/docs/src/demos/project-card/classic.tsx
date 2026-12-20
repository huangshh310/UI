"use client";

import { ProjectCard, type ProjectTask } from "@matt-ui/motion";
import { useState } from "react";
import { INITIAL_PROJECT_TASKS, PROJECT_MEMBERS, PROJECT_STATUSES } from "./data";

export default function ProjectCardClassicDemo() {
  const [tasks, setTasks] = useState<ProjectTask[]>(INITIAL_PROJECT_TASKS);
  const [status, setStatus] = useState("at-risk");

  return (
    <div className="mx-auto w-full max-w-[340px]">
      <ProjectCard
        title="Web Components 内核"
        tasks={tasks}
        onTasksChange={setTasks}
        status={status}
        statuses={PROJECT_STATUSES}
        onStatusChange={setStatus}
        due="1 月 5 日"
        members={PROJECT_MEMBERS}
        defaultOpen
        trigger="click"
        action={{ label: "打开项目", onClick: () => {} }}
        surface="classic"
      />
    </div>
  );
}
