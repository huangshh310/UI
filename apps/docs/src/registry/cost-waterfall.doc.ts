import type { ComponentDoc } from "./registry.types";

export const COST_WATERFALL_DOC: ComponentDoc = {
  slug: "cost-waterfall",
  name: "Cost Waterfall",
  description:
    "沿运行顺序查看每次模型调用、工具调用和子智能体的累计开销。数据由使用者提供并可经 adapter 转换，支持加载 / 空 / 错误状态、费用与 token 视图切换、定位最贵步骤与展开详情。",
  category: "ai",
  registryName: "cost-waterfall",
  createdAt: "2026-12-14",
  usage: `import { CostWaterfall, type CostWaterfallData } from "@/components/ui/cost-waterfall";

interface TraceResponse {
  runName: string;
  spans: { id: string; name: string; kind: "llm" | "tool" | "agent"; ok: boolean; usd: number; ms: number }[];
}

const toWaterfallData = (res: TraceResponse): CostWaterfallData => ({
  task: res.runName,
  steps: res.spans.map((span) => ({
    id: span.id,
    name: span.name,
    kind: span.kind,
    status: span.ok ? "done" : "failed",
    cost: span.usd,
    duration: span.ms,
  })),
});

export function RunCost({ response, isLoading, error, refetch }: {
  response?: TraceResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <CostWaterfall
      data={response}
      adapter={toWaterfallData}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      formatValue={(amount) => \`$\${amount.toFixed(3)}\`}
      onOpenChange={(id, step) => console.log(id, step)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "费用与用量回放",
      description:
        "从规划、检索回放到保存报告。点击最高开销步骤查看提示词和回复，展开 Reviewer 查看失败的链接检查，切换 Tokens 比较输入与输出用量。",
      file: "cost-waterfall/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏与计量切换在各状态下保持可见。",
      file: "cost-waterfall/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有 Trace 结构",
      description:
        "通过 adapter 转换后端原始追踪数据，并结合 formatValue 与 labels 定制币种与文案。",
      file: "cost-waterfall/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "CostWaterfallData | TSource",
      defaultValue: "—",
      description: "瀑布图数据（steps、可选 task 与 runStatus）；缺省或 steps 为空时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => CostWaterfallData",
      defaultValue: "—",
      description: "把自有接口数据转换为 CostWaterfallData；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时按步骤数据是否为空推导。",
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
      description: "面板标题，在非成功态保持可见。",
    },
    {
      name: "task",
      type: "ReactNode",
      defaultValue: "data.task",
      description: "覆盖标题右侧的任务说明。",
    },
    {
      name: "runStatus",
      type: '"running" | "done" | "failed"',
      defaultValue: "data.runStatus 或按步骤推断",
      description: "覆盖整次运行状态徽章，例如个别工具失败但任务已完成。",
    },
    {
      name: "mode",
      type: '"cost" | "tokens"',
      defaultValue: "—",
      description: "受控计量维度。",
    },
    {
      name: "defaultMode",
      type: '"cost" | "tokens"',
      defaultValue: '"cost"',
      description: "非受控初始计量维度。",
    },
    {
      name: "collapsed",
      type: "string[]",
      defaultValue: "—",
      description: "受控折叠的步骤 ID 列表；折叠只影响可见行，不改变汇总。",
    },
    {
      name: "defaultCollapsed",
      type: "string[]",
      defaultValue: "[]",
      description: "非受控初始折叠的步骤 ID 列表。",
    },
    {
      name: "openId",
      type: "string | null",
      defaultValue: "—",
      description: "受控展开详情的步骤 ID。",
    },
    {
      name: "defaultOpenId",
      type: "string | null",
      defaultValue: "null",
      description: "非受控初始展开详情的步骤 ID。",
    },
    {
      name: "maxHeight",
      type: "number",
      defaultValue: "—",
      description: "步骤区域的最大高度（px），超出后可滚动。",
    },
    {
      name: "formatValue",
      type: "(amount: number) => string",
      defaultValue: "formatWaterfallAmount",
      description: "覆盖费用数值格式化（默认不写死地区）。",
    },
    {
      name: "formatTokens",
      type: "(tokens: number) => string",
      defaultValue: "tokenCount",
      description: "覆盖 Token 数值格式化。",
    },
    {
      name: "formatDuration",
      type: "(ms: number) => string",
      defaultValue: "elapsedTime",
      description: "覆盖步骤耗时格式化（入参毫秒）。",
    },
    {
      name: "labels",
      type: "Partial<CostWaterfallLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖标题、列头、状态徽章、详情标签、读屏摘要与数据状态文案。",
    },
    {
      name: "onModeChange",
      type: '(mode: "cost" | "tokens") => void',
      defaultValue: "—",
      description: "切换计量维度时触发。",
    },
    {
      name: "onCollapsedChange",
      type: "(ids: string[]) => void",
      defaultValue: "—",
      description: "展开或折叠子步骤分支时返回新的折叠 ID 列表。",
    },
    {
      name: "onOpenChange",
      type: "(id: string | null, step?: CostStep) => void",
      defaultValue: "—",
      description: "打开步骤详情时返回步骤 ID 与步骤数据，关闭时 ID 为 null。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "Tab 依次进入计量切换、最高开销步骤和步骤树；点击最高开销会自动展开沿途分支并定位对应行。",
    "上下方向键逐行移动，Home 和 End 跳至两端；右键展开或进入子级，左键折叠或回到父级。",
    "Enter 或空格切换详情，Escape 关闭并返回步骤；加载态标记 aria-busy，错误态以 role='alert' 播报。",
  ],
};
