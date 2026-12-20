"use client";

import { ToolCallCard, ToolCallGroup } from "@matt-ui/motion";
import { FileText, Search, ShieldAlert } from "lucide-react";
import { useState } from "react";
import { READ_FILE_CALL, SEARCH_CALL, VERIFY_CALL_FAILED, VERIFY_CALL_RETRIED } from "./data";

export default function ToolCallCardBasic() {
  const [retried, setRetried] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[29rem] flex-col gap-3">
      <div className="self-end rounded-2xl rounded-br-md bg-muted/85 px-3.5 py-2 text-xs leading-5 text-foreground">
        排查 OAuth2 刷新令牌轮换异常，并核验线上鉴权端点状态。
      </div>
      <ToolCallGroup
        defaultOpen
        duration={1840}
        labels={{ title: (count) => `已执行 ${count} 项工具调用` }}
      >
        <ToolCallCard data={SEARCH_CALL} defaultOpen icon={<Search size={13} />} />
        <ToolCallCard data={READ_FILE_CALL} icon={<FileText size={13} />} />
        <ToolCallCard
          data={retried ? VERIFY_CALL_RETRIED : VERIFY_CALL_FAILED}
          icon={<ShieldAlert size={13} />}
          onRetryCall={() => setRetried(true)}
          openOnError
        />
      </ToolCallGroup>
    </div>
  );
}
