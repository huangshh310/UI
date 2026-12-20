"use client";

import { ToolAccessMap } from "@matt-ui/motion";
import { TOOL_ACCESS_CLASSIC_DATA } from "./data";

export default function ToolAccessMapClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <ToolAccessMap
        data={TOOL_ACCESS_CLASSIC_DATA}
        surface="classic"
        title="Classic 授权检查面板"
      />
    </div>
  );
}
