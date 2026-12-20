"use client";

import { ProjectCard, type ProjectTask } from "@matt-ui/motion";
import { useState } from "react";
import { INITIAL_PROJECT_TASKS, PROJECT_MEMBERS, PROJECT_STATUSES } from "./data";

export default function ProjectCardBasicDemo() {
  const [tasks, setTasks] = useState<ProjectTask[]>(INITIAL_PROJECT_TASKS);
  const [projectStatus, setProjectStatus] = useState("on-track");
  const [opened, setOpened] = useState("");

  return (
    <div className="mx-auto grid w-full max-w-[340px] gap-2">
      <ProjectCard
        data={{
          title: "Agent 推理控制台 v2.4",
          tasks,
          status: projectStatus,
          due: "12 月 28 日",
          members: PROJECT_MEMBERS,
        }}
        projectStatus={projectStatus}
        statuses={PROJECT_STATUSES}
        onTasksChange={setTasks}
        onProjectStatusChange={setProjectStatus}
        trigger="hover"
        labels={{ openAction: "打开看板" }}
        onOpenProject={(project) => setOpened(`已打开项目看板：${project.title}`)}
        surface="clean"
      />
      {opened && <p className="m-0 text-xs text-muted-foreground">{opened}</p>}
    </div>
  );
}
