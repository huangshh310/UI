"use client";

import { AgentInboxBoardScreen } from "@matt-ui/screens";
import { AGENT_INBOX_BOARD_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentInboxBoardScreenBasicDemo() {
  return (
    <AgentInboxBoardScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENT_INBOX_BOARD_SAMPLE_DATA}
      onSelectTask={noop}
      onApproveTask={noop}
      onRetryTask={noop}
      onOpenTask={noop}
    />
  );
}
