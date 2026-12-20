import type { ComponentDoc } from "./registry.types";

export const PRICING_BLOCK_DOC: ComponentDoc = {
  slug: "pricing-block",
  name: "Pricing Block",
  description:
    "由 StretchSwitch 计费周期开关与 NumberFlow 滚动数字组合的定价区块。套餐数据由使用者提供并可经 adapter 转换，支持受控计费周期、反色主推 / 品牌蓝聚光 / 极简发丝三种视觉变体、加载 / 空 / 错误状态与选择套餐回调。",
  category: "blocks",
  registryName: "pricing-block",
  usage: `import { PricingBlock, type PricingBlockItem } from "@/components/ui/pricing-block";

// 计费后端返回的原始结构，字段命名由你的后端决定
interface PlanCatalog {
  plans: { sku: string; title: string; cents: { month: number; year: number }; perks: string[] }[];
}

const toTiers = (res: PlanCatalog): PricingBlockItem[] =>
  res.plans.map((plan) => ({
    id: plan.sku,
    name: plan.title,
    monthlyPrice: plan.cents.month / 100,
    yearlyPrice: plan.cents.year / 100,
    features: plan.perks,
    ctaLabel: \`选择 \${plan.title}\`,
  }));

export function Pricing({ catalog, isLoading, error, refetch }: {
  catalog?: PlanCatalog;
  isLoading: boolean;
  error?: string;
  refetch: () => void;
}) {
  return (
    <PricingBlock
      data={catalog}
      adapter={toTiers}
      status={isLoading ? "loading" : error ? "error" : undefined}
      error={error}
      onRetry={refetch}
      defaultCycle="yearly"
      discountBadge="年付省 20%"
      onCycleChange={(cycle) => track("pricing_cycle", cycle)}
      onSelectPlan={(id, cycle) => startCheckout(id, cycle)}
    />
  );
}`,
  createdAt: "2026-11-22",
  specimens: [
    {
      slug: "basic",
      name: "三档订阅对比与年付折扣",
      description: "切换按月/按年时价格按位平滑滚动，推荐档采用高对比反色卡片与胶囊优惠条。",
      file: "pricing-block/basic.tsx",
    },
    {
      slug: "compact",
      name: "开源与企业定制三档方案",
      description: '通过自定义 data、variant="minimal" 与 compact 紧凑间距展示团队定制方案。',
      file: "pricing-block/compact.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 加载、空、错误与成功",
      description:
        "status 驱动套餐区域的加载骨架、空态与带重试的错误态；计费周期开关在各状态下保持可见。",
      file: "pricing-block/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 接入自有计费接口",
      description:
        "data 直接传入后端原始响应，adapter 转换为 PricingBlockItem[]；同时演示受控 cycle、formatValue 与 labels 覆盖。",
      file: "pricing-block/adapter.tsx",
      directory: false,
    },
    {
      slug: "spotlight",
      name: "品牌蓝描边聚光与美元计费",
      description:
        '使用 variant="spotlight"、defaultCycle="yearly" 与 currency="$"，呈现高对比聚光主推档。',
      file: "pricing-block/spotlight.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "data",
      type: "PricingBlockItem[] | TSource",
      defaultValue: "—",
      description:
        "套餐档位：id、name、monthlyPrice、yearlyPrice、features、ctaLabel，可选 description、recommended、badge、highlightNote、periodLabel；缺省时进入空态。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => PricingBlockItem[]",
      defaultValue: "—",
      description: "把自有接口数据转换为 PricingBlockItem[]；提供时 data 可以是任意结构。",
    },
    {
      name: "status",
      type: '"loading" | "empty" | "error" | "success"',
      defaultValue: "按 data 推导",
      description: "数据状态；省略时有套餐为 success，无套餐为 empty。",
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
      name: "variant",
      type: '"default" | "spotlight" | "minimal"',
      defaultValue: '"default"',
      description: "推荐档视觉风格：反色主推、品牌蓝聚光或极简发丝。",
    },
    {
      name: "cycle",
      type: '"monthly" | "yearly"',
      defaultValue: "—",
      description: "受控的计费周期。",
    },
    {
      name: "defaultCycle",
      type: '"monthly" | "yearly"',
      defaultValue: '"monthly"',
      description: "非受控的初始计费周期。",
    },
    {
      name: "currency",
      type: "string",
      defaultValue: '"¥"',
      description: "价格货币前缀；提供 formatValue 时不使用。",
    },
    {
      name: "formatValue",
      type: "(value: number, cycle: BillingCycle) => string",
      defaultValue: "千分位整数",
      description: "覆盖价格格式化（含货币符号）。",
    },
    {
      name: "discountBadge",
      type: "ReactNode",
      defaultValue: "—",
      description: "计费开关旁的优惠角标，省略时不渲染。",
    },
    {
      name: "compact",
      type: "boolean",
      defaultValue: "false",
      description: "紧凑密度模式，缩小内边距与间距。",
    },
    {
      name: "labels",
      type: "Partial<PricingBlockLabels>",
      defaultValue: "DEFAULT_PRICING_BLOCK_LABELS",
      description: "覆盖内部文案：周期名称、推荐角标、价格后缀、默认说明与状态文案。",
    },
    {
      name: "className",
      type: "string",
      defaultValue: "—",
      description: "根节点类名，其余原生 div 属性同样透传。",
    },
    {
      name: "onCycleChange",
      type: "(cycle: BillingCycle) => void",
      defaultValue: "—",
      description: "切换计费周期时触发。",
    },
    {
      name: "onSelectPlan",
      type: "(tierId: string, cycle: BillingCycle, tier: PricingBlockItem) => void",
      defaultValue: "—",
      description: "点击套餐按钮时回调；未提供时不渲染套餐按钮。",
    },
    {
      name: "onRetry",
      type: "() => void",
      defaultValue: "—",
      description: "提供时错误态渲染重试按钮。",
    },
  ],
  accessibility: [
    "周期开关复用 StretchSwitch 完整 switch 语义，价格滚动由 NumberFlow 提供完整无障碍读数。",
    "加载态标记 aria-busy 并提供读屏文案，错误态以 role=alert 播报并可重试；未提供 onSelectPlan 时不渲染套餐按钮。",
    "所有套餐 CTA 按钮使用单层高对比焦点环，浅深双主题下均通过 WCAG AA 对比度检查。",
  ],
};
