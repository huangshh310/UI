"use client";

import { MissionTimeline } from "@matt-ui/motion";
import { MISSION_TIMELINE_SAMPLE_DATA } from "./data";

export default function MissionTimelineClassicDemo() {
  return (
    <div className="mx-auto w-full max-w-[980px]">
      <MissionTimeline surface="classic" data={MISSION_TIMELINE_SAMPLE_DATA} />
    </div>
  );
}
