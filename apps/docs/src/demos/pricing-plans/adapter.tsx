"use client";

import { PricingPlans } from "@matt-ui/motion";

interface CloudBillingApi {
  headline: string;
  caption: string;
  tiers: readonly {
    code: string;
    label: string;
    tag?: string;
    monthlyCny: number | "custom";
    yearlyCny: number | "custom";
    quota: string;
    members: string;
    cta?: string;
    perks: readonly { text: string; enabled: boolean }[];
  }[];
}

const CNY_API_RESPONSE: CloudBillingApi = {
  headline: "云算力订阅方案",
  caption: "按需弹性扩展，随时可升降级。",
  tiers: [
    {
      code: "dev",
      label: "研发版",
      monthlyCny: 199,
      yearlyCny: 159,
      quota: "50 万次调用",
      members: "5 人",
      perks: [
        { text: "自动化 CI/CD 流水线", enabled: true },
        { text: "私有网络隔离", enabled: false },
        { text: "工单技术支持", enabled: true },
      ],
    },
    {
      code: "team",
      label: "团队版",
      tag: "最受欢迎",
      monthlyCny: 699,
      yearlyCny: 549,
      quota: "300 万次调用",
      members: "25 人",
      perks: [
        { text: "自动化 CI/CD 流水线", enabled: true },
        { text: "私有网络隔离", enabled: true },
        { text: "专属技术群支持", enabled: true },
      ],
    },
    {
      code: "enterprise",
      label: "政企定制版",
      monthlyCny: "custom",
      yearlyCny: "custom",
      quota: "按需定制",
      members: "不限",
      cta: "预约方案顾问",
      perks: [
        { text: "自动化 CI/CD 流水线", enabled: true },
        { text: "私有网络隔离与等保审计", enabled: true },
        { text: "7×24 SLA 驻场保障", enabled: true },
      ],
    },
  ],
};

export default function PricingPlansAdapterDemo() {
  return (
    <div className="mx-auto w-full max-w-[880px]">
      <PricingPlans
        data={CNY_API_RESPONSE}
        adapter={(source) => ({
          title: source.headline,
          subtitle: source.caption,
          currency: "CNY",
          plans: source.tiers.map((tier) => ({
            id: tier.code,
            name: tier.label,
            badge: tier.tag,
            monthlyPrice: tier.monthlyCny,
            yearlyPrice: tier.yearlyCny,
            ctaLabel: tier.cta,
            limits: [
              { label: "月度配额", value: tier.quota },
              { label: "席位上限", value: tier.members },
            ],
            features: tier.perks.map((perk) => ({ label: perk.text, included: perk.enabled })),
          })),
        })}
      />
    </div>
  );
}
