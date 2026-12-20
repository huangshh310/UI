"use client";

import { AiChatThread } from "@matt-ui/ui";
import { adaptConversation, RAW_CONVERSATION_RESPONSE } from "./data";

export default function AiChatThreadAdapterDemo() {
  return (
    <AiChatThread
      className="max-w-2xl"
      data={RAW_CONVERSATION_RESPONSE}
      adapter={adaptConversation}
      showTimestamps
      onSend={() => {}}
      labels={{
        messages: "Conversation messages",
        placeholder: "Ask a follow-up question...",
        send: "Send",
        citations: "Sources",
        openSource: (label) => `Open ${label}`,
        copy: "Copy reply",
        copied: "Copied",
        voteUp: "Helpful",
        voteDown: "Needs work",
      }}
    />
  );
}
