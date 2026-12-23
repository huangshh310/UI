"use client";

import { AgentsRoadmapScreen } from "@matt-ui/screens";
import { AGENTS_ROADMAP_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentsRoadmapScreenBasicDemo() {
  return (
    <AgentsRoadmapScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENTS_ROADMAP_SAMPLE_DATA}
      defaultSelectedTaskId="rm-canary-25"
      onStatusFilterChange={noop}
      onAgentFilterChange={noop}
      onSelectTask={noop}
      onUnblockTask={noop}
    />
  );
}
