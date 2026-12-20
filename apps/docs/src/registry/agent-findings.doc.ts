import type { ComponentDoc } from "./registry.types";

export const AGENT_FINDINGS_DOC: ComponentDoc = {
  slug: "agent-findings",
  name: "Agent Findings",
  description:
    "跟踪多个智能体的检查进度，按严重程度统计问题。数据由使用者提供并可经 adapter 从自有接口转换；最新发现从顶部滑入，选择智能体可筛选（支持受控），支持加载 / 空 / 错误状态与打开回调。",
  category: "ai",
  registryName: "agent-findings",
  usage: `import { useState } from "react";
import { AgentFindings, type AgentFindingsData } from "@/components/ui/agent-findings";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface ReviewReport {
  workers: { id: string; name: string; completed: number; planned: number }[];
  issues: { id: string; workerId: string; summary: string; level: "P0" | "P1" | "P2"; createdMs: number }[];
}

const LEVELS = { P0: "critical", P1: "warning", P2: "note" } as const;
const toFindings = (report: ReviewReport): AgentFindingsData => ({
  agents: report.workers.map((w) => ({ id: w.id, name: w.name, done: w.completed, total: w.planned })),
  findings: report.issues.map((i) => ({
    id: i.id,
    agentId: i.workerId,
    title: i.summary,
    severity: LEVELS[i.level],
    at: i.createdMs,
  })),
});

export function Review({ report, isLoading, error, refetch, openIssue }: {
  report?: ReviewReport;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openIssue: (id: string) => void;
}) {
  const [filter, setFilter] = useState<string | null>(null);
  return (
    <AgentFindings
      title="结算检查"
      data={report}
      adapter={toFindings}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      filter={filter}
      onFilterChange={setFilter}
      onOpen={(finding) => openIssue(finding.id)}
    />
  );
}`,
  createdAt: "2026-12-13",
  specimens: [
    {
      slug: "basic",
      name: "结算流程检查",
      description:
        "四个智能体并行完成 64 项检查。点击智能体筛选发现，再次点击恢复全部。打开问题可查看文件位置和处理建议，关闭后继续回放。",
      file: "agent-findings/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动智能体列表与发现区域的加载骨架、空态与带重试的错误态；标题栏在各状态下保持可见。",
      file: "agent-findings/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入检查报告与受控筛选",
      description:
        "data 直接传入后端检查报告，adapter 转换为 AgentFindingsData；同时演示受控 filter 与 labels 覆盖（英文文案、相对时间）。",
      file: "agent-findings/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AgentFindingsData | TSource",
      defaultValue: "—",
      description:
        "{ agents, findings }：agents 每项包含 id、name、done、total，可提供 model、avatar、step、status；findings 每项包含 id、agentId、title、severity、毫秒时间戳 at，可提供 location。agents 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AgentFindingsData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AgentFindingsData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有数据为 success，无数据为 empty。",
    },
    {
      name: "error",
      type: "ReactNode",
      defaultValue: "—",
      description: "错误态展示的错误信息。",
    },
    {
      name: "loadingState",
      type: "ReactNode",
      defaultValue: "骨架",
      description: "替换默认加载态。",
    },
    {
      name: "emptyState",
      type: "ReactNode",
      defaultValue: "空态卡片",
      description: "替换默认空态。",
    },
    {
      name: "errorState",
      type: "ReactNode",
      defaultValue: "错误提示",
      description: "替换默认错误态。",
    },
    {
      name: "title",
      type: "ReactNode",
      defaultValue: "labels.title",
      description: "顶部标题。",
    },
    {
      name: "rows",
      type: "number",
      defaultValue: "4",
      description: "筛选后按时间从新到旧显示的最大条数，最少一条。",
    },
    {
      name: "now",
      type: "number",
      defaultValue: "系统时间",
      description: "用于计算相对时间的毫秒时间戳。传入后由调用方推进时钟。",
    },
    {
      name: "filter",
      type: "string | null",
      defaultValue: "—",
      description: "受控的筛选智能体 id，null 表示显示全部。",
    },
    {
      name: "defaultFilter",
      type: "string | null",
      defaultValue: "null",
      description: "非受控的初始筛选。",
    },
    {
      name: "labels",
      type: "Partial<AgentFindingsLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖组件内部文案（标题、状态名、严重程度、检查计数、相对时间、空发现与状态文案等）。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根容器附加样式。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onFilterChange",
      type: "(agentId: string | null) => void",
      defaultValue: "—",
      description: "点击智能体或清除筛选时触发。",
    },
    {
      name: "onOpen",
      type: "(finding: Finding) => void",
      defaultValue: "—",
      description: "打开条目时收到原始记录。省略时条目只读。",
    },
  ],
  accessibility: [
    "使用 Tab 移动焦点，按回车键或空格键切换筛选、清除筛选或打开问题。",
    "智能体按钮通过 aria-pressed 表示选中状态。新发现通过礼貌实时区域播报，严重程度同时提供文字。",
    "组件宽度不足 480px 时隐藏检查计数与位置。减弱动态效果时关闭位移动画，示例停在完成状态。",
    "加载态标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报，标题栏在各状态下保持可见。",
  ],
};
