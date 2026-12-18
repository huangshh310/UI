"use client";

import { Claude, Gemini, OpenAI } from "@lobehub/icons";
import { ParallelAttempts, type ParallelAttempt } from "@matt-ui/ui";
import { RotateCcw } from "lucide-react";
import { useEffect, useState } from "react";

interface AttemptScript {
  id: string;
  name: string;
  approach: string;
  icon: React.ReactNode;
  finalStatus: "done" | "failed";
  finalProgress: number;
  finalScore?: number;
  finalNote: string;
  took: string;
  finalCost: number;
  speed: number;
  steps: readonly string[];
}

const SCRIPTS: readonly AttemptScript[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    approach: "指数退避重试",
    icon: <Claude.Color size={14} />,
    finalStatus: "done",
    finalProgress: 1,
    finalScore: 78,
    finalNote: "20/20 次运行通过 · 单次测试增加 1.4s",
    took: "2m 36s",
    finalCost: 0.31,
    speed: 1.0,
    steps: ["读取 checkout.spec.ts", "定位支付回调竞态", "执行回归测试 12/20", "整理评估报告"],
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    approach: "隔离支付接口夹具",
    icon: <OpenAI size={14} />,
    finalStatus: "done",
    finalProgress: 1,
    finalScore: 94,
    finalNote: "20/20 次运行通过 · 测试套件提速 30%",
    took: "2m 06s",
    finalCost: 0.27,
    speed: 1.22,
    steps: ["分析支付网关夹具", "注入确定性响应桩", "执行回归测试 18/20", "汇总稳定性评分"],
  },
  {
    id: "gemini",
    name: "Gemini 3 Flash",
    approach: "等待网络空闲",
    icon: <Gemini.Color size={14} />,
    finalStatus: "failed",
    finalProgress: 0.62,
    finalNote: "仍存在偶发失败 · 20 次运行中失败 3 次",
    took: "1m 44s",
    finalCost: 0.18,
    speed: 1.08,
    steps: ["扫描异步请求链路", "插入 networkidle 等待", "执行回归测试 7/20"],
  },
];

function buildAttemptsAt(tick: number): ParallelAttempt[] {
  return SCRIPTS.map((item) => {
    const raw =
      tick >= 100 ? item.finalProgress : Math.min(item.finalProgress, (tick / 100) * item.speed);
    const done = raw >= item.finalProgress - 0.001;
    const stepIdx = Math.min(
      item.steps.length - 1,
      Math.floor((raw / Math.max(0.01, item.finalProgress)) * item.steps.length),
    );
    if (done) {
      return {
        id: item.id,
        name: item.name,
        approach: item.approach,
        icon: item.icon,
        status: item.finalStatus,
        progress: item.finalProgress,
        score: item.finalScore,
        note: item.finalNote,
        took: item.took,
        cost: item.finalCost,
      };
    }
    return {
      id: item.id,
      name: item.name,
      approach: item.approach,
      icon: item.icon,
      status: "running",
      progress: Number(raw.toFixed(2)),
      step: item.steps[stepIdx],
      cost: Number((item.finalCost * (raw / item.finalProgress)).toFixed(2)),
    };
  });
}

export function ParallelAttemptsBasicDemo() {
  const [tick, setTick] = useState(100);
  const [runKey, setRunKey] = useState(0);
  const [manualPick, setManualPick] = useState<string | null>(null);

  useEffect(() => {
    if (tick >= 100) return;
    const timer = window.setInterval(() => {
      setTick((prev) => (prev >= 100 ? 100 : prev + 5));
    }, 120);
    return () => window.clearInterval(timer);
  }, [tick]);

  const replay = () => {
    setRunKey((k) => k + 1);
    setTick(12);
    setManualPick(null);
  };

  const pickedLabel = tick < 100 ? "运行中…" : (manualPick ?? "GPT-5.5");

  return (
    <div className="mx-auto flex w-full max-w-[660px] flex-col gap-3">
      <ParallelAttempts
        key={runKey}
        task="修复不稳定的结账测试"
        attempts={buildAttemptsAt(tick)}
        onPick={(attempt) => setManualPick(attempt.name)}
      />
      <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
        <span>当前采用：{pickedLabel}</span>
        <button
          type="button"
          onClick={replay}
          className="inline-flex cursor-pointer items-center gap-1 rounded-md border border-border bg-card px-2.5 py-1 text-xs font-medium text-foreground transition-colors hover:bg-muted"
        >
          <RotateCcw className="size-3" />
          重放并行竞速
        </button>
      </div>
    </div>
  );
}
