/**
 * ParallelAttempts 示例数据。正式组件不内置任何尝试记录，这里的数据只服务于展示站示例。
 */
import { Claude, DeepSeek, Gemini, OpenAI } from "@lobehub/icons";
import type { ParallelAttemptsItem } from "@matt-ui/ui";
import type { ReactNode } from "react";

interface AttemptScript {
  id: string;
  name: string;
  approach: string;
  icon: ReactNode;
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

export function buildAttemptsAt(tick: number): ParallelAttemptsItem[] {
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

export const CLASSIC_ATTEMPTS: ParallelAttemptsItem[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    approach: "重构状态机",
    icon: <Claude.Color size={16} />,
    status: "done",
    progress: 1,
    score: 86,
    note: "全部 32 项单测通过 · 改动 4 个文件",
    took: "1m 58s",
    cost: 0.24,
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    approach: "增量补丁最小改动",
    icon: <OpenAI size={16} />,
    status: "done",
    progress: 1,
    score: 95,
    note: "全部 32 项单测通过 · 仅改动 2 个文件",
    took: "1m 22s",
    cost: 0.19,
  },
  {
    id: "deepseek",
    name: "DeepSeek R1",
    approach: "缓存查询结果",
    icon: <DeepSeek.Color size={16} />,
    status: "running",
    progress: 0.68,
    step: "正在验证并发写入一致性 14/20",
    cost: 0.09,
  },
];

/** 模拟评测后端返回的原始结构：字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface EvalRunsResponse {
  task: string;
  runs: {
    run_id: string;
    model_name: string;
    strategy: string;
    state: "queued" | "in_progress" | "succeeded" | "errored";
    pct: number;
    eval_score: number | null;
    summary: string;
    duration_s: number;
    usd: number;
  }[];
}

export const EVAL_RUNS_RESPONSE: EvalRunsResponse = {
  task: "Reduce cold-start latency of the search API",
  runs: [
    {
      run_id: "run-1",
      model_name: "Claude Opus 5.5",
      strategy: "Lazy-load index shards",
      state: "succeeded",
      pct: 100,
      eval_score: 91,
      summary: "p95 cold start 820 ms → 310 ms",
      duration_s: 148,
      usd: 0.42,
    },
    {
      run_id: "run-2",
      model_name: "GPT-5.5",
      strategy: "Warm pool of workers",
      state: "succeeded",
      pct: 100,
      eval_score: 84,
      summary: "p95 cold start 820 ms → 400 ms",
      duration_s: 121,
      usd: 0.35,
    },
    {
      run_id: "run-3",
      model_name: "DeepSeek R1",
      strategy: "Snapshot restore",
      state: "in_progress",
      pct: 46,
      eval_score: null,
      summary: "Benchmarking restored snapshot",
      duration_s: 0,
      usd: 0.11,
    },
  ],
};

const formatDuration = (seconds: number) => `${Math.floor(seconds / 60)}m ${seconds % 60}s`;

export const toParallelAttempts = (response: EvalRunsResponse): ParallelAttemptsItem[] =>
  response.runs.map((run) => {
    const running = run.state === "queued" || run.state === "in_progress";
    return {
      id: run.run_id,
      name: run.model_name,
      approach: run.strategy,
      status: running ? "running" : run.state === "succeeded" ? "done" : "failed",
      progress: run.pct / 100,
      score: run.eval_score ?? undefined,
      step: running ? run.summary : undefined,
      note: running ? undefined : run.summary,
      took: running ? undefined : formatDuration(run.duration_s),
      cost: run.usd,
    };
  });
