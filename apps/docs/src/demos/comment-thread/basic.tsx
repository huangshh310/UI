"use client";

import { CommentThread, type CommentThreadMessage } from "@matt-ui/ui";
import { useState } from "react";
import { askAssistant, ATLAS, EDIT_THREAD, ME } from "./data";

export default function CommentThreadBasicDemo() {
  const [messages, setMessages] = useState<CommentThreadMessage[]>(EDIT_THREAD);
  const [closed, setClosed] = useState(false);

  return (
    <div className="grid w-full min-w-0 max-w-[420px] place-items-center max-sm:-mx-4 max-sm:w-[calc(100%+2rem)] max-sm:shrink-0">
      <div hidden={closed} className="w-full min-w-0">
        <CommentThread
          data={messages}
          assistant={ATLAS}
          labels={{ replyPlaceholder: () => "回复或问 @Atlas…" }}
          onReply={async (body, quote) => {
            const mine: CommentThreadMessage = {
              id: `me-${Date.now()}`,
              author: ME,
              createdAt: Date.now(),
              body,
              quote: quote ?? undefined,
            };
            setMessages((previous) => [...previous, mine]);
            const answer = await askAssistant(body);
            setMessages((previous) => [...previous, answer]);
          }}
          onClose={() => setClosed(true)}
        />
      </div>
      {closed && (
        <button
          type="button"
          onClick={() => setClosed(false)}
          className="cursor-pointer rounded-md bg-card px-4 py-3 text-sm text-foreground shadow-sm ring-1 ring-border hover:bg-secondary focus-visible:outline-2 focus-visible:outline-solid focus-visible:outline-ring"
        >
          重新打开评论
        </button>
      )}
    </div>
  );
}
