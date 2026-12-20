"use client";

/**
 * 示例：EmailDraft 直接接收后端原始草稿结构，经 adapter 转换；
 * 同时演示英文 labels、受控正文与按收件人发送。
 */
import { EmailDraft } from "@matt-ui/ui";
import { useState } from "react";
import { DRAFT_API_RESPONSE, toEmailDraft } from "./data";

export default function EmailDraftAdapterDemo() {
  const [body, setBody] = useState(DRAFT_API_RESPONSE.mail.text);

  return (
    <EmailDraft
      className="max-w-xl"
      data={DRAFT_API_RESPONSE}
      adapter={toEmailDraft}
      body={body}
      onBodyChange={setBody}
      onSend={() => {}}
      onDiscard={() => {}}
      labels={{
        region: "Email draft",
        subject: (subject) => `Subject: ${subject}`,
        recipient: "To",
        removeAttachment: (name) => `Remove ${name}`,
        attachmentRemoved: "Removed",
        undo: "Undo",
        toneGroup: "Tone",
        pending: "Awaiting review",
        discard: "Discard",
        send: "Send email",
        sending: "Sending…",
        sent: (name) => (name ? `Sent to ${name}` : "Email sent"),
        discarded: "Draft discarded",
        body: "Email body",
      }}
    />
  );
}
