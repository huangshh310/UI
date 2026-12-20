"use client";

import { CommentThread, type CommentThreadMessage } from "@matt-ui/ui";
import { useState } from "react";
import { DISCUSSION, ME } from "./data";

/** 切换当前用户的表情回应：计数随之增减 */
const toggleReaction = (
  messages: CommentThreadMessage[],
  messageId: string,
  emoji: string,
  active: boolean,
) =>
  messages.map((message) =>
    message.id !== messageId
      ? message
      : {
          ...message,
          reactions: message.reactions?.map((reaction) =>
            reaction.emoji === emoji
              ? { ...reaction, mine: active, count: reaction.count + (active ? 1 : -1) }
              : reaction,
          ),
        },
  );

export default function CommentThreadCollaborationDemo() {
  const [messages, setMessages] = useState<CommentThreadMessage[]>(DISCUSSION);
  const [resolved, setResolved] = useState(false);

  return (
    <CommentThread
      className="max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0"
      title="定价页文案"
      data={messages}
      resolved={resolved}
      onResolveChange={setResolved}
      labels={{ replyPlaceholder: () => (resolved ? "补充一条评论…" : "参与讨论…") }}
      onReact={(messageId, emoji, active) =>
        setMessages((previous) => toggleReaction(previous, messageId, emoji, active))
      }
      onReply={(body, quote) =>
        setMessages((previous) => [
          ...previous,
          {
            id: `me-${Date.now()}`,
            author: ME,
            createdAt: Date.now(),
            body,
            quote: quote ?? undefined,
          },
        ])
      }
    />
  );
}
