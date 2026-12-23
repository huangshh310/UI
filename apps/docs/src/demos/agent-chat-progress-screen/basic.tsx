"use client";

import { AgentChatProgressScreen } from "@matt-ui/screens";
import { AGENT_CHAT_PROGRESS_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentChatProgressScreenBasicDemo() {
  return (
    <AgentChatProgressScreen
      data={AGENT_CHAT_PROGRESS_SAMPLE_DATA}
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      onSelectStep={noop}
      onSelectArtifact={noop}
      onOpenArtifactLink={noop}
      onSelectContextSource={noop}
      onSendMessage={noop}
      onStopRun={noop}
    />
  );
}
