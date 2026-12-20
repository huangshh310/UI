/**
 * PricingBlock 示例数据。正式组件不内置任何套餐数据，这里的数据只服务于展示站示例。
 */
import type { PricingBlockItem } from "@matt-ui/motion";

export const PRICING_TIERS: PricingBlockItem[] = [
  {
    id: "starter",
    name: "个人版",
    description: "日常创作与个人轻量项目使用。",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: ["无限个人文档与画板", "多端实时云同步", "基础导出与分享链接"],
    ctaLabel: "免费开始",
    highlightNote: "永久免费，无需绑定信用卡",
  },
  {
    id: "pro",
    name: "专业版",
    description: "为独立创作者与精致产品团队打造。",
    monthlyPrice: 199,
    yearlyPrice: 159,
    recommended: true,
    features: ["无限制 AI 写作与灵感助手", "自定义品牌域名与主题", "版本历史回溯与优先支持"],
    ctaLabel: "升级专业版",
    highlightNote: "包含 14 天无门槛试用",
  },
  {
    id: "enterprise",
    name: "团队版",
    description: "多人实时协作与高级权限管理。",
    monthlyPrice: 699,
    yearlyPrice: 559,
    features: ["无限团队成员与共享空间", "企业单点登录（SSO）", "专属客户经理与 SLA 保障"],
    ctaLabel: "联系我们",
    highlightNote: "支持对公发票与定制部署",
  },
];

export const TEAM_TIERS: PricingBlockItem[] = [
  {
    id: "open",
    name: "开源社区版",
    description: "MIT 许可，零限制商用与源码二次定制。",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: ["全部 71 个组件与区块源码", "浅色与深色语义 Token", "社区 Issue 支持"],
    ctaLabel: "立即使用",
    highlightNote: "永久免费开源",
  },
  {
    id: "team",
    name: "团队协作版",
    description: "包含私有 Registry 托管与设计 Token 自动同步。",
    monthlyPrice: 299,
    yearlyPrice: 239,
    recommended: true,
    badge: "团队推荐",
    features: ["私有 Registry 与访问令牌管理", "CI 自动对比度与 axe 门禁", "设计系统架构师支持"],
    ctaLabel: "开通团队版",
    highlightNote: "按年付节省 ¥720 / 年",
  },
  {
    id: "scale",
    name: "规模化定制",
    description: "面向多产品线集团的专属组件工程支持。",
    monthlyPrice: 899,
    yearlyPrice: 719,
    features: ["多品牌主题包统一发版", "专属内网私有化部署", "7×24 SLA 响应"],
    ctaLabel: "预约演示",
    highlightNote: "支持专属合同与私有化交付",
  },
];

export const SAAS_TIERS: PricingBlockItem[] = [
  {
    id: "hobby",
    name: "Hobby",
    description: "独立开发者与个人实验项目起步首选。",
    monthlyPrice: 0,
    yearlyPrice: 0,
    features: ["100 GB 全球边缘流量", "自动 HTTPS 与预览部署", "社区论坛与文档支持"],
    ctaLabel: "免费部署",
    highlightNote: "个人项目永久免费",
  },
  {
    id: "pro",
    name: "Pro",
    description: "高速迭代的产品团队与正式商业站点。",
    monthlyPrice: 24,
    yearlyPrice: 19,
    recommended: true,
    badge: "最具性价比",
    features: ["1 TB 边缘网络与函数并发", "自定义团队协作与回滚快照", "实时性能追踪与告警集成"],
    ctaLabel: "开启 14 天试用",
    highlightNote: "按席位计费 · 随时升降档",
  },
  {
    id: "enterprise",
    name: "Enterprise",
    description: "金融与大型组织级安全合规与专属集群。",
    monthlyPrice: 99,
    yearlyPrice: 79,
    features: ["独立边缘隔离与多活容灾", "SAML SSO 与细粒度审计日志", "99.99% SLA 与专属架构师"],
    ctaLabel: "联系企业顾问",
    highlightNote: "支持年度框架协议",
  },
];

/** 模拟计费后端返回的原始结构：金额以分为单位、字段命名与组件数据模型不同，由 adapter 负责转换 */
export interface PlanCatalogResponse {
  currency: string;
  plans: {
    sku: string;
    display_name: string;
    summary: string;
    unit_amount: { month: number; year: number };
    entitlements: string[];
    featured: boolean;
  }[];
}

export const PLAN_CATALOG_RESPONSE: PlanCatalogResponse = {
  currency: "USD",
  plans: [
    {
      sku: "plan_basic",
      display_name: "Basic",
      summary: "For side projects and prototypes.",
      unit_amount: { month: 900, year: 720 },
      entitlements: ["3 projects", "Community support"],
      featured: false,
    },
    {
      sku: "plan_growth",
      display_name: "Growth",
      summary: "For teams shipping every week.",
      unit_amount: { month: 4900, year: 3900 },
      entitlements: ["Unlimited projects", "Audit log", "Priority support"],
      featured: true,
    },
  ],
};

export const toPricingTiers = (response: PlanCatalogResponse): PricingBlockItem[] =>
  response.plans.map((plan) => ({
    id: plan.sku,
    name: plan.display_name,
    description: plan.summary,
    monthlyPrice: plan.unit_amount.month / 100,
    yearlyPrice: plan.unit_amount.year / 100,
    features: plan.entitlements,
    ctaLabel: `Choose ${plan.display_name}`,
    recommended: plan.featured,
  }));
