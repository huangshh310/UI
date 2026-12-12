"use client";

import { Claude, OpenAI } from "@lobehub/icons";
import { AgentCheckpoints, type Checkpoint } from "@matt-ui/ui";
import {
  CreditCard,
  FileText,
  GitPullRequest,
  PanelsTopLeft,
  TestTubeDiagonal,
} from "lucide-react";
import { useEffect, useState } from "react";

const initial: Checkpoint[] = [
  { id: "1", title: "读取需求", icon: <Claude.Color />, at: 9000, cost: 0.02 },
  {
    id: "2",
    parent: "1",
    title: "搭建定价页",
    icon: <PanelsTopLeft />,
    at: 30000,
    files: 4,
    cost: 0.08,
  },
  {
    id: "3",
    parent: "2",
    title: "撰写套餐说明",
    icon: <FileText />,
    at: 47000,
    files: 1,
    cost: 0.05,
  },
  {
    id: "4",
    parent: "3",
    title: "生成价格对比表",
    icon: <OpenAI />,
    at: 81000,
    files: 3,
    cost: 0.11,
  },
  {
    id: "5",
    parent: "4",
    title: "接入结算页",
    icon: <CreditCard className="text-info" />,
    at: 122000,
    files: 5,
    cost: 0.12,
  },
  {
    id: "6",
    parent: "5",
    title: "4 项支付测试未通过",
    icon: <TestTubeDiagonal />,
    at: 148000,
    cost: 0.04,
    status: "failed",
  },
];

const retry = [
  {
    title: "重新生成支付表单",
    icon: <CreditCard className="text-info" />,
    files: 3,
    cost: 0.12,
    ms: 38000,
  },
  { title: "全部 12 项测试通过", icon: <TestTubeDiagonal />, cost: 0.04, ms: 24000 },
  { title: "提交合并请求", icon: <GitPullRequest />, files: 1, cost: 0.03, ms: 11000 },
];

const append = (points: Checkpoint[], parent: string, step: number): Checkpoint[] => {
  const last = points.at(-1)!;
  const { ms, ...details } = retry[step]!;
  const next = points.slice();
  if (last.status === "running") next[next.length - 1] = { ...last, status: "stopped" };
  next.push({
    ...details,
    id: String(points.length + 1),
    parent,
    at: last.at! + ms,
    status: "running",
  });
  return next;
};

interface Run {
  points: Checkpoint[];
  step: number;
}
const advance = ({ points, step }: Run): Run => {
  if (step < -1) return { points: initial.slice(0, points.length + 1), step: step + 1 };
  if (step === -1) return { points: append(points, "4", 0), step: 0 };
  const done = points.slice();
  const last = points.at(-1)!;
  done[done.length - 1] = { ...last, status: "done" };
  const next = step + 1;
  return { points: next === retry.length ? done : append(done, last.id, next), step: next };
};

const start: Run = { points: initial.slice(0, 1), step: -initial.length };

export const AgentCheckpointsBasic = () => {
  const [run, setRun] = useState<Run>(start);
  useEffect(() => {
    if (run.step === retry.length) return;
    const skip = run === start && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = setTimeout(
      () => {
        if (!skip) return setRun(advance);
        let completed: Run = { points: initial, step: -1 };
        while (completed.step < retry.length) completed = advance(completed);
        setRun(completed);
      },
      skip ? 0 : run.step < -1 ? 750 : 1500,
    );
    return () => clearTimeout(timer);
  }, [run]);
  const rewind = (point: Checkpoint) =>
    setRun((previous) => ({ points: append(previous.points, point.id, 0), step: 0 }));
  return (
    <AgentCheckpoints
      className="max-w-[480px]"
      task="发布定价页"
      checkpoints={run.points}
      onRewind={rewind}
    />
  );
};
