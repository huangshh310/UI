"use client";

import { RewindBranches, type RewindBranch } from "@matt-ui/motion";
import { useState } from "react";

const parallelBranches: RewindBranch[] = [
  {
    id: "base",
    name: "主尝试",
    tone: "blue",
    costUsd: 0.11,
    tasks: [
      {
        id: "p1",
        label: "复现慢查询",
        start: 0,
        end: 7,
        tokens: 15_000,
        detail: "定位订单列表页 P99 达 1.8s，执行计划退化为全表扫描。",
      },
      {
        id: "p2",
        label: "直接加单列索引",
        start: 7,
        end: 15,
        failed: true,
        tokens: 18_000,
        error: "仅索引 status 列区分度不足，排序仍触发 filesort（P99 1.1s 未达标）。",
      },
    ],
    checkpoints: [
      {
        id: "cp-repro",
        at: 7,
        label: "慢查询已复现",
        filesChanged: 1,
        summary: "已保留压测脚本与 EXPLAIN 基线，可从此处尝试不同索引与缓存方案。",
        reason: "从同一检查点分别验证联合索引与物化视图两种优化策略。",
      },
    ],
    result: { ok: false, label: "P99 偏高" },
  },
  {
    id: "strategy-a",
    name: "策略 A · 物化视图",
    parent: "base",
    checkpoint: "cp-repro",
    tone: "orange",
    costUsd: 0.17,
    tasks: [
      {
        id: "p3",
        label: "建立物化视图",
        start: 7,
        end: 16,
        tokens: 22_000,
        detail: "引入定时刷新的汇总视图并改写查询接口。",
      },
      {
        id: "p4",
        label: "压测与延迟核对",
        start: 16,
        end: 23,
        failed: true,
        tokens: 14_000,
        error: "读写延迟达 8s，不满足实时账单状态强一致要求。",
      },
    ],
    result: { ok: false, label: "延迟超标" },
  },
  {
    id: "strategy-b",
    name: "策略 B · 覆盖索引",
    parent: "base",
    checkpoint: "cp-repro",
    tone: "teal",
    costUsd: 0.12,
    tasks: [
      {
        id: "p5",
        label: "联合覆盖索引",
        start: 7,
        end: 14,
        tokens: 13_000,
        detail: "建立 (tenant_id, status, created_at DESC) 联合索引覆盖查询字段。",
      },
      {
        id: "p6",
        label: "基准压测",
        start: 14,
        end: 20,
        tokens: 11_000,
        detail: "P99 降至 34ms，零数据延迟，写入开销增加小于 2%。",
      },
    ],
    result: { ok: true, label: "34ms 通过" },
  },
];

export function RewindBranchesParallel() {
  const [lastRewind, setLastRewind] = useState<string | null>(null);
  return (
    <div className="mx-auto flex w-full max-w-[46.5rem] flex-col gap-2">
      <RewindBranches
        title="订单慢查询策略对比"
        agentId="sql-tuner"
        branches={parallelBranches}
        contextLimit={128_000}
        autoPlay={false}
        onRewind={(branchId, checkpointId) =>
          setLastRewind(`已触发重新分叉：${branchId} @ ${checkpointId}`)
        }
      />
      {lastRewind && (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {lastRewind}
        </p>
      )}
    </div>
  );
}
