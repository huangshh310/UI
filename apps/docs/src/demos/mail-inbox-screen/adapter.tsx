"use client";

import { MailInboxScreen, type MailInboxScreenData } from "@matt-ui/screens";
import { RAW_MAILBOX_SNAPSHOT, type RawMailboxSnapshot } from "./data";

const adaptMailbox = (raw: RawMailboxSnapshot): MailInboxScreenData => ({
  title: raw.inboxTitle,
  agentSummary: raw.summaryText,
  messages: raw.envelopes.map((env) => ({
    id: env.id,
    group: env.category,
    senderName: env.from,
    senderEmail: env.email,
    subject: env.subject,
    snippet: env.preview,
    body: env.content,
    receivedAt: env.at,
    unread: env.isNew,
    draftReply: env.aiDraft,
    triageReason: env.reason,
  })),
});

export default function MailInboxScreenAdapterDemo() {
  return (
    <MailInboxScreen
      data={RAW_MAILBOX_SNAPSHOT}
      adapter={adaptMailbox}
      labels={{
        sendReplyAction: "立即回复客户",
        archiveAction: "归档会话",
      }}
    />
  );
}
