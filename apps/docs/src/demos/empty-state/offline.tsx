"use client";

import { Button, EmptyState } from "@matt-ui/ui";
import { Lock, RefreshCw, WifiOff } from "lucide-react";
import { useState } from "react";

export default function EmptyStateOfflineDemo() {
  const [retries, setRetries] = useState(0);

  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-4 sm:grid-cols-2">
      <EmptyState
        variant="card"
        compact
        icon={<WifiOff className="size-4" aria-hidden="true" />}
        title="边缘节点暂时离线"
        description={
          retries > 0 ? `已尝试重连 ${retries} 次，请稍候。` : "检查网络后点击重试恢复同步。"
        }
        action={
          <Button size="sm" variant="outline" onClick={() => setRetries((n) => n + 1)}>
            <RefreshCw className="size-3.5" aria-hidden="true" />
            <span>重新连接</span>
          </Button>
        }
      />
      <EmptyState
        variant="card"
        compact
        icon={<Lock className="size-4" aria-hidden="true" />}
        title="该驻留档案仅限协作者"
        description="联系工坊负责人开通只读权限后即可查看完整釉料配方。"
        action={
          <Button size="sm" variant="signal">
            申请访问权限
          </Button>
        }
      />
    </div>
  );
}
