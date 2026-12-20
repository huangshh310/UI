"use client";

import { AiStackTrace } from "@matt-ui/ui";
import { useState } from "react";
import { SAMPLE_STACK_TRACE } from "./data";

export default function AiStackTraceBasicDemo() {
  const [fixNote, setFixNote] = useState<string | null>(null);

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex justify-end">
        <div className="max-w-[82%] rounded-[20px] rounded-br-[6px] bg-secondary/85 px-4 py-2.5 text-[13.5px] text-foreground dark:bg-white/[0.09]">
          /api/users 今天早上开始返回 500，能帮忙看下吗？
        </div>
      </div>

      <p className="m-0 text-[14px] leading-relaxed text-foreground/90">
        已复现接口请求并定位到上游账号服务连接被拒绝，完整堆栈与出错代码行如下：
      </p>

      <AiStackTrace
        data={SAMPLE_STACK_TRACE}
        onAskFix={({ name, message }) =>
          setFixNote(
            `已发起自动修复：${name} (${message}) — 将检查 ACCOUNTS_URL 8787 端口监听并补充降级重试`,
          )
        }
      />

      {fixNote ? (
        <p className="m-0 rounded-xl border border-solid border-border/85 bg-muted/45 px-3.5 py-2.5 text-xs text-foreground dark:border-white/10 dark:bg-white/[0.04]">
          {fixNote}
        </p>
      ) : null}
    </div>
  );
}
