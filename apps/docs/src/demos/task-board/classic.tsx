"use client";

import { TaskBoard } from "@matt-ui/motion";
import { TASK_BOARD_SAMPLE_DATA } from "./data";

export default function TaskBoardClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <TaskBoard variant="classic" data={TASK_BOARD_SAMPLE_DATA} />
    </div>
  );
}
