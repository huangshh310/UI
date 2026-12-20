/**
 * SelfReviewLoop 示例数据。正式组件不内置任何轮次数据，这里的数据只服务于展示站示例。
 */
import type { SelfReviewLoopItem } from "@matt-ui/motion";

export const REVIEW_SCRIPT: readonly (readonly SelfReviewLoopItem[])[] = [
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

export const MIGRATION_ROUNDS: readonly SelfReviewLoopItem[] = [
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

/** 评审服务的原始响应结构：字段命名由后端决定，经 adapter 转换为 SelfReviewLoopItem[] */
export interface CriticRunResponse {
  run: string;
  attempts: {
    attempt_id: string;
    summary: string;
    verdict: { feedback: string; grade: number } | null;
    state: "drafting" | "grading" | "finished";
  }[];
}

export const CRITIC_RUN_RESPONSE: CriticRunResponse = {
  run: "changelog-2026-12",
  attempts: [
    {
      attempt_id: "att_01",
      summary: "Drafted changelog with 12 entries.",
      verdict: { feedback: "Group entries by package and drop internal refactors.", grade: 6.2 },
      state: "finished",
    },
    {
      attempt_id: "att_02",
      summary: "Regrouped entries by package.",
      verdict: { feedback: "Ready to publish.", grade: 8.9 },
      state: "finished",
    },
  ],
};

const PHASE_BY_STATE = { drafting: "writing", grading: "reviewing", finished: "done" } as const;

export const toReviewRounds = (res: CriticRunResponse): SelfReviewLoopItem[] =>
  res.attempts.map((row) => ({
    id: row.attempt_id,
    draft: row.summary,
    critique: row.verdict?.feedback,
    score: row.verdict?.grade,
    phase: PHASE_BY_STATE[row.state],
  }));
