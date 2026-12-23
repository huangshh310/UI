"use client";

import { KanbanBoardScreen } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA, KANBAN_BOARD_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function KanbanBoardScreenBasicDemo() {
  return (
    <KanbanBoardScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={KANBAN_BOARD_SAMPLE_DATA}
      onViewModeChange={noop}
      onPriorityFilterChange={noop}
      onSelectIssue={noop}
      onMoveIssue={noop}
      onCreateIssue={noop}
    />
  );
}
