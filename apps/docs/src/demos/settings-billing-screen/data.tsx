/**
 * SettingsBillingScreen 展示站示例共用数据。
 */
import type { SettingsBillingScreenData } from "@matt-ui/screens";
import { APP_SHELL_SAMPLE_DATA } from "../app-shell-inset/data";

export { APP_SHELL_SAMPLE_DATA };

export const SETTINGS_BILLING_SAMPLE_DATA: SettingsBillingScreenData = {
  title: "账单与订阅",
  subtitle: "管理工作区订阅方案、计费周期、算力与审计附加包、开票信息与历史电子发票。",
  settingsNavTitle: "系统设置",
  activeSettingsSection: "billing",
  settingsSections: [
    { id: "general", label: "工作区通用", group: "工作区" },
    { id: "members", label: "成员与权限", group: "工作区", badge: "12" },
    { id: "billing", label: "账单与订阅", group: "工作区", badge: "Pro" },
    { id: "profile", label: "个人资料", group: "个人设置" },
    { id: "preferences", label: "偏好设置", group: "个人设置" },
    { id: "notifications", label: "通知设置", group: "个人设置" },
    { id: "privacy", label: "隐私与数据", group: "安全" },
  ],
  billingCycle: "monthly",
  yearlySavingsBadge: "省 20%",
  subscription: {
    planId: "team-pro",
    planName: "团队专业版",
    statusLabel: "正常生效",
    cycle: "monthly",
    upcomingAmount: 2379,
    currencySymbol: "¥",
    nextBillingDate: "2027-01-01",
    seatsUsed: 12,
    seatsTotal: 15,
    quotas: [
      {
        id: "quota-tokens",
        label: "月度智能体推理额度",
        used: 840,
        limit: 1000,
        unit: "万 Tokens",
        helper: "接近 85% 阈值，可开启额外算力包避免高峰期限速。",
      },
      {
        id: "quota-storage",
        label: "知识库向量索引存储",
        used: 34,
        limit: 50,
        unit: "GB",
      },
      {
        id: "quota-runs",
        label: "自动化工作流执行次数",
        used: 1920,
        limit: 2000,
        unit: "次",
        helper: "已达 96% 配额上限，建议升级至企业旗舰版或按需扩容。",
      },
    ],
  },
  plans: [
    {
      id: "starter",
      name: "基础协作版",
      description: "适合早期产品与研究小组的日常对话与文档协作。",
      monthlyPrice: 680,
      yearlyPrice: 6520,
      currencySymbol: "¥",
      features: ["最多 5 个活跃席位", "每月 200 万 Tokens 额度", "标准邮件支持"],
    },
    {
      id: "team-pro",
      name: "团队专业版",
      description: "面向成长型研发与运营团队的共享知识库与流程自动化。",
      monthlyPrice: 1980,
      yearlyPrice: 19000,
      currencySymbol: "¥",
      current: true,
      features: ["最多 15 个活跃席位", "每月 1000 万 Tokens 额度", "共享文件夹与权限矩阵"],
    },
    {
      id: "enterprise",
      name: "企业旗舰版",
      description: "支持大规模组织合规审计、专属 SLA 与自定义部署策略。",
      monthlyPrice: 4980,
      yearlyPrice: 47800,
      currencySymbol: "¥",
      badge: "推荐",
      features: ["不限团队席位", "每月 5000 万 Tokens 额度", "专属客户成功与审计接口"],
    },
  ],
  addons: [
    {
      id: "addon-compute",
      name: "弹性算力扩容包（+500 万 Tokens）",
      description: "当月度主配额耗尽前自动平滑扩容，按周期结算。",
      monthlyPrice: 399,
      yearlyPrice: 3820,
      currencySymbol: "¥",
      enabled: true,
    },
    {
      id: "addon-audit",
      name: "企业合规审计与归档包",
      description: "支持 365 天操作审计日志留存与定时加密导出。",
      monthlyPrice: 499,
      yearlyPrice: 4780,
      currencySymbol: "¥",
      enabled: false,
    },
  ],
  billingAddress: {
    companyName: "星辰数科有限公司",
    taxId: "91310115MA1K38889X",
    email: "billing@nova.example",
    addressLine: "世纪大道 100 号 18 层",
    cityRegion: "上海 · 浦东新区",
    postalCode: "200120",
    country: "中国",
  },
  paymentMethod: {
    id: "pm-corp-card",
    brand: "企业信用卡",
    last4: "4242",
    holderName: "星辰数科财务部",
    expiry: "09/28",
    isDefault: true,
  },
  invoices: [
    {
      id: "inv-2026-12",
      number: "INV-2026-1201",
      issuedAt: "2026-12-01",
      periodLabel: "2026 年 12 月账期 · 团队专业版 + 算力扩容包",
      amount: 2379,
      currencySymbol: "¥",
      status: "paid",
    },
    {
      id: "inv-2026-11",
      number: "INV-2026-1101",
      issuedAt: "2026-11-01",
      periodLabel: "2026 年 11 月账期 · 团队专业版",
      amount: 1980,
      currencySymbol: "¥",
      status: "paid",
    },
    {
      id: "inv-2027-01",
      number: "INV-2027-0101",
      issuedAt: "2027-01-01",
      periodLabel: "2027 年 1 月预计出账",
      amount: 2379,
      currencySymbol: "¥",
      status: "upcoming",
    },
  ],
};

export interface RawBillingLedgerPayload {
  pageTitle: string;
  tierCode: string;
  tierLabel: string;
  cycle: "monthly" | "yearly";
  dueAmount: number;
  renewDate: string;
  usageMeters: { key: string; title: string; current: number; max: number; unit: string }[];
  catalog: { code: string; name: string; monthFee: number; yearFee: number; active?: boolean }[];
  extras: { code: string; title: string; monthFee: number; yearFee: number; active: boolean }[];
  bills: { id: string; code: string; date: string; total: number; state: "paid" | "open" }[];
}

export const RAW_BILLING_LEDGER_PAYLOAD: RawBillingLedgerPayload = {
  pageTitle: "财务结算与订阅中心",
  tierCode: "scale",
  tierLabel: "规模协作版",
  cycle: "yearly",
  dueAmount: 24800,
  renewDate: "2027-06-15",
  usageMeters: [
    { key: "api", title: "API 调用配额", current: 640, max: 1000, unit: "万次" },
    { key: "seats", title: "组织活跃成员", current: 22, max: 30, unit: "人" },
  ],
  catalog: [
    { code: "core", name: "核心团队版", monthFee: 1200, yearFee: 11500 },
    { code: "scale", name: "规模协作版", monthFee: 2600, yearFee: 24800, active: true },
  ],
  extras: [
    {
      code: "sso",
      title: "单点登录与目录同步",
      monthFee: 450,
      yearFee: 4300,
      active: true,
    },
  ],
  bills: [
    { id: "b-1", code: "BILL-2026-06", date: "2026-06-15", total: 24800, state: "paid" },
    { id: "b-2", code: "BILL-2026-12", date: "2026-12-15", total: 4300, state: "open" },
  ],
};
