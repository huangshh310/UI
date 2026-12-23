"use client";

import { AgentActivityScreen } from "@matt-ui/screens";
import { AGENT_ACTIVITY_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentActivityScreenBasicDemo() {
  return (
    <AgentActivityScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_ACTIVITY_SAMPLE_DATA}
      onUndoActivity={noop}
      onAppFilterChange={noop}
      onApprovalModeChange={noop}
    />
  );
}
