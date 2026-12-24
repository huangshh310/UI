import type { ComponentDoc } from "./registry.types";

export const PRICING_PLANS_DOC: ComponentDoc = {
  slug: "pricing-plans",
  name: "Pricing Plans",
  description:
    "多档位订阅定价方案区块：提供月付/年付自适应分段滑块、自动计算最高年付折扣徽章、逐位模糊滚动价格动画、核心限额清单及单卡可独立折叠的集成与功能对比详情。",
  category: "blocks",
  registryName: "pricing-plans",
  createdAt: "2026-12-24",
  usage: `import { PricingPlans, type PricingPlanItem } from "@/components/ui/pricing-plans";

const plans: PricingPlanItem[] = [
  {
    id: "starter",
    name: "起步版",
    monthlyPrice: 29,
    yearlyPrice: 24,
    limits: [{ label: "成员席位", value: "2" }],
    features: [{ label: "无限数据看板", included: true }],
  },
  {
    id: "growth",
    name: "成长版",
    badge: "推荐",
    monthlyPrice: 99,
    yearlyPrice: 79,
    limits: [{ label: "成员席位", value: "10" }],
    features: [{ label: "无限数据看板", included: true }],
  },
];

export function Example() {
  return (
    <PricingPlans
      title="选择适合的方案"
      subtitle="全部方案支持 14 天免费试用。"
      plans={plans}
      onSelectPlan={(plan, billing) => console.log(plan.id, billing)}
    />
  );
}`,
  specimens: [
    {
      slug: "basic",
      name: "Clean 极简三档订阅方案（默认）",
      description:
        "带自动折扣徽章（−20%）的月付/年付自适应滑块、逐位滚动价格、推荐档位蓝色微描边与黑底主 CTA、以及单卡可独立折叠的集成图标与功能清单。",
      file: "pricing-plans/basic.tsx",
    },
    {
      slug: "classic",
      name: "Classic 外托盘与限额前置布局",
      description:
        "浅灰外托盘配合 Classic 卡片结构（限额位于 CTA 按钮上方、推荐卡蓝色外光环与全部深色 CTA 按钮）。",
      file: "pricing-plans/classic.tsx",
      directory: false,
    },
    {
      slug: "states",
      name: "数据状态 · 成功、加载、空态与错误",
      description: "通过 status 切换加载骨架、空方案提示与带重试操作的错误视图。",
      file: "pricing-plans/states.tsx",
      directory: false,
    },
    {
      slug: "adapter",
      name: "Adapter · 人民币口径与定制报价方案",
      description:
        "通过 adapter 将外部计费接口映射为 PricingPlansData，同时展示 ISO 货币代码 CNY 与非数字定制报价（custom）。",
      file: "pricing-plans/adapter.tsx",
      directory: false,
    },
  ],
  api: [
    {
      name: "plans / data",
      type: "readonly PricingPlanItem[] | PricingPlansData",
      defaultValue: "—",
      description:
        "订阅方案列表（1–3 档并排、4 档 2×2 布局）；价格传 'custom' 时显示定制报价。也可通过 data + adapter 提供。",
    },
    {
      name: "adapter",
      type: "(source: TSource) => PricingPlansData",
      defaultValue: "—",
      description: "将外部业务数据结构转换为 PricingPlansData。",
    },
    {
      name: "variant",
      type: '"clean" | "classic"',
      defaultValue: '"clean"',
      description:
        "视觉风格变体：clean 为透明底多卡片与自动折扣徽章，classic 为浅灰托盘与限额前置结构。",
    },
    {
      name: "title / subtitle",
      type: "string",
      defaultValue: '"选择适合的方案" / —',
      description: "顶部居中主标题与副标题。",
    },
    {
      name: "defaultBilling / billing",
      type: '"monthly" | "yearly"',
      defaultValue: '"yearly"',
      description: "非受控或受控的计费周期；年付时自动提取所有方案中的最大折扣比例。",
    },
    {
      name: "currency",
      type: "string",
      defaultValue: '"$"',
      description: "货币符号（如 '$'、'¥'）或三字母 ISO 代码（如 'USD'、'CNY'）。",
    },
    {
      name: "defaultExpanded",
      type: "boolean",
      defaultValue: "true",
      description: "各方案卡片详情区初始是否展开，展开后支持逐卡独立收起与展开。",
    },
    {
      name: "onSelectPlan",
      type: "(plan: PricingPlanItem, billing: PricingBillingCycle) => void",
      defaultValue: "—",
      description: "点击任意方案 CTA 按钮时触发，同时仍会调用单卡自带的 plan.onSelect。",
    },
  ],
  accessibility: [
    "计费周期切换采用原生 radio 分组，支持单 Tab 停靠点与方向键直接切换；数字滚动区提供完整的 sr-only 价格文本避免拆字误读。",
    "每张卡片的详情折叠按钮声明 aria-expanded 与 aria-controls，收起时对折叠面板设置 aria-hidden 与 inert 防止焦点穿透。",
    "未包含功能项除短横线图标外同时提供读屏隐藏说明，全面遵守 prefers-reduced-motion 并兼容窄容器单列响应。",
  ],
};
