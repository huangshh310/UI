"use client";

import { AgentUsageScreen } from "@matt-ui/screens";
import { AGENT_USAGE_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentUsageScreenBasicDemo() {
  return (
    <AgentUsageScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_USAGE_SAMPLE_DATA}
      onBreakdownTabChange={noop}
      onUpdateBudget={noop}
      onSelectAllocation={noop}
    />
  );
}
