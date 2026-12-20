"use client";

/**
 * 示例：DitherLoader 的加载语义实战——模拟任务队列。
 * 点击启动一批模拟任务：排队中的任务显示 spinner，完成后换成对勾；
 * 观察 role=status 的加载语义如何嵌入真实任务行。
 */
import { DitherLoader } from "@matt-ui/ui";
import { CircleCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";

interface Task {
  id: number;
  label: string;
  done: boolean;
}

const TASK_LABELS = ["安装依赖", "编译类型", "运行测试", "生成 Registry", "构建产物"] as const;

/** 任务行的状态图标：完成对勾、进行中 spinner、排队虚线圈 */
const TaskIcon = ({ done, running, label }: { done: boolean; running: boolean; label: string }) => {
  if (done) return <CircleCheck className="size-4 text-success" aria-hidden />;
  if (running) return <DitherLoader size={16} tone="signal" aria-label={`${label}中`} />;
  return (
    <span
      className="size-4 rounded-full border border-dashed border-border dark:border-white/15"
      aria-hidden
    />
  );
};

/** 单行任务：图标 + 文案，完成划线、排队淡化 */
const TaskRow = ({ task, running }: { task: Task; running: boolean }) => {
  const tone = task.done
    ? "text-muted-foreground line-through"
    : running
      ? "text-foreground"
      : "text-muted-foreground/60";
  return (
    <div className="flex h-7 items-center gap-2.5">
      <TaskIcon done={task.done} running={running} label={task.label} />
      <span className={`text-[13px] ${tone}`}>{task.label}</span>
    </div>
  );
};

export default function DitherLoaderTasksDemo() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const timerRef = useRef<number>(0);

  useEffect(() => () => window.clearInterval(timerRef.current), []);

  const start = () => {
    window.clearInterval(timerRef.current);
    setTasks(TASK_LABELS.map((label, id) => ({ id, label, done: false })));
    // 每 900ms 完成一个任务，制造持续的加载流
    timerRef.current = window.setInterval(() => {
      setTasks((prev) => {
        const next = prev.map((task) => ({ ...task }));
        const pending = next.find((task) => !task.done);
        if (!pending) {
          window.clearInterval(timerRef.current);
          return prev;
        }
        pending.done = true;
        return next;
      });
    }, 900);
  };

  const finished = tasks.every((task) => task.done);

  return (
    <div className="flex w-full max-w-md flex-col items-center gap-3.5">
      <div className="flex w-full flex-col gap-1 rounded-2xl border border-solid border-border/80 bg-card px-4 py-3 shadow-[0_8px_24px_-16px_rgba(15,23,42,0.14)] dark:border-white/10">
        {tasks.length === 0 ? (
          <p className="py-4 text-center text-xs text-muted-foreground">点击下方按钮启动任务队列</p>
        ) : (
          tasks.map((task, index) => (
            <TaskRow
              key={task.id}
              task={task}
              running={!task.done && tasks.slice(0, index).every((t) => t.done)}
            />
          ))
        )}
      </div>
      <button
        type="button"
        onClick={start}
        className="cursor-pointer rounded-full border border-solid border-border/85 bg-card px-3.5 py-1.5 font-sans text-xs font-medium text-foreground shadow-xs transition-colors hover:bg-secondary/70 dark:border-white/12"
      >
        {tasks.length === 0 || finished ? "启动任务队列" : "重新启动"}
      </button>
    </div>
  );
}
