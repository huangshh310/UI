"use client";

import { RunningNow, type RunningTask } from "@matt-ui/motion";
import { Layers } from "lucide-react";
import { useEffect, useState } from "react";

const LIVE_STEPS: Record<string, readonly string[]> = {
  ingest: ["解析原始文档", "写入向量分块", "构建 HNSW 索引", "校验检索召回"],
  report: ["拉取指标明细", "聚合周度对比", "生成 4 组关键指标图表", "核验口径一致性", "归档发布"],
  leads: [
    "清洗联系人格式",
    "匹配行业标签",
    "补充营收区间",
    "校验去重",
    "校验 420 条客户主数据字段",
    "同步 CRM",
  ],
};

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

function advanceRunningSteps(prev: RunningTask[]): RunningTask[] {
  return prev.map((item) => {
    if (item.state !== "running") return item;
    const nextDone = item.done >= item.total ? 1 : item.done + 1;
    const steps = LIVE_STEPS[item.id];
    return { ...item, done: nextDone, step: steps?.[nextDone - 1] ?? item.step };
  });
}

export function RunningNowBasic() {
  const [tasks, setTasks] = useState<RunningTask[]>(INITIAL_TASKS);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const timer = window.setInterval(() => setTasks(advanceRunningSteps), 1800);
    return () => window.clearInterval(timer);
  }, []);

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
    <div className="mx-auto flex min-h-[29rem] w-full max-w-[36rem] flex-col gap-3">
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
