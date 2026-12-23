"use client";

import { AgentRunDetailScreen } from "@matt-ui/screens";
import { AGENT_RUN_DETAIL_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentRunDetailScreenBasicDemo() {
  return (
    <AgentRunDetailScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_RUN_DETAIL_SAMPLE_DATA}
      onSelectSpan={noop}
      onRetrySpan={noop}
    />
  );
}
