import type { ComponentDoc } from "./registry.types";

export const AWAY_SUMMARY_DOC: ComponentDoc = {
  slug: "away-summary",
  name: "AwaySummary",
  category: "ai",
  registryName: "away-summary",
  createdAt: "2026-12-13",
  description:
    "嵌入对话线程的「离开期间」摘要卡片。数据由使用者提供并可经 adapter 从自有接口转换；按待决定、失败、已完成排序展示后台动态，支持加载 / 空 / 错误状态、单行异步操作、展开更多与一键折叠为单行分隔线。",
  usage: `import { AwaySummary, type AwaySummaryData } from "@/components/ui/away-summary";

interface DigestResponse {
  lastSeenAt: string;
  runs: { id: string; name: string; state: "needs-you" | "failed" | "done"; detail?: string }[];
}

const toAwayData = (res: DigestResponse): AwaySummaryData => ({
  since: res.lastSeenAt,
  items: res.runs.map((run) => ({
    id: run.id,
    title: run.name,
    kind: run.state,
    detail: run.detail,
  })),
});

export function ThreadAwayCard({ response, isLoading, error, refetch, openTask, markSeen }: {
  response?: DigestResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
  openTask: (id: string) => Promise<void>;
  markSeen: () => void;
}) {
  return (
    <AwaySummary
      data={response}
      adapter={toAwayData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onAction={(id) => openTask(id)}
      onDismiss={markSeen}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "对话线程离开摘要",
      description:
        "展示离开时长、三类计数与 8 条后台任务。点击「去决定」或「重试」触发异步加载并就地转为已完成，点击「知道了」或按 Esc 折叠为单行分隔线。",
      file: "away-summary/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动动态列表区域的加载骨架、空态与带重试的错误态；标题栏与离开时长在各状态下保持可见。",
      file: "away-summary/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 AwaySummaryData；同时演示 formatDate 与英文 labels 覆盖。",
      file: "away-summary/adapter.tsx",
      directory: false,
    },
    {
      slug: "clock",
      name: "时钟起点、无操作行与长按钮截断",
      description:
        "使用 timeStyle='clock' 展示起始时刻；无 detail 行居中对齐状态图标；支持 action={false} 隐藏按钮与超长按钮文案省略。",
      file: "away-summary/clock.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "AwaySummaryData | TSource",
      defaultValue: "—",
      description: "离席摘要数据（since 与 items）或自有接口源数据；为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => AwaySummaryData",
      defaultValue: "—",
      description: "把自有接口数据转换为 AwaySummaryData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有条目为 success，无数据或空列表为 empty。",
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
      name: "since",
      type: "Date | number | string",
      defaultValue: "data.since",
      description: "用户离开的时间点，优先于 data.since；非成功态也可在标题栏展示。",
    },
    {
      name: "collapsed",
      type: "boolean",
      defaultValue: "—",
      description: "受控折叠状态，为 true 时折叠为单行分隔线。",
    },
    {
      name: "defaultCollapsed",
      type: "boolean",
      defaultValue: "false",
      description: "非受控模式的初始折叠状态。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "5",
      description: "默认展示的行数上限，超出部分收进「展开其余 N 项」。",
    },
    {
      name: "timeStyle",
      type: '"duration" | "clock"',
      defaultValue: '"duration"',
      description: "离开时长或起始时刻显示模式。",
    },
    {
      name: "now",
      type: "Date | number",
      defaultValue: "当前时钟",
      description: "计算离开时长的基准时间；未传时每 30 秒自动刷新。",
    },
    {
      name: "formatDate",
      type: "(since: Date, now: Date) => string",
      defaultValue: "内置时长 / 时钟格式",
      description: "覆盖标题与分隔线中的离开时间展示格式。",
    },
    {
      name: "labels",
      type: "Partial<AwaySummaryLabels>",
      defaultValue: "内置中文默认文案",
      description: "覆盖标题、状态计数、默认操作词、展开/收起、分隔线与数据状态文案。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onAction",
      type: "(id: string, item: AwaySummaryItem) => void | Promise<unknown>",
      defaultValue: "—",
      description:
        "点击单行操作按钮触发；未提供时不渲染行内操作按钮；返回 Promise 时按钮展示加载态。",
    },
    {
      name: "onDismiss",
      type: "() => void",
      defaultValue: "—",
      description: "点击「知道了」时触发，用于记录用户已阅读。",
    },
    {
      name: "onCollapsedChange",
      type: "(collapsed: boolean) => void",
      defaultValue: "—",
      description: "折叠状态变化时触发。",
    },
  ],
  accessibility: [
    "卡片为带标题语义的 article，加载态标记 aria-busy，错误态以 role=alert 播报；操作列表使用 ul/li，每行附带不可见状态前缀。",
    "每个行操作按钮的 aria-label 包含动作与任务名；异步加载期间使用 aria-disabled 与 aria-busy 保持键盘焦点不丢失。",
    "折叠区域设置 inert 避免焦点落入隐藏控件；按 Esc 或「知道了」折叠时焦点移至分隔线，重新展开时恢复到先前操作按钮。",
    "展开其余行时焦点自动移至首条新展开行的操作按钮；任务状态变化通过原生 output 的 aria-live='polite' 实时播报。",
  ],
};
