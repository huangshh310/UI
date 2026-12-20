"use client";

import { ScheduledRuns, type ScheduledTask } from "@matt-ui/motion";
import { useState } from "react";

const TASKS: readonly ScheduledTask[] = [
  {
    id: "t1",
    title: "依赖漏洞扫描",
    usage: 35,
    agent: "安全审计",
    detail: "扫描全仓 pnpm 锁定文件并生成补丁 PR",
    at: { day: 0, session: 0 },
  },
  {
    id: "t2",
    title: "全量回归测试",
    usage: 72,
    agent: "质量验证",
    detail: "跨模块构建与 Playwright E2E 巡检",
  },
  {
    id: "t3",
    title: "文档摘要同步",
    usage: 44,
    agent: "文档助手",
    detail: "比对接口变更并更新发布说明",
  },
  {
    id: "t4",
    title: "索引冷备压缩",
    usage: 58,
    agent: "数据管家",
    detail: "整理向量分片并压缩历史快照",
  },
];

export function ScheduledRunsBasic() {
  const [lastMoved, setLastMoved] = useState<string | null>(null);

  return (
    <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-2">
      <ScheduledRuns
        defaultMode="auto"
        limit={100}
        now={{ day: 0, session: 0 }}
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
