"use client";

import { AgentOrchestrationScreen } from "@matt-ui/screens";
import { AGENT_ORCHESTRATION_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentOrchestrationScreenBasicDemo() {
  return (
    <AgentOrchestrationScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_ORCHESTRATION_SAMPLE_DATA}
      onToggleRun={noop}
      onSelectAgent={noop}
      onSelectTrace={noop}
    />
  );
}
