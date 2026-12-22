import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  SettingsBillingScreen,
  type AppShellData,
  type SettingsBillingAddress,
  type SettingsBillingCycle,
  type SettingsBillingPaymentMethod,
  type SettingsBillingScreenData,
} from "../../index.js";

afterEach(cleanup);

const SAMPLE_BILLING_DATA: SettingsBillingScreenData = {
  title: "账单与订阅",
  subtitle: "管理团队订阅套餐、计费周期、附加包、开票信息与历史电子发票。",
  activeSettingsSection: "billing",
  settingsSections: [
    { id: "general", label: "工作区通用", group: "工作区" },
    { id: "billing", label: "账单与订阅", group: "工作区", badge: "Pro" },
    { id: "profile", label: "个人资料", group: "个人" },
  ],
  billingCycle: "monthly",
  yearlySavingsBadge: "省 20%",
  subscription: {
    planId: "team-pro",
    planName: "团队专业版",
    cycle: "monthly",
    upcomingAmount: 1980,
    currencySymbol: "¥",
    nextBillingDate: "2027-01-01",
    seatsUsed: 12,
    seatsTotal: 15,
    quotas: [
      { id: "tokens", label: "月度推理额度", used: 820, limit: 1000, unit: "万 Tokens" },
      { id: "storage", label: "知识库向量存储", used: 38, limit: 50, unit: "GB" },
    ],
  },
  plans: [
    {
      id: "starter",
      name: "基础协作版",
      monthlyPrice: 680,
      yearlyPrice: 6520,
      currencySymbol: "¥",
      features: ["最多 5 名成员", "基础检索与会话归档"],
    },
    {
      id: "team-pro",
      name: "团队专业版",
      monthlyPrice: 1980,
      yearlyPrice: 19000,
      currencySymbol: "¥",
      current: true,
      features: ["最多 15 名成员", "共享知识库与审计日志"],
    },
    {
      id: "enterprise",
      name: "企业旗舰版",
      monthlyPrice: 4980,
      yearlyPrice: 47800,
      currencySymbol: "¥",
      badge: "推荐",
      features: ["不限席位", "专属部署与 SLA 保障"],
    },
  ],
  addons: [
    {
      id: "addon-audit",
      name: "企业合规审计包",
      description: "提供 365 天操作日志留存与合规导出接口。",
      monthlyPrice: 399,
      yearlyPrice: 3800,
      currencySymbol: "¥",
      enabled: false,
    },
  ],
  billingAddress: {
    companyName: "星辰数科有限公司",
    taxId: "91310115MA1K38889X",
    email: "finance@nova.example",
    addressLine: "世纪大道 100 号 18 层",
    cityRegion: "上海 · 浦东新区",
    country: "中国",
  },
  paymentMethod: {
    id: "pm-1",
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
      periodLabel: "2026 年 12 月账期",
      amount: 1980,
      currencySymbol: "¥",
      status: "paid",
    },
  ],
};

const SHELL_DATA: AppShellData = {
  workspace: { name: "Nova Studio", monogram: "N" },
  navItems: [{ id: "settings", label: "系统设置" }],
};

describe("SettingsBillingScreen", () => {
  it("支持导航切换、配额展示、计费周期切换、选套餐、附加包开关、地址支付编辑、下载发票与取消订阅", async () => {
    const user = userEvent.setup();
    const onSelectSettingsSection = vi.fn<(sectionId: string) => void>();
    const onBillingCycleChange = vi.fn<(cycle: SettingsBillingCycle) => void>();
    const onSelectPlan = vi.fn<(planId: string, cycle: SettingsBillingCycle) => void>();
    const onToggleAddon = vi.fn<(addonId: string, enabled: boolean) => void>();
    const onUpdateBillingAddress = vi.fn<(address: SettingsBillingAddress) => void>();
    const onUpdatePaymentMethod = vi.fn<(payment: SettingsBillingPaymentMethod) => void>();
    const onDownloadInvoice = vi.fn<(invoiceId: string) => void>();
    const onCancelSubscription = vi.fn<() => void>();

    render(
      <SettingsBillingScreen
        data={SAMPLE_BILLING_DATA}
        onSelectSettingsSection={onSelectSettingsSection}
        onBillingCycleChange={onBillingCycleChange}
        onSelectPlan={onSelectPlan}
        onToggleAddon={onToggleAddon}
        onUpdateBillingAddress={onUpdateBillingAddress}
        onUpdatePaymentMethod={onUpdatePaymentMethod}
        onDownloadInvoice={onDownloadInvoice}
        onCancelSubscription={onCancelSubscription}
      />,
    );

    expect(screen.getByRole("progressbar", { name: "月度推理额度" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "工作区通用" }));
    expect(onSelectSettingsSection).toHaveBeenCalledWith("general");

    await user.click(screen.getByRole("button", { name: /按年计费/ }));
    expect(onBillingCycleChange).toHaveBeenCalledWith("yearly");
    expect(screen.getByText("¥47,800")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "企业旗舰版 - 切换至此方案" }));
    expect(onSelectPlan).toHaveBeenCalledWith("enterprise", "yearly");

    await user.click(screen.getByRole("switch", { name: "企业合规审计包" }));
    expect(onToggleAddon).toHaveBeenCalledWith("addon-audit", true);

    await user.click(screen.getByRole("button", { name: "编辑账单地址" }));
    const companyInput = screen.getByLabelText("公司或组织名称");
    await user.clear(companyInput);
    await user.type(companyInput, "星辰智能科技");
    await user.click(screen.getByRole("button", { name: "保存账单地址" }));
    expect(onUpdateBillingAddress).toHaveBeenCalledWith(
      expect.objectContaining({ companyName: "星辰智能科技" }),
    );

    await user.click(screen.getByRole("button", { name: "更换支付方式" }));
    const last4Input = screen.getByLabelText("卡号后四位");
    await user.clear(last4Input);
    await user.type(last4Input, "8899");
    await user.click(screen.getByRole("button", { name: "保存支付方式" }));
    expect(onUpdatePaymentMethod).toHaveBeenCalledWith(expect.objectContaining({ last4: "8899" }));

    await user.click(screen.getByRole("button", { name: "下载发票 INV-2026-1201" }));
    expect(onDownloadInvoice).toHaveBeenCalledWith("inv-2026-12");

    await user.click(screen.getByRole("button", { name: "取消订阅" }));
    await user.click(screen.getByRole("button", { name: "确认取消订阅" }));
    expect(onCancelSubscription).toHaveBeenCalledTimes(1);
  });

  it("支持受控 billingCycle、adapter、数据状态、labels 覆盖与 shell='inset'", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <SettingsBillingScreen
        shell="inset"
        shellData={SHELL_DATA}
        billingCycle="yearly"
        data={{
          heading: "适配账单中心",
          currentPlan: "增长版",
          nextCharge: 3600,
          dueDate: "2027-02-01",
        }}
        adapter={(raw: {
          heading: string;
          currentPlan: string;
          nextCharge: number;
          dueDate: string;
        }) => ({
          title: raw.heading,
          subscription: {
            planId: "growth",
            planName: raw.currentPlan,
            cycle: "yearly",
            upcomingAmount: raw.nextCharge,
            nextBillingDate: raw.dueDate,
          },
        })}
        labels={{ cancelSubscriptionAction: "申请终止续费" }}
      />,
    );

    expect(screen.getByText("Nova Studio")).toBeTruthy();
    expect(screen.getByText("适配账单中心")).toBeTruthy();
    expect(screen.getByRole("button", { name: "申请终止续费" })).toBeTruthy();

    rerender(<SettingsBillingScreen status="loading" labels={{ loading: "正在加载账单数据" }} />);
    expect(screen.getByText("正在加载账单数据")).toBeTruthy();

    rerender(<SettingsBillingScreen status="empty" labels={{ empty: "暂无订阅账单信息" }} />);
    expect(screen.getByText("暂无订阅账单信息")).toBeTruthy();

    rerender(
      <SettingsBillingScreen
        status="error"
        error="计费服务响应超时"
        onRetry={onRetry}
        labels={{ retry: "重新加载账单" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重新加载账单" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
