"use client";

import { AgentToolCallsScreen } from "@matt-ui/screens";
import { AGENT_TOOL_CALLS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentToolCallsScreenBasicDemo() {
  return (
    <AgentToolCallsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_TOOL_CALLS_SAMPLE_DATA}
      onToggleTool={noop}
      onResolveFailure={noop}
      onSelectCall={noop}
    />
  );
}
