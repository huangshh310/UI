"use client";

import { Kanban } from "@matt-ui/ui";
import { OUTLINED_COLUMNS, OUTLINED_TASKS } from "./data";

export default function KanbanOutlinedDemo() {
  return (
    <div className="w-full max-w-4xl">
      <Kanban
        defaultData={{ columns: OUTLINED_COLUMNS, items: OUTLINED_TASKS }}
        badgeStyle="outline"
        showPlaceholder={false}
      />
    </div>
  );
}
