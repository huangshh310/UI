"use client";

import { AgentWorkloadScreen } from "@matt-ui/screens";
import { AGENT_WORKLOAD_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentWorkloadScreenBasicDemo() {
  return (
    <AgentWorkloadScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_WORKLOAD_SAMPLE_DATA}
      onSelectSlot={noop}
      onAdjustLimit={noop}
    />
  );
}
