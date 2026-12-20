"use client";

import { AgentRoadmap } from "@matt-ui/ui";
import { useState } from "react";
import { ROADMAP_LANES } from "./data";

export default function AgentRoadmapBasic() {
  const [tasks, setTasks] = useState(ROADMAP_LANES);
  return (
    <AgentRoadmap
      className="mx-auto max-w-[804px]"
      title=""
      data={tasks}
      from="2025-12-01"
      to="2026-11-09"
      today="2026-06-09"
      onAction={(lane) =>
        setTasks((current) =>
          current.map((item) =>
            item.id === lane.id
              ? { ...item, needs: undefined, status: "依赖升级已批准，继续审查", working: true }
              : item,
          ),
        )
      }
    />
  );
}
