"use client";

import { KanbanBoardScreen } from "@matt-ui/ui";
import { useState } from "react";
import { APP_SHELL_SAMPLE_DATA, KANBAN_BOARD_SAMPLE_DATA } from "./data";

export default function KanbanBoardScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <KanbanBoardScreen
        shell="inset"
        shellData={APP_SHELL_SAMPLE_DATA}
        data={KANBAN_BOARD_SAMPLE_DATA}
        onViewModeChange={(mode) =>
          setLastEvent(`已切换至${mode === "board" ? "看板" : "列表"}视图`)
        }
        onPriorityFilterChange={(priority) => setLastEvent(`已筛选优先级：${priority}`)}
        onSelectIssue={(id) => setLastEvent(`已打开任务详情：${id}`)}
        onMoveIssue={(payload) =>
          setLastEvent(
            `已移动任务 ${payload.issue.key}：${payload.fromColumnId} -> ${payload.toColumnId}`,
          )
        }
        onCreateIssue={(issue) => setLastEvent(`已新建任务：${issue.key} ${issue.title}`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
