"use client";

import { ToolCallLens } from "@matt-ui/motion";
import { TOOL_CALL_LENS_DATASETS } from "./data";

export default function ToolCallLensClassicDemo() {
  return (
    <div className="flex w-full items-center justify-center p-2">
      <ToolCallLens data={TOOL_CALL_LENS_DATASETS["7d"]} surface="classic" />
    </div>
  );
}
