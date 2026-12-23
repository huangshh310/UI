"use client";

import { AgentInboxScreen } from "@matt-ui/screens";
import { AGENT_INBOX_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentInboxScreenBasicDemo() {
  return (
    <AgentInboxScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_INBOX_SAMPLE_DATA}
      onSubmitDecision={noop}
      onSkipItem={noop}
      onResetQueue={noop}
    />
  );
}
