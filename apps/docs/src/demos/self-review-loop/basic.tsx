"use client";

import { SelfReviewLoop, type ReviewRound } from "@matt-ui/motion";
import { useEffect, useState } from "react";

const SCRIPT: readonly (readonly ReviewRound[])[] = [
  [{ id: "r1", draft: "正在起草发布公告初稿…", phase: "writing" }],
  [
    {
      id: "r1",
      draft: "已完成发布公告初稿，列出了 3 项新增接口。",
      critique: "缺少迁移代码示例与回滚说明",
      score: 58,
      phase: "done",
    },
    { id: "r2", draft: "正在补充配置迁移与回滚示例…", phase: "writing" },
  ],
  [
    {
      id: "r1",
      draft: "已完成发布公告初稿，列出了 3 项新增接口。",
      critique: "缺少迁移代码示例与回滚说明",
      score: 58,
      phase: "done",
    },
    {
      id: "r2",
      draft: "补充了旧版配置迁移与回滚命令。",
      critique: "语气略偏正式，需精简首段",
      score: 74,
      phase: "done",
    },
    { id: "r3", draft: "正在打磨首段措辞并统一术语…", phase: "reviewing" },
  ],
  [
    {
      id: "r1",
      draft: "已完成发布公告初稿，列出了 3 项新增接口。",
      critique: "缺少迁移代码示例与回滚说明",
      score: 58,
      phase: "done",
    },
    {
      id: "r2",
      draft: "补充了旧版配置迁移与回滚命令。",
      critique: "语气略偏正式，需精简首段",
      score: 74,
      phase: "done",
    },
    {
      id: "r3",
      draft: "统一全文术语并附上变更校验命令。",
      critique: "结构清晰、示例可直接执行，通过发布门槛",
      score: 91,
      phase: "done",
    },
  ],
];

export function SelfReviewLoopBasic() {
  const [step, setStep] = useState(2);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % SCRIPT.length);
    }, 2400);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="mx-auto w-full max-w-[38rem]">
      <SelfReviewLoop
        critic={{ id: "critic", name: "评审智能体" }}
        maxRounds={4}
        rounds={SCRIPT[step] ?? SCRIPT[0]!}
        task="撰写 Pricing v2 发布邮件"
        threshold={85}
        title="自检闭环"
        writer={{ id: "writer", name: "撰稿智能体" }}
      />
    </div>
  );
}
