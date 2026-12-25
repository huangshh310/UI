"use client";

import { MailCompose, type MailComposeData } from "@matt-ui/motion";
import { useState } from "react";
import { MAIL_CLASSIC_DATA } from "./data";

export default function MailComposeClassicDemo() {
  const [writing, setWriting] = useState(false);
  const [data, setData] = useState<MailComposeData>(MAIL_CLASSIC_DATA);

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col items-center gap-3 p-4">
      <MailCompose
        data={data}
        surface="classic"
        writing={writing}
        onWritten={() => setWriting(false)}
        onRecipientsChange={(to) => setData((prev) => ({ ...prev, to }))}
        onPrompt={(prompt, model) => {
          setData((prev) => ({
            ...prev,
            activityText: `${model?.label ?? "写作模型"} 正在按「${prompt}」改写…`,
            subject: `${prev.subject.replace(/（.*）$/, "")}（已按指令润色）`,
          }));
          setWriting(true);
        }}
      />
    </div>
  );
}
