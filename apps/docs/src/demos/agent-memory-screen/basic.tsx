"use client";

import { AgentMemoryScreen } from "@matt-ui/screens";
import { AGENT_MEMORY_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentMemoryScreenBasicDemo() {
  return (
    <AgentMemoryScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_MEMORY_SAMPLE_DATA}
      onApproveMemory={noop}
      onDismissMemory={noop}
      onAddMemory={noop}
      onDeleteMemory={noop}
    />
  );
}
