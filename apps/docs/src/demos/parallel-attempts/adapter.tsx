"use client";

/**
 * 示例：data 直接传入评测后端原始响应，adapter 转换为 ParallelAttemptsItem[]，
 * 同时演示 formatCost 与 labels 覆盖。
 */
import { ParallelAttempts } from "@matt-ui/ui";
import { EVAL_RUNS_RESPONSE, toParallelAttempts } from "./data";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export default function ParallelAttemptsAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[660px]">
      <ParallelAttempts
        task={EVAL_RUNS_RESPONSE.task}
        data={EVAL_RUNS_RESPONSE}
        adapter={toParallelAttempts}
        formatCost={(amount) => usd.format(amount)}
        labels={{
          finished: "finished",
          best: "Best",
          failed: "Failed",
          running: "Running…",
          picked: "Selected",
          pick: "Use this",
          pickedAria: (name, score) =>
            `Selected ${name}${score === undefined ? "" : `, score ${score}`}`,
          pickAria: (name, score) => `Use ${name}${score === undefined ? "" : `, score ${score}`}`,
        }}
      />
    </div>
  );
}
