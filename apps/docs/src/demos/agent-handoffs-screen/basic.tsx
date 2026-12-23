"use client";

import { AgentHandoffsScreen } from "@matt-ui/screens";
import { AGENT_HANDOFFS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentHandoffsScreenBasicDemo() {
  return (
    <AgentHandoffsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_HANDOFFS_SAMPLE_DATA}
      onSelectHandoff={noop}
      onApproveHandoff={noop}
      onRejectHandoff={noop}
    />
  );
}
