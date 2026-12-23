"use client";

import { AgentInvestigationScreen } from "@matt-ui/screens";
import { AGENT_INVESTIGATION_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentInvestigationScreenBasicDemo() {
  return (
    <AgentInvestigationScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_INVESTIGATION_SAMPLE_DATA}
      onSelectStep={noop}
      onApproveFix={noop}
      onRejectFix={noop}
    />
  );
}
