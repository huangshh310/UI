"use client";

import { DelegateBoard } from "@matt-ui/motion";
import { useState } from "react";
import { DELEGATE_AGENTS, DELEGATE_TASKS } from "./data";

export default function DelegateBoardBasic() {
  const [tasks, setTasks] = useState(DELEGATE_TASKS);

  return (
    <DelegateBoard
      data={{ agents: DELEGATE_AGENTS, tasks }}
      formatValue={(v) => `¥${v.toFixed(2)}`}
      onAssign={(taskId, agentId) =>
        setTasks((prev) => prev.map((task) => (task.id === taskId ? { ...task, agentId } : task)))
      }
    />
  );
}
