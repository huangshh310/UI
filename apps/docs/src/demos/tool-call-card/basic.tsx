"use client";

import { ToolCallCard, ToolCallGroup } from "@matt-ui/motion";
import { FileText, Search, ShieldAlert } from "lucide-react";
import { useState } from "react";

export function ToolCallCardBasic() {
  const [retried, setRetried] = useState(false);

  return (
    <div className="mx-auto flex w-full max-w-[29rem] flex-col gap-3">
      <div className="self-end rounded-2xl rounded-br-md bg-muted/85 px-3.5 py-2 text-xs leading-5 text-foreground">
        排查 OAuth2 刷新令牌轮换异常，并核验线上鉴权端点状态。
      </div>
      <ToolCallGroup defaultOpen duration={1840} label="已执行 3 项工具调用">
        <ToolCallCard
          args={{ query: "OAuth2 PKCE 刷新令牌轮换", topK: 5 }}
          defaultOpen
          duration={420}
          icon={<Search size={13} />}
          name="search_knowledge_base"
          result={{ matched: 5, topScore: 0.94 }}
          status="success"
          summary="命中 5 篇文档"
        />
        <ToolCallCard
          args={{ path: "src/auth/token-store.ts" }}
          duration={260}
          icon={<FileText size={13} />}
          name="read_file"
          result={{ lines: 148, encoding: "utf-8" }}
          status="success"
          summary="148 行"
        />
        <ToolCallCard
          args={{ endpoint: "https://api.example.com/v2/tokens/verify" }}
          duration={1160}
          error={retried ? undefined : "HTTP 503: 上游鉴权网关暂时不可用"}
          icon={<ShieldAlert size={13} />}
          name="verify_token_endpoint"
          onRetry={() => setRetried(true)}
          openOnError
          result={retried ? { ok: true, latencyMs: 184 } : undefined}
          status={retried ? "success" : "error"}
          summary={retried ? "重试成功" : "503 超时"}
        />
      </ToolCallGroup>
    </div>
  );
}
