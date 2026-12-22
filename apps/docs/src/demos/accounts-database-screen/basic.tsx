"use client";

import { AccountsDatabaseScreen } from "@matt-ui/ui";
import { useState } from "react";
import { ACCOUNTS_DATABASE_SAMPLE_DATA, ACCOUNTS_DATABASE_SHELL_DATA } from "./data";

export default function AccountsDatabaseScreenBasicDemo() {
  const [lastEvent, setLastEvent] = useState("");

  return (
    <div className="flex w-full flex-col gap-2">
      <AccountsDatabaseScreen
        shell="inset"
        shellData={ACCOUNTS_DATABASE_SHELL_DATA}
        data={ACCOUNTS_DATABASE_SAMPLE_DATA}
        defaultSelectedAccountId="acc-polaris"
        onSelectAccount={(account) =>
          setLastEvent(account ? `查看企业档案：${account.name}` : "已关闭企业档案详情")
        }
        onSaveAccount={(account, saved) =>
          setLastEvent(`${saved ? "已收藏企业" : "已取消收藏"}：${account.name}`)
        }
        onFollowUpAccount={(account) => setLastEvent(`已为 ${account.name} 创建研究跟进任务`)}
      />
      {lastEvent && (
        <output className="font-mono text-xs text-muted-foreground">{lastEvent}</output>
      )}
    </div>
  );
}
