"use client";

import { AgentTasksScreen } from "@matt-ui/screens";
import { AGENT_TASKS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentTasksScreenBasicDemo() {
  return (
    <AgentTasksScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_TASKS_SAMPLE_DATA}
      onSelectTask={noop}
      onOpenArtifact={noop}
    />
  );
}
