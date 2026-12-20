"use client";

import { WorkflowRunTimeline } from "@matt-ui/motion";
import { TIMELINE_CLASSIC_DATA } from "./data";

export default function WorkflowRunTimelineClassic() {
  return (
    <div className="mx-auto w-full max-w-[44rem]">
      <WorkflowRunTimeline
        data={TIMELINE_CLASSIC_DATA}
        surface="classic"
        title="运维自动化轨道图"
      />
    </div>
  );
}
