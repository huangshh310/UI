"use client";

import { WritingAssistant } from "@matt-ui/motion";
import { EDITOR_THREAD_RESPONSE, toWritingAssistantData } from "./data";

export default function WritingAssistantAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[26rem]">
      <WritingAssistant
        name="Writing Copilot"
        tagline="Embedded draft assistant"
        data={EDITOR_THREAD_RESPONSE}
        adapter={toWritingAssistantData}
        placeholder="Ask to rewrite or summarize..."
        labels={{
          inputAria: "Writing prompt",
          send: "Send",
          reset: "New thread",
          writing: "Drafting...",
        }}
        onSend={() => {}}
        onReset={() => {}}
      />
    </div>
  );
}
