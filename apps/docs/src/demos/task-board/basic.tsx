"use client";

import { TaskBoard } from "@matt-ui/motion";
import { TASK_BOARD_SAMPLE_DATA } from "./data";

export default function TaskBoardBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <TaskBoard data={TASK_BOARD_SAMPLE_DATA} />
    </div>
  );
}
