"use client";

import { MissionControl } from "@matt-ui/motion";
import { MISSION_CONTROL_BASE_NOW, MISSION_CONTROL_SAMPLE_DATA } from "./data";

export default function MissionControlClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[980px]">
      <MissionControl
        surface="classic"
        data={MISSION_CONTROL_SAMPLE_DATA}
        now={MISSION_CONTROL_BASE_NOW}
        label="多智能体总控台（Classic 风格）"
      />
    </div>
  );
}
