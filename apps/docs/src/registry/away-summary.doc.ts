import { AwaySummaryBasic } from "@/demos/away-summary/basic";
import { AwaySummaryClock } from "@/demos/away-summary/clock";
import type { ComponentDoc } from "./registry.types";

export const AWAY_SUMMARY_DOC: ComponentDoc = {
  slug: "away-summary",
  name: "AwaySummary",
  category: "ai",
  registryName: "away-summary",
  createdAt: "2026-12-13",
  dependencies: ["lucide-react", "clsx", "tailwind-merge"],
  description:
    "嵌入对话线程的「离开期间」摘要卡片。按待决定、失败、已完成排序展示后台动态，支持单行异步操作、展开更多与一键折叠为单行分隔线。",
  usage: `import { AwaySummary, type AwayItem } from "@/components/ui/away-summary";

const items: AwayItem[] = [
  { id: "ingest", title: "数据接入管道", kind: "needs-you", detail: "等待确认：使用 Kafka 还是 SQS？" },
  { id: "billing", title: "账单同步", kind: "failed", detail: "失败：Stripe 接口限流" },
  { id: "auth", title: "鉴权模块重构", kind: "done", detail: "已提交 PR #482" },
];

export function Thread() {
  return (
    <AwaySummary
      since={lastSeenAt}
      items={items}
      onAction={(id) => openTask(id)}
      onDismiss={() => markSeen()}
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
      Demo: AwaySummaryBasic,
    },
    {
      slug: "clock",
      name: "时钟起点、无操作行与长按钮截断",
      description:
        "使用 timeStyle='clock' 展示起始时刻；无 detail 行居中对齐状态图标；支持 action={false} 隐藏按钮与超长按钮文案省略。",
      file: "away-summary/clock.tsx",
      Demo: AwaySummaryClock,
      directory: false,
    },
  ],
  api: [
    {
      name: "since",
      type: "Date | number | string",
      defaultValue: "必填",
      description: "用户离开的时间点，用于计算离开时长或展示起始时刻。",
    },
    {
      name: "items",
      type: "readonly AwayItem[]",
      defaultValue: "必填",
      description: "后台动态列表，初始按待决定、失败、已完成排序，状态更新时保持原槽位不跳动。",
    },
    {
      name: "onAction",
      type: "(id: string, item: AwayItem) => void | Promise<unknown>",
      defaultValue: "-",
      description: "点击单行操作按钮触发；返回 Promise 时按钮展示加载态并保持可聚焦。",
    },
    {
      name: "onDismiss",
      type: "() => void",
      defaultValue: "-",
      description: "点击「知道了」时触发，用于记录用户已阅读。",
    },
    {
      name: "collapsed / defaultCollapsed / onCollapsedChange",
      type: "boolean / boolean / (collapsed: boolean) => void",
      defaultValue: "false",
      description: "控制卡片是否折叠为单行分隔线，支持受控与非受控模式。",
    },
    {
      name: "limit",
      type: "number",
      defaultValue: "5",
      description: "默认展示的行数上限，超出部分收进「展开其余 N 项」。",
    },
    {
      name: "timeStyle / now",
      type: '"duration" | "clock" / Date | number',
      defaultValue: '"duration" / 当前时钟',
      description: "时长或起始时刻显示模式；未传 now 时每 30 秒自动刷新。",
    },
    {
      name: "labels",
      type: "Partial<AwaySummaryLabels>",
      defaultValue: "内置中文默认文案",
      description: "覆盖标题、状态计数、默认操作词、展开/收起及分隔线文案。",
    },
  ],
  accessibility: [
    "卡片为带标题语义的 article，操作列表使用 ul/li，每行附带不可见状态前缀避免仅靠颜色区分。",
    "每个行操作按钮的 aria-label 包含动作与任务名；异步加载期间使用 aria-disabled 与 aria-busy 保持键盘焦点不丢失。",
    "折叠区域设置 inert 避免焦点落入隐藏控件；按 Esc 或「知道了」折叠时焦点移至分隔线，重新展开时恢复到先前操作按钮。",
    "展开其余行时焦点自动移至首条新展开行的操作按钮；任务状态变化通过原生 output 的 aria-live='polite' 实时播报。",
  ],
};
