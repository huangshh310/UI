"use client";

/**
 * 示例：AgentInbox 三列看板展示待确认、运行中与已完成的智能体任务。
 * 展开「迁移用户表」可看到模型名、最近步骤与批准 / 拒绝操作；
 * 批准后卡片短暂显示确认对勾，再以滑入动画落入已完成分栏。
 */
import { AgentInbox } from "@matt-ui/ui";
import type { AgentInboxTask } from "@matt-ui/ui";
import { Claude, OpenAI } from "@lobehub/icons";
import { useState } from "react";

const buildNeedsYouTasks = (): AgentInboxTask[] => [
  {
    id: "migrate",
    title: "迁移用户表",
    description: "在 Postgres 17 上把 users 拆分为 accounts 与 profiles，预演已在预发环境通过。",
    status: "needs-you",
    model: "Opus 5.5",
    modelIcon: <Claude.Color size={14} />,
    elapsed: "等待 6 分钟",
    tools: 14,
    steps: [
      { label: "编写迁移脚本 0042_split_users", time: "4m ago" },
      { label: "预发环境预演——无错误", time: "2m ago" },
      { label: "等待人工确认执行", time: "1m ago" },
    ],
  },
  {
    id: "crm",
    title: "清洗 CRM 联系人",
    description: "已匹配 1,312 条疑似重复记录，合并时触发了 API 限流，需要决定是否重试。",
    status: "needs-you",
    model: "Sonnet 5.5",
    modelIcon: <Claude.Color size={14} />,
    failed: true,
    tools: 6,
    steps: [
      { label: "扫描 4 个分区的重复记录", time: "9m ago" },
      { label: "合并第 380 条时触发限流", time: "3m ago" },
    ],
  },
];

const buildLiveTasks = (mountTime: number): AgentInboxTask[] => [
  {
    id: "review",
    title: "审查 PR #482",
    description: "账单 webhook：正在阅读 diff 和测试运行结果，撰写评审意见",
    status: "running",
    model: "Opus 5.5",
    modelIcon: <Claude.Color size={14} />,
    startedAt: mountTime - 223_000,
    tools: 21,
    steps: [
      { label: "检出分支并运行测试", time: "3m ago" },
      { label: "对比 webhook 签名逻辑", time: "1m ago" },
    ],
  },
  {
    id: "notes",
    title: "生成 v2.4 发布说明",
    description: "把 23 个已合并的 pull request 归类为功能与修复两组",
    status: "running",
    model: "GPT-5",
    modelIcon: <OpenAI size={14} />,
    startedAt: mountTime - 81_000,
    tools: 5,
    steps: [
      { label: "读取合并提交列表", time: "1m ago" },
      { label: "按模块聚类 23 条变更", time: "30s ago" },
    ],
  },
  {
    id: "digest",
    title: "每周指标摘要",
    description: "从数据仓库拉取最新数据并刷新了仪表盘。",
    status: "done",
    model: "Sonnet 5.5",
    modelIcon: <Claude.Color size={14} />,
    elapsed: "4m 12s",
    tools: 9,
  },
];

const buildTasks = (mountTime: number): AgentInboxTask[] => [
  ...buildNeedsYouTasks(),
  ...buildLiveTasks(mountTime),
];

export default function AgentInboxBasicDemo() {
  const [mountTime] = useState(() => Date.now());
  return <AgentInbox className="max-w-5xl" tasks={buildTasks(mountTime)} />;
}
