import { cva } from "class-variance-authority";
import type { AiSubagentItem } from "./ai-subagents.types.js";

export const aiSubagentsContainerVariants = cva("w-full text-foreground", {
  variants: {
    variant: {
      card: "overflow-hidden rounded-2xl border border-solid border-border/85 bg-card shadow-[0_10px_34px_-18px_rgba(15,23,42,0.12)] dark:border-white/10 dark:shadow-[0_20px_48px_-18px_rgba(0,0,0,0.72)]",
      seamless: "bg-transparent p-0",
    },
  },
  defaultVariants: {
    variant: "card",
  },
});

export const SUBAGENT_FOCUS_RING =
  "outline-none focus-visible:border-ring focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export const SUBAGENTS_DEFAULT_ITEMS: AiSubagentItem[] = [
  {
    id: "sub-1",
    role: "Explore",
    task: "追踪会话创建链路",
    activity: '正在检索 "createSession"',
    status: "running",
    model: "Haiku 4.5",
    toolUses: 3,
    duration: "1.2s",
    steps: [
      {
        id: "s1",
        label: "读取 src/auth/session.ts",
        detail: "定位 Cookie 写入与 TTL 过期时间配置",
        status: "done",
      },
      {
        id: "s2",
        label: '搜索引用 "createSession"',
        detail: "已匹配 4 处登录与刷新调用入口",
        status: "running",
      },
    ],
  },
  {
    id: "sub-2",
    role: "Explore",
    task: "映射令牌刷新流程",
    activity: '正在检索 "/auth/refresh"',
    status: "running",
    model: "Haiku 4.5",
    toolUses: 2,
    duration: "0.9s",
    steps: [
      {
        id: "s3",
        label: "扫描 middleware/refresh.ts",
        detail: "检查并发刷新互斥锁与 401 重试竞态",
        status: "running",
      },
    ],
  },
  {
    id: "sub-3",
    role: "General",
    task: "排查近期鉴权变更",
    activity: "等待前序检索汇总",
    status: "queued",
    model: "Sonnet 4.5",
    steps: [
      {
        id: "s4",
        label: "等待前序探索结果汇总",
        detail: "将比对最近 10 次 auth 目录提交记录",
        status: "running",
      },
    ],
  },
];
