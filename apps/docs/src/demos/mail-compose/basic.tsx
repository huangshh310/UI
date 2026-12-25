"use client";

import { MailCompose, type MailComposeData, type MailModel } from "@matt-ui/motion";
import { useCallback, useState } from "react";
import { MAIL_BASIC_DATA } from "./data";

export default function MailComposeBasicDemo() {
  const [writing, setWriting] = useState(false);
  const [draftKey, setDraftKey] = useState(0);
  const [data, setData] = useState<MailComposeData>(MAIL_BASIC_DATA);

  const handleDraft = useCallback((model?: MailModel) => {
    setData((prev) => ({
      ...MAIL_BASIC_DATA,
      to: prev.to,
      modelId: model?.id ?? prev.modelId,
      activityText: model ? `正由 ${model.label} 重新拟稿…` : "正在撰写邮件…",
    }));
    setDraftKey((k) => k + 1);
    setWriting(true);
  }, []);

  return (
    <div className="flex min-h-[340px] w-full items-center justify-center px-4 py-8">
      <MailCompose
        key={draftKey}
        data={data}
        writing={writing}
        onWritten={() => setWriting(false)}
        onRecipientsChange={(to) => setData((prev) => ({ ...prev, to }))}
        onModelChange={(model) => setData((prev) => ({ ...prev, modelId: model.id }))}
        onDraft={handleDraft}
      />
    </div>
  );
}
