"use client";

import { AgentRunScreen } from "@matt-ui/screens";
import { AGENT_RUN_SAMPLE_DATA, AGENT_RUN_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function AgentRunScreenBasicDemo() {
  return (
    <AgentRunScreen
      data={AGENT_RUN_SAMPLE_DATA}
      shell="inset"
      shellData={AGENT_RUN_SHELL_DATA}
      onPause={noop}
      onResume={noop}
      onCancel={noop}
      onRerun={noop}
      onToggleToolCall={noop}
      onApprove={noop}
      onReject={noop}
      onCopyDraft={noop}
      onAcceptDraft={noop}
    />
  );
}
