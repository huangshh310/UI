import type { ComponentDoc } from "./registry.types";

export const PLAN_USAGE_METER_DOC: ComponentDoc = {
  slug: "plan-usage-meter",
  name: "Usage Meter",
  description:
    "套餐配额与分类用量计量卡。数据由使用者提供并可经 adapter 从自有接口转换，支持周期切换、分段堆叠条、每日趋势、附属限额、加载 / 空 / 错误状态与升级、刷新等事件回调。",
  category: "commerce",
  registryName: "plan-usage-meter",
  usage: `import { PlanUsageMeter, type PlanUsageData } from "@/components/ui/plan-usage-meter";

// 业务接口返回的原始结构，字段命名由你的后端决定
interface QuotaResponse {
  quota: number;
  renewsAt: string;
  usage: { key: string; name: string; calls: number }[];
}

const toPlanUsage = (res: QuotaResponse): PlanUsageData => ({
  total: res.quota,
  resetAt: res.renewsAt,
  categories: res.usage.map((row) => ({ id: row.key, label: row.name, value: row.calls })),
});

export function UsageCard({ response, isLoading, error, refetch }: {
  response?: QuotaResponse;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <PlanUsageMeter
      title="套餐额度用量"
      plan="Pro 团队版"
      unit="次调用"
      data={response}
      adapter={toPlanUsage}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      onRefresh={refetch}
      onUpgrade={(state) => openBilling(state === "ok" ? "upgrade" : "top-up")}
    />
  );
}`,
  createdAt: "2026-12-20",
  specimens: [
    {
      slug: "basic",
      name: "Clean · 周期切换、刷新与升级事件",
      description:
        "受控周期切换；刷新、分类点击与升级按钮只触发回调，具体业务由使用者实现。上月数据达到 100% 时自动切换为补充额度按钮。",
      file: "plan-usage-meter/basic.tsx",
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动数据区域的加载骨架、空态与带重试的错误态；标题栏与刷新按钮在各状态下保持可见。",
      file: "plan-usage-meter/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有接口结构",
      description:
        "data 直接传入后端原始响应，adapter 转换为 PlanUsageData；同时演示 palette、formatValue 与 labels 覆盖。",
      file: "plan-usage-meter/adapter.tsx",
      directory: false,
    },
    {
      slug: "classic",
      name: "Classic · 达上限警示与大尺寸",
      description:
        'surface="classic" 与 size="lg"：外层托盘表面呈现 100% 超限状态与附属资源限额网格（含无限席位斜纹轨道）。',
      file: "plan-usage-meter/classic.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "PlanUsageData | TSource",
      defaultValue: "—",
      description: "用量数据：total、categories，可选 daily、limits、resetAt；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => PlanUsageData",
      defaultValue: "—",
      description: "把自有接口数据转换为 PlanUsageData；提供时 data 可以是任意结构。",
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
    { name: "title", type: "ReactNode", defaultValue: '"套餐用量"', description: "卡片标题。" },
    { name: "plan", type: "ReactNode", defaultValue: "—", description: "标题下方的套餐名称。" },
    { name: "unit", type: "string", defaultValue: '"积分"', description: "用量单位。" },
    {
      name: "periods",
      type: "PlanUsagePeriod[]",
      defaultValue: "—",
      description: "统计周期选项，提供时渲染周期切换。",
    },
    { name: "period", type: "string", defaultValue: "—", description: "受控的当前周期。" },
    {
      name: "defaultPeriod",
      type: "string",
      defaultValue: "periods[0].id",
      description: "非受控的初始周期。",
    },
    {
      name: "warnAt",
      type: "number",
      defaultValue: "0.8",
      description: "进入预警状态的已用比例。",
    },
    {
      name: "surface",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description: "视觉表面。",
    },
    {
      name: "size",
      type: '"sm" | "md" | "lg"',
      defaultValue: '"md"',
      description: "尺寸：最大宽度、内边距与主数字字号。",
    },
    {
      name: "palette",
      type: "readonly string[]",
      defaultValue: "按 surface 取色",
      description: "分类未指定 color 时依次使用的颜色。",
    },
    {
      name: "formatValue",
      type: "(value: number, decimals: number) => string",
      defaultValue: "千分位分组",
      description: "覆盖全部数值格式化。",
    },
    {
      name: "labels",
      type: "Partial<PlanUsageMeterLabels>",
      defaultValue: "中文默认文案",
      description: "覆盖组件内部文案（剩余、已达上限、升级、刷新、重置时间与状态文案等）。",
    },
    {
      name: "onPeriodChange",
      type: "(id: string) => void",
      defaultValue: "—",
      description: "切换统计周期时触发。",
    },
    {
      name: "onUpgrade",
      type: "(state: PlanUsageState) => void",
      defaultValue: "—",
      description: "底部行动按钮：正常态为升级套餐，预警与超限态为补充额度；未提供时不渲染按钮。",
    },
    {
      name: "onRefresh",
      type: "() => void",
      defaultValue: "—",
      description: "提供时标题栏渲染刷新按钮，加载态自动禁用。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
    {
      name: "onCategorySelect",
      type: "(category: PlanUsageCategory) => void",
      defaultValue: "—",
      description: "点击分段或分类图例时回调原始分类数据。",
    },
    {
      name: "onDaySelect",
      type: "(day: PlanUsageDay) => void",
      defaultValue: "—",
      description: "点击每日趋势柱时回调当日数据。",
    },
  ],
  accessibility: [
    "卡片以标题作为可访问名称（aria-labelledby），加载态标记 aria-busy，错误态以 role=alert 播报。",
    "周期切换组使用 fieldset + aria-pressed，分段堆叠条与每日趋势柱条均带完整 aria-label 读数。",
    "超限状态除颜色外同时显示圆点与「已达上限」文字，符合 WCAG 非纯色传达准则；动效遵循 prefers-reduced-motion。",
  ],
};
