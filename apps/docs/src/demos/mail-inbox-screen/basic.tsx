"use client";

import { MailInboxScreen } from "@matt-ui/ui";
import { useState } from "react";
import { MAIL_INBOX_SAMPLE_DATA, MAIL_INBOX_SHELL_DATA } from "./data";

export default function MailInboxScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <MailInboxScreen
        shell="inset"
        shellData={MAIL_INBOX_SHELL_DATA}
        data={MAIL_INBOX_SAMPLE_DATA}
        defaultSelectedMailId="mail-demo-reschedule"
        onSelectMail={(mail) => setLastEvent(mail ? `阅读邮件：${mail.subject}` : "已清空选中邮件")}
        onSendReply={(mail, body) =>
          setLastEvent(`已回复 ${mail.senderName}（${body.length} 字）：${mail.subject}`)
        }
        onArchiveMail={(mail) => setLastEvent(`已归档邮件：${mail.subject}`)}
        onMarkRead={(mail, read) =>
          setLastEvent(`已将「${mail.subject}」标记为${read ? "已读" : "未读"}`)
        }
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
