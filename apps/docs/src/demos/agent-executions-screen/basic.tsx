"use client";

import { AgentExecutionsScreen } from "@matt-ui/screens";
import { AGENT_EXECUTIONS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentExecutionsScreenBasicDemo() {
  return (
    <AgentExecutionsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_EXECUTIONS_SAMPLE_DATA}
      defaultSelectedRunId="exec-402"
      onStatusFilterChange={noop}
      onSelectRun={noop}
      onApproveRun={noop}
      onRetryRun={noop}
      onFollowRun={noop}
    />
  );
}
