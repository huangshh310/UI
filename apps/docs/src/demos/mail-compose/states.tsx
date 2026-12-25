"use client";

import { MailCompose } from "@matt-ui/motion";
import { Button } from "@matt-ui/ui";
import type { DataStatus } from "@matt-ui/ui/data-state";
import { useState } from "react";
import { MAIL_BASIC_DATA } from "./data";

const STATUS_OPTIONS: readonly { id: DataStatus; label: string }[] = [
  { id: "success", label: "正常" },
  { id: "loading", label: "加载中" },
  { id: "empty", label: "空态" },
  { id: "error", label: "加载失败" },
];

export default function MailComposeStatesDemo() {
  const [status, setStatus] = useState<DataStatus>("success");

  return (
    <div className="mx-auto flex w-full max-w-[600px] flex-col items-center gap-4 p-2">
      <div className="flex flex-wrap justify-center gap-2">
        {STATUS_OPTIONS.map((item) => (
          <Button
            key={item.id}
            size="sm"
            variant={status === item.id ? "primary" : "outline"}
            onClick={() => setStatus(item.id)}
          >
            {item.label}
          </Button>
        ))}
      </div>
      <MailCompose
        data={status === "empty" ? undefined : MAIL_BASIC_DATA}
        status={status}
        error={status === "error" ? "草稿服务暂时不可用，请点击重试重新拉取邮件内容。" : undefined}
        onRetry={() => setStatus("success")}
      />
    </div>
  );
}
