"use client";

import { AgentChatScreen } from "@matt-ui/screens";
import { AGENT_CHAT_SAMPLE_DATA, AGENT_CHAT_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function AgentChatScreenBasicDemo() {
  return (
    <AgentChatScreen
      shell="inset"
      shellData={AGENT_CHAT_SHELL_DATA}
      data={AGENT_CHAT_SAMPLE_DATA}
      onSendMessage={noop}
      onSelectAgent={noop}
      onBriefChange={noop}
      onSubmitBrief={noop}
      onResetBrief={noop}
    />
  );
}
