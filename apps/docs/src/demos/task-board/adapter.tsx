"use client";

import { TaskBoard } from "@matt-ui/motion";
import { TASK_BOARD_LABELS, TASK_BOARD_PEOPLE, TASK_BOARD_STATUSES } from "./data";

interface IssueTrackerResponse {
  team: string;
  milestone: string;
  issues: readonly {
    uid: string;
    code: string;
    subject: string;
    lane: string;
    severity: 0 | 1 | 2 | 3 | 4;
    tags: readonly string[];
    ownerId?: string;
    openedAt: string;
  }[];
}

const EXTERNAL_ISSUES: IssueTrackerResponse = {
  team: "基础架构组",
  milestone: "Q4 稳定性专项",
  issues: [
    {
      uid: "i1",
      code: "INF-81",
      subject: "补齐多区域数据库只读副本自动故障切换演练",
      lane: "todo",
      severity: 4,
      tags: ["feature"],
      ownerId: "lin",
      openedAt: "10月5日",
    },
    {
      uid: "i2",
      code: "INF-84",
      subject: "优化边缘网关 TLS 握手耗时统计指标",
      lane: "review",
      severity: 2,
      tags: ["website"],
      ownerId: "zhou",
      openedAt: "10月4日",
    },
    {
      uid: "i3",
      code: "INF-79",
      subject: "排查日志归档任务偶发内存峰值告警",
      lane: "progress",
      severity: 3,
      tags: ["bug"],
      ownerId: "shen",
      openedAt: "10月2日",
    },
    {
      uid: "i4",
      code: "INF-72",
      subject: "升级对象存储分片上传重试策略",
      lane: "done",
      severity: 1,
      tags: ["feature"],
      ownerId: "xu",
      openedAt: "9月29日",
    },
  ],
};

export default function TaskBoardAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[1040px]">
      <TaskBoard
        data={EXTERNAL_ISSUES}
        adapter={(source) => ({
          path: [source.team, source.milestone],
          statuses: TASK_BOARD_STATUSES,
          labels: TASK_BOARD_LABELS,
          people: TASK_BOARD_PEOPLE,
          tasks: source.issues.map((issue) => ({
            id: issue.uid,
            key: issue.code,
            title: issue.subject,
            status: issue.lane,
            priority: issue.severity,
            labels: issue.tags,
            assignee: issue.ownerId,
            created: issue.openedAt,
          })),
        })}
        defaultCompact
      />
    </div>
  );
}
