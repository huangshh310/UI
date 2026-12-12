import { AgentActivityLogBasic } from "@/demos/agent-activity-log/basic";
import type { ComponentDoc } from "./registry.types";

export const AGENT_ACTIVITY_LOG_DOC: ComponentDoc = {
  slug: "agent-activity-log",
  name: "Agent Activity Log",
  description:
    "按时间查看智能体的操作、文件变更和测试结果。子任务沿独立分支展开，在合并点回到主线。需要确认时，可以直接在日志中答复。",
  category: "ai",
  registryName: "agent-activity-log",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  usage: `"use client";

import { useState } from "react";
import { AgentActivityLog, type AgentActivityEntry } from "@/components/ui/agent-activity-log";

export function Demo() {
  const [entries, setEntries] = useState<AgentActivityEntry[]>([
    { id: "1", kind: "tool", action: "分配验证任务" },
    { id: "2", kind: "test", thread: "checks", action: "测试通过" },
    { id: "3", kind: "ask", merges: ["checks"], action: "确认发布吗？" },
  ]);
  return (
    <AgentActivityLog
      task="版本发布"
      entries={entries}
      onAnswer={(entry, answer) => setEntries(current => current.map(item =>
        item.id === entry.id ? { ...item, answer } : item
      ))}
    />
  );
}`,
  createdAt: "2026-12-12",
  specimens: [
    {
      slug: "basic",
      name: "并行开发与发布审批",
      description: "观察两个子任务的分支与合并，或跳到审批选择批准或暂缓。示例只更新本地记录。",
      file: "agent-activity-log/basic.tsx",
      Demo: AgentActivityLogBasic,
    },
  ],
  api: [
    {
      name: "entries",
      type: "readonly AgentActivityEntry[]",
      defaultValue: "必填",
      description:
        "按时间排列，每条记录包含唯一的 id、kind 和 action。可指定 agent、group、at、chip、after、quote、badge 及 answer。",
    },
    {
      name: "kind",
      type: '"read" | "edit" | "tool" | "message" | "test" | "ask" | "done" | "error"',
      defaultValue: "必填",
      description: "记录类型。ask 可请求审批，error 显示错误标记。",
    },
    {
      name: "thread / merges",
      type: "string / readonly string[]",
      defaultValue: "省略",
      description: "同一子任务使用相同的 thread 标识。主线事件通过 merges 指定要合并的子任务标识。",
    },
    {
      name: "status",
      type: '"running" | "done" | "failed"',
      defaultValue: '"done"',
      description: "运行中的记录显示动态节点，失败时显示文字提示。",
    },
    {
      name: "chip",
      type: "{ label: string; icon?: ReactNode; href?: string }",
      defaultValue: "省略",
      description: "文件或工具标签。仅 HTTP 和 HTTPS 地址可在新标签页打开。",
    },
    {
      name: "agents",
      type: "readonly AgentActivityAgent[]",
      defaultValue: "省略",
      description:
        "通过 id 对应记录中的 agent。name 为显示名，color 设置图标颜色，person 标记人工参与者。",
    },
    {
      name: "onAnswer",
      type: "(entry: AgentActivityEntry, answer: AgentActivityAnswer) => void",
      defaultValue: "省略",
      description:
        "选择批准或暂缓时触发，调用方将 approved 或 denied 写回对应记录的 answer。省略时仅展示问题。",
    },
    {
      name: "title / task",
      type: "string",
      defaultValue: "活动日志 / 省略",
      description: "标题与任务名称。窄屏保留标题和活动状态。",
    },
    {
      name: "formatTime",
      type: "(at: Date) => string",
      defaultValue: "本地时分",
      description: "格式化每条记录的 at，接受毫秒时间戳或 Date。",
    },
    {
      name: "empty",
      type: "ReactNode",
      defaultValue: "暂无活动",
      description: "没有记录时显示的内容。",
    },
  ],
  accessibility: [
    "使用 Tab 聚焦日志，方向键滚动。向上阅读时暂停跟随，回到底部后继续跟随新记录。",
    "链接和审批按钮支持键盘操作。读屏软件会读出事件类型与运行状态。",
    "开启减弱动态效果时停止节点脉冲和文字动画。",
  ],
};
