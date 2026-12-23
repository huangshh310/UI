"use client";

import { MailInboxScreen } from "@matt-ui/screens";
import { MAIL_INBOX_SAMPLE_DATA, MAIL_INBOX_SHELL_DATA } from "./data";

const noop = () => undefined;

export default function MailInboxScreenBasicDemo() {
  return (
    <MailInboxScreen
      shell="inset"
      shellData={MAIL_INBOX_SHELL_DATA}
      data={MAIL_INBOX_SAMPLE_DATA}
      defaultSelectedMailId="mail-demo-reschedule"
      onSelectMail={noop}
      onSendReply={noop}
      onArchiveMail={noop}
      onMarkRead={noop}
    />
  );
}
