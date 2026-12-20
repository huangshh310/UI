"use client";

import { RunningNow, type RunningTask } from "@matt-ui/motion";
import { Layers } from "lucide-react";
import { useState } from "react";

const CLASSIC_TASKS: RunningTask[] = [
  { id: "c1", title: "数据导入管道", step: "已完成", done: 4, total: 4, state: "done" },
  {
    id: "c2",
    title: "退款复核",
    step: "确认向客户退还 ¥1,680 的审批请求",
    done: 2,
    total: 3,
    state: "needs-you",
  },
  { id: "c3", title: "周报汇总", step: "已完成", done: 5, total: 5, state: "done" },
  {
    id: "c4",
    title: "依赖版本升级",
    step: "运行 212 项回归测试",
    done: 1,
    total: 4,
    state: "paused",
  },
  {
    id: "c5",
    title: "线索资料补全",
    step: "确认同步覆盖的 CRM 字段映射",
    done: 3,
    total: 6,
    state: "needs-you",
  },
];

export function RunningNowClassic() {
  const [tasks, setTasks] = useState<RunningTask[]>(CLASSIC_TASKS);

  const toggleState = (id: string, next: RunningTask["state"]) => {
    setTasks((prev) =>
      prev.map((item) =>
        item.id === id
          ? { ...item, state: next, done: next === "done" ? item.total : item.done }
          : item,
      ),
    );
  };

  return (
    <div className="mx-auto flex min-h-[26rem] w-full max-w-[36rem] flex-col">
      <div className="flex items-center justify-between gap-3 rounded-xl bg-card px-3.5 py-2.5 ring-1 ring-border shadow-xs">
        <div className="flex min-w-0 items-center gap-2 text-xs">
          <span
            aria-hidden="true"
            className="inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-md bg-foreground text-background"
          >
            <Layers size={12} />
          </span>
          <span className="truncate text-muted-foreground">
            工作区 / <span className="font-medium text-card-foreground">智能体</span>
          </span>
        </div>
        <RunningNow
          surface="classic"
          tasks={tasks}
          defaultOpen
          onPause={(id: string) => toggleState(id, "paused")}
          onResume={(id: string) => toggleState(id, "running")}
          onOpen={(id: string) => toggleState(id, "done")}
          onOpenAll={() => setTasks(CLASSIC_TASKS)}
        />
      </div>
    </div>
  );
}
