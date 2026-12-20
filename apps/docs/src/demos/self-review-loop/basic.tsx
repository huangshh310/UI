"use client";

import { SelfReviewLoop, type ReviewRound } from "@matt-ui/motion";

const ROUNDS: readonly ReviewRound[] = [
  {
    id: "r1",
    draft: "已完成发布公告初稿，列出了 3 项新增接口与升级步骤。",
    critique: "缺少破坏性变更迁移示例与回滚命令说明，建议补充代码片段。",
    score: 6.4,
    phase: "done",
  },
  {
    id: "r2",
    draft: "补充了旧版配置自动迁移示例与回滚指引，并将核心变更置于首段。",
    critique: "结构清晰，示例可直接执行，仅需统一术语大小写。",
    score: 7.8,
    phase: "done",
  },
  {
    id: "r3",
    draft: "统一全文术语格式并附上变更校验命令，所有检查项均达标。",
    critique: "内容完整准确，满足对外发布门槛。",
    score: 9.1,
    phase: "done",
  },
];

export function SelfReviewLoopBasic() {
  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <SelfReviewLoop
        critic={{ id: "critic", name: "评审智能体" }}
        maxRounds={4}
        rounds={ROUNDS}
        task="生成 v2.4 版本发布说明"
        threshold={8.5}
        title="起草与自评闭环"
        writer={{ id: "writer", name: "撰稿智能体" }}
      />
    </div>
  );
}
