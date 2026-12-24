"use client";

import { MissionTimeline } from "@matt-ui/motion";
import { MISSION_TIMELINE_SAMPLE_DATA } from "./data";

export default function MissionTimelineBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[980px]">
      <MissionTimeline data={MISSION_TIMELINE_SAMPLE_DATA} />
    </div>
  );
}
