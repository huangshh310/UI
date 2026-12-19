"use client";

import { RewindBranches, type RewindBranch } from "@matt-ui/motion";
import { useState } from "react";

export const rewindDemoBranches: RewindBranch[] = [
  {
    id: "attempt-1",
    name: "尝试 1",
    tone: "blue",
    costUsd: 0.14,
    tasks: [
      {
        id: "r1",
        label: "读取表结构",
        start: 0,
        end: 6,
        tokens: 12_000,
        detail: "扫描 billing_invoices 与 subscriptions 两张表的索引与外键约束。",
      },
      {
        id: "r2",
        label: "编写迁移脚本",
        start: 6,
        end: 14,
        tokens: 21_000,
        detail: "生成新增 v2_price_id 列与外键的 SQL 迁移脚本并保存至 migrations/0042.sql。",
      },
      {
        id: "r3",
        label: "执行迁移",
        start: 14,
        end: 20,
        tokens: 9_000,
        detail: "在测试库执行 DDL 变更，耗时 6 秒。",
      },
      {
        id: "r4",
        label: "删除旧列",
        start: 20,
        end: 25,
        failed: true,
        tokens: 7_000,
        detail: "提前移除旧列 legacy_plan_id 后触发全量集成测试。",
        error: "12 项计费回调单测失败：历史订单仍读取 legacy_plan_id 且未完成双写回填。",
      },
    ],
    checkpoints: [
      {
        id: "cp-schema",
        at: 6,
        label: "表结构已读取",
        filesChanged: 0,
        summary: "已缓存当前数据库 Schema 快照，尚未写入任何迁移文件。",
      },
      {
        id: "cp-written",
        at: 14,
        label: "迁移已写入",
        filesChanged: 2,
        summary: "保留 0042.sql 新增列脚本与类型定义，未执行破坏性删列操作。",
        reason: "回退至删列前检查点，改为先补充历史订单回填脚本，避免破坏旧回调。",
      },
    ],
    result: { ok: false, label: "12 项失败" },
  },
  {
    id: "attempt-2",
    name: "尝试 2",
    parent: "attempt-1",
    checkpoint: "cp-written",
    tone: "purple",
    costUsd: 0.19,
    tasks: [
      {
        id: "r5",
        label: "补充回填脚本",
        start: 14,
        end: 21,
        tokens: 10_000,
        detail: "编写全表 UPDATE 回填语句，将历史订单映射至新价格表。",
      },
      {
        id: "r6",
        label: "执行迁移",
        start: 21,
        end: 26,
        tokens: 12_000,
        detail: "在仿真数据规模（180 万行）下执行全量回填。",
      },
      {
        id: "r7",
        label: "回归测试",
        start: 26,
        end: 30,
        failed: true,
        tokens: 11_000,
        detail: "等待回填锁释放后执行并发写入测试。",
        error: "事务锁等待超过 30s 超时：单条大事务 UPDATE 锁住了热账单行。",
      },
    ],
    checkpoints: [
      {
        id: "cp-backfill",
        at: 21,
        label: "回填已准备",
        filesChanged: 4,
        summary: "已具备回填逻辑与校验查询，尚未在仿真库提交全表事务。",
        reason: "回退至回填执行前，改为按 5,000 行分批限流写入以消除锁超时。",
      },
    ],
    result: { ok: false, label: "超时" },
  },
  {
    id: "attempt-3",
    name: "尝试 3",
    parent: "attempt-2",
    checkpoint: "cp-backfill",
    tone: "teal",
    costUsd: 0.16,
    tasks: [
      {
        id: "r8",
        label: "分批限流回填",
        start: 21,
        end: 27,
        tokens: 11_000,
        detail: "按主键游标每批 5,000 行提交并间隔 50ms，零表锁阻塞。",
      },
      {
        id: "r9",
        label: "校验与回归",
        start: 27,
        end: 33,
        tokens: 9_000,
        detail: "核对 180 万条账单映射一致性，142 项回归测试全部通过。",
      },
    ],
    result: { ok: true, label: "全部通过" },
  },
];

export function RewindBranchesBasic() {
  const [forkNote, setForkNote] = useState<string | null>(null);
  return (
    <div className="mx-auto flex w-full max-w-[46.5rem] flex-col gap-2">
      <RewindBranches
        title="计费表结构迁移"
        agentId="migrator"
        branches={rewindDemoBranches}
        contextLimit={200_000}
        speed={4}
        onRewind={(branchId, checkpointId) =>
          setForkNote(`已请求从分支 ${branchId} 的检查点 ${checkpointId} 重新分叉执行`)
        }
      />
      {forkNote && (
        <p className="m-0 rounded-lg bg-muted/60 px-3 py-1.5 text-xs text-muted-foreground ring-1 ring-border">
          {forkNote}
        </p>
      )}
    </div>
  );
}
