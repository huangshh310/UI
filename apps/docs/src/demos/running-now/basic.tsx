"use client";

import { RunningNow, type RunningTask } from "@matt-ui/motion";
import { Layers } from "lucide-react";
import { useState } from "react";

const INITIAL_TASKS: RunningTask[] = [
  {
    id: "ingest",
    title: "数据导入管道",
    step: "写入向量分块",
    done: 1,
    total: 4,
    state: "running",
  },
  {
    id: "refund",
    title: "退款复核",
    step: "确认向客户退还 ¥1,680 的审批请求",
    done: 2,
    total: 3,
    state: "needs-you",
  },
  {
    id: "report",
    title: "周报汇总",
    step: "生成 4 组关键指标图表",
    done: 3,
    total: 5,
    state: "running",
  },
  {
    id: "deps",
    title: "依赖版本升级",
    step: "运行 212 项回归测试",
    done: 1,
    total: 4,
    state: "paused",
  },
  {
    id: "leads",
    title: "线索资料补全",
    step: "校验 420 条客户主数据字段",
    done: 5,
    total: 6,
    state: "running",
  },
];

function applyTaskState(
  list: RunningTask[],
  id: string,
  next: RunningTask["state"],
  step?: string,
): RunningTask[] {
  return list.map((item) =>
    item.id === id
      ? {
          ...item,
          state: next,
          step: step ?? item.step,
          done: next === "done" ? item.total : item.done,
        }
      : item,
  );
}

export function RunningNowBasic() {
  const [tasks, setTasks] = useState<RunningTask[]>(INITIAL_TASKS);
  const [notice, setNotice] = useState<string | null>(null);

  const handleOpen = (id: string) => {
    const target = tasks.find((t) => t.id === id);
    if (!target) return;
    if (target.state === "needs-you") {
      setTasks((prev) => applyTaskState(prev, id, "done", "审批已通过"));
      setNotice(`已打开并完成审批：${target.title}`);
      return;
    }
    setNotice(`已打开任务详情：${target.title}`);
  };

  return (
    <div className="mx-auto flex min-h-[26rem] w-full max-w-[36rem] flex-col gap-3">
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
          tasks={tasks}
          defaultOpen
          onPause={(id: string) => setTasks((prev) => applyTaskState(prev, id, "paused"))}
          onResume={(id: string) => setTasks((prev) => applyTaskState(prev, id, "running"))}
          onOpen={handleOpen}
          onOpenAll={() => setNotice(`已打开全部 ${tasks.length} 项后台任务`)}
        />
      </div>
      {notice && (
        <p className="m-0 self-start rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {notice}
        </p>
      )}
    </div>
  );
}
