"use client";

import { AiChatAgentsScreen } from "@matt-ui/screens";
import { AGENTS_SCREEN_SAMPLE_DATA, APP_SHELL_SAMPLE_DATA } from "./data";

const noop = () => undefined;

export default function AiChatAgentsScreenBasicDemo() {
  return (
    <AiChatAgentsScreen
      shell="inset"
      shellData={APP_SHELL_SAMPLE_DATA}
      data={AGENTS_SCREEN_SAMPLE_DATA}
      onSelectNode={noop}
      onSelectBlocker={noop}
      onResolveBlocker={noop}
      onStatusFilterChange={noop}
      onSendMessage={noop}
    />
  );
}
