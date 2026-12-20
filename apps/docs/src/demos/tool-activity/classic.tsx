"use client";

import { ToolActivity } from "@matt-ui/motion";
import { WORKSPACE_ACTIVITY } from "./data";

export default function ToolActivityClassic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <ToolActivity
        data={WORKSPACE_ACTIVITY}
        defaultSelected={{ toolId: "sql", dayIndex: 3 }}
        surface="classic"
        title="Classic 活跃度托盘"
        unit="次"
      />
    </div>
  );
}
