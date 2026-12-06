"use client";

import { AiSubagents, type AiSubagentItem } from "@matt-ui/ui";
import { useState } from "react";

const COMPLETED_ITEMS: AiSubagentItem[] = [
  {
    id: "sub-1",
    role: "Explore",
    task: "追踪会话创建链路",
    activity: "已确认 Cookie 写入与 TTL 策略",
    status: "completed",
    model: "Haiku 4.5",
    toolUses: 4,
    duration: "1.8s",
    summary: "会话默认有效期 7 天，但刷新接口未同步续期 SameSite Cookie。",
  },
  {
    id: "sub-2",
    role: "Explore",
    task: "映射令牌刷新流程",
    activity: "定位到并发 401 竞态刷新",
    status: "completed",
    model: "Haiku 4.5",
    toolUses: 3,
    duration: "1.4s",
    summary: "多请求同时触发 /auth/refresh 时旧 Token 立即失效导致随机登出。",
  },
  {
    id: "sub-3",
    role: "General",
    task: "排查近期鉴权变更",
    activity: "已核对最近 10 次提交记录",
    status: "completed",
    model: "Sonnet 4.5",
    toolUses: 2,
    duration: "2.1s",
    summary: "确认问题由周二开启的 refresh token rotation 策略引入。",
  },
];

export default function AiSubagentsBasicDemo() {
  const [runKey, setRunKey] = useState(0);
  const [finished, setFinished] = useState(false);

  return (
    <div className="w-full max-w-2xl space-y-4">
      <div className="flex justify-end">
        <div className="max-w-[80%] rounded-[20px] rounded-br-[6px] bg-secondary/85 px-4 py-2.5 text-[13.5px] text-foreground dark:bg-white/[0.09]">
          用户经常随机掉线退出登录，能帮忙排查一下原因吗？
        </div>
      </div>

      <p className="m-0 text-[14px] leading-relaxed text-foreground/90">
        我将排查拆成三个并行方向，分别追踪会话创建、令牌刷新竞态与近期鉴权变更。
      </p>

      <AiSubagents
        key={`${runKey}-${finished ? "done" : "live"}`}
        initialAgents={finished ? COMPLETED_ITEMS : undefined}
        elapsed={finished ? "3.2s" : "1.4s"}
      />

      <div className="flex items-center justify-end gap-2">
        <button
          type="button"
          onClick={() => setFinished((v) => !v)}
          className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-secondary/70 dark:border-white/12"
        >
          {finished ? "切回运行中" : "查看全部完成态"}
        </button>
        <button
          type="button"
          onClick={() => {
            setFinished(false);
            setRunKey((k) => k + 1);
          }}
          className="cursor-pointer rounded-full border border-solid border-border/85 bg-background px-3 py-1 text-xs font-medium text-muted-foreground transition-colors hover:bg-secondary/70 hover:text-foreground dark:border-white/12"
        >
          重置演示
        </button>
      </div>
    </div>
  );
}
