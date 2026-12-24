"use client";

import { AgentOverview } from "@matt-ui/motion";
import { AGENT_OVERVIEW_SAMPLE_DATA } from "./data";

export default function AgentOverviewBasicDemo() {
  return (
    <div className="mx-auto w-full max-w-[980px]">
      <AgentOverview
        data={AGENT_OVERVIEW_SAMPLE_DATA}
        liveSimulation
        label="智能体运行概览（默认预览）"
      />
    </div>
  );
}
