"use client";

import { AiWorkspaceBlock } from "@matt-ui/ui";
import { CONVERSATION_RESPONSE, toThreads } from "./data";

export default function AiWorkspaceBlockAdapterDemo() {
  return (
    <AiWorkspaceBlock
      className="w-full"
      data={CONVERSATION_RESPONSE}
      adapter={toThreads}
      onSend={() => {}}
      labels={{
        title: "Assistant",
        newThread: "New chat",
        threadList: "Conversations",
        messageCount: (count) => `${count} messages`,
        user: "You",
        assistant: "Assistant",
        emptyThread: "No messages yet",
        placeholder: "Ask anything…",
        composer: "Message the assistant",
      }}
    />
  );
}
