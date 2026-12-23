"use client";

import { AgentThreadScreen } from "@matt-ui/screens";
import { AGENT_THREAD_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentThreadScreenBasicDemo() {
  return (
    <AgentThreadScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_THREAD_SAMPLE_DATA}
      onReconnect={noop}
      onResolveDecision={noop}
      onSendMessage={noop}
    />
  );
}
