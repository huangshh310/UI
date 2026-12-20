"use client";

import { SelfReviewLoop, type ReviewRound } from "@matt-ui/motion";

const ROUNDS: readonly ReviewRound[] = [
  {
    id: "c1",
    draft: "初步生成了 SQL 迁移脚本，新增索引并清理过期字段。",
    critique: "大表直接加索引会锁表，请改为并发建索引并拆分回填批次。",
    score: 5.8,
    phase: "done",
  },
  {
    id: "c2",
    draft: "已改为 CONCURRENTLY 创建索引，正在等待第二轮评审校验锁粒度。",
    phase: "reviewing",
  },
];

export function SelfReviewLoopClassic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <SelfReviewLoop
        critic={{ id: "dba", name: "DBA 审查" }}
        maxRounds={3}
        rounds={ROUNDS}
        surface="classic"
        task="审核生产库索引变更脚本"
        threshold={8.0}
        title="Classic 自评托盘"
        writer={{ id: "coder", name: "迁移代理" }}
      />
    </div>
  );
}
