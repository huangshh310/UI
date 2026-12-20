"use client";

import { ProjectCard, type ProjectTask } from "@matt-ui/motion";
import { useState } from "react";
import { INITIAL_PROJECT_TASKS, PROJECT_MEMBERS, PROJECT_STATUSES } from "./data";

export default function ProjectCardBasicDemo() {
  const [tasks, setTasks] = useState<ProjectTask[]>(INITIAL_PROJECT_TASKS);
  const [status, setStatus] = useState("on-track");
  const [opened, setOpened] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[340px] gap-2">
      <ProjectCard
        title="Agent 推理控制台 v2.4"
        tasks={tasks}
        onTasksChange={setTasks}
        status={status}
        statuses={PROJECT_STATUSES}
        onStatusChange={setStatus}
        due="12 月 28 日"
        members={PROJECT_MEMBERS}
        trigger="hover"
        action={{
          label: "打开看板",
          onClick: () => setOpened("已打开项目看板：Agent 推理控制台 v2.4"),
        }}
        surface="clean"
      />
      {opened && <p className="m-0 text-xs text-muted-foreground">{opened}</p>}
    </div>
  );
}
