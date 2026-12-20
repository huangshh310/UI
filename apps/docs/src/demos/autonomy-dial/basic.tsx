"use client";

import { AutonomyDial, type AutonomyLevel } from "@matt-ui/motion";
import { useState } from "react";
import { SALES_ACTIONS } from "./data";

export default function AutonomyDialBasic() {
  const [level, setLevel] = useState<AutonomyLevel>(1);
  const [pinned, setPinned] = useState<string[]>(["spend"]);

  return (
    <div className="flex w-full justify-center py-2">
      <AutonomyDial
        title="销售助手"
        subtitle="可在不询问的情况下执行的操作"
        data={SALES_ACTIONS}
        level={level}
        onLevelChange={setLevel}
        pinned={pinned}
        onPinnedChange={setPinned}
      />
    </div>
  );
}
