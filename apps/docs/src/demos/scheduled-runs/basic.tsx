"use client";

import { ScheduledRuns, type ScheduledTask } from "@matt-ui/motion";
import { useState } from "react";

const TASKS: readonly ScheduledTask[] = [
  {
    id: "t1",
    title: "依赖漏洞扫描",
    usage: 38,
    agent: "安全审计",
    detail: "扫描全仓锁定文件",
    at: { day: 0, session: 0 },
  },
  {
    id: "t2",
    title: "日志归档压缩",
    usage: 42,
    agent: "数据管家",
    detail: "冷热分层转储",
    at: { day: 0, session: 0 },
  },
  {
    id: "t3",
    title: "全量回归测试",
    usage: 68,
    agent: "质量验证",
    detail: "Playwright E2E 巡检",
    at: { day: 0, session: 1 },
  },
  {
    id: "t4",
    title: "接口契约校验",
    usage: 45,
    agent: "质量验证",
    detail: "OpenAPI 变更比对",
    at: { day: 0, session: 2 },
  },
  {
    id: "t5",
    title: "知识库增量切片",
    usage: 62,
    agent: "数据管家",
    detail: "更新向量索引",
    at: { day: 1, session: 0 },
  },
  {
    id: "t6",
    title: "发布说明草拟",
    usage: 48,
    agent: "文档助手",
    detail: "汇总 PR 变更摘要",
    at: { day: 1, session: 1 },
  },
  { id: "t7", title: "账单对账任务", usage: 54, agent: "安全审计", detail: "核验渠道结算单" },
  { id: "t8", title: "索引冷备演练", usage: 76, agent: "数据管家", detail: "跨区恢复耗时测算" },
  { id: "t9", title: "多语种文档同步", usage: 44, agent: "文档助手", detail: "术语一致性校对" },
];

export function ScheduledRunsBasic() {
  const [lastMoved, setLastMoved] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[46rem] flex-col gap-2">
      <ScheduledRuns
        defaultMode="auto"
        limit={100}
        now={{ day: 0, session: 1 }}
        onMove={(part, to) =>
          setLastMoved(`${part.title} 已调整至第 ${to.day + 1} 天 · 第 ${to.session + 1} 时段`)
        }
        tasks={TASKS}
        title="智能体定时调度"
      />
      {lastMoved ? (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {lastMoved}
        </p>
      ) : null}
    </div>
  );
}
