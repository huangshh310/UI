"use client";

import { AgentChatRailScreen } from "@matt-ui/screens";
import { AGENT_CHAT_RAIL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AgentChatRailScreenBasicDemo() {
  return (
    <AgentChatRailScreen
      data={AGENT_CHAT_RAIL_SAMPLE_DATA}
      onRailChange={noop}
      onProjectChange={noop}
      onSelectSession={noop}
      onNewSession={noop}
      onTogglePinSession={noop}
      onSelectSource={noop}
      onOpenSourceLink={noop}
      onSendMessage={noop}
    />
  );
}
