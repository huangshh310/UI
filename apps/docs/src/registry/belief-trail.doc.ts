import type { ComponentDoc } from "./registry.types";

export const BELIEF_TRAIL_DOC: ComponentDoc = {
  slug: "belief-trail",
  name: "BeliefTrail",
  category: "ai",
  registryName: "belief-trail",
  createdAt: "2026-12-13",
  description:
    "按阅读顺序展示每份资料如何改变智能体对同一问题的判断。资料由使用者经 data 提供并可经 adapter 转换，轨迹标出每次变化，读完后显示结论和置信度。",
  usage: `import { BeliefTrail, type BeliefTrailItem } from "@/components/ui/belief-trail";

interface ApiEvidence {
  id: string;
  headline: string;
  score?: number;
  note?: string;
}

const toTrailItems = (rows: ApiEvidence[]): BeliefTrailItem[] =>
  rows.map((row) => ({
    id: row.id,
    title: row.headline,
    belief: row.score,
    note: row.note,
  }));

export function Assessment({ evidence, isLoading, error, refetch }: {
  evidence?: ApiEvidence[];
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <BeliefTrail
      question="是否推迟上线？"
      data={evidence}
      adapter={toTrailItems}
      expected={6}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "逐条阅读",
      description: "切换三个模拟问题，查看支持和反对证据如何改变判断。悬停可查看来源及依据。",
      file: "belief-trail/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description: "status 驱动轨迹区域的加载骨架、空态与带重试的错误态；标题栏保持可见。",
      file: "belief-trail/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端证据列表，adapter 转换为 BeliefTrailItem[]；同时演示 labels 覆盖。",
      file: "belief-trail/adapter.tsx",
      directory: false,
    },
    {
      slug: "decision",
      name: "发布评估",
      description: "初始概率为 40%，自定义判断标签和测试助手标记。第一份资料链接至 W3C。",
      file: "belief-trail/decision.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "BeliefTrailItem[] | TSource",
      defaultValue: "—",
      description:
        "按阅读顺序传入 id、title，可选 domain、icon、href、note 和 belief（0 至 100，省略表示正在阅读）；缺省或为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => BeliefTrailItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 BeliefTrailItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按资料是否为空推导。",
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
      name: "expected",
      type: "number",
      defaultValue: "data.length",
      description: "计划阅读总数。预留未到达的资料和结论行。",
    },
    {
      name: "prior",
      type: "number",
      defaultValue: "50",
      description: "阅读第一份资料前的肯定概率。变化值按百分点计算。",
    },
    {
      name: "labels",
      type: "Partial<BeliefTrailLabels>",
      defaultValue: "中文默认文案",
      description:
        "覆盖轨迹两端、结论、阅读状态、读屏详情与数据状态文案；最终肯定概率在 45% 至 55% 时显示待定。",
    },
    {
      name: "agent",
      type: "BeliefTrailAgent",
      defaultValue: "—",
      description: "智能体标识、读屏名称和标记颜色；省略时不渲染读屏身份。",
    },
    {
      name: "title",
      type: "string",
      defaultValue: "labels.title",
      description: "卡片标题。",
    },
    {
      name: "question",
      type: "string",
      defaultValue: "—",
      description: "待判断的问题，卡片窄于 480px 时仅保留在无障碍名称中。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "阅读进度和结论由实时区域播报。来源列表会读出变化、当前概率和依据。",
    "加载态标记 aria-busy，错误态以 role=alert 播报；Tab 键只聚焦带有效 HTTP 或 HTTPS 链接的资料。",
    "减少动态效果时关闭轨迹动画，回放示例直接显示结论。",
  ],
};
