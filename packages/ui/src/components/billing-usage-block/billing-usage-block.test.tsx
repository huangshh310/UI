/** BillingUsageBlock 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BillingUsageBlock, type BillingUsageData, type InvoiceRecord } from "../../index.js";

afterEach(cleanup);

const INVOICE: InvoiceRecord = {
  id: "INV-01",
  date: "2026-11-01",
  plan: "团队版（月付）",
  amount: "¥99.00",
  status: "pending",
};

const BILLING: BillingUsageData = {
  planName: "团队版",
  priceLabel: "¥99 / 月",
  renewsAt: "2026-12-01",
  paymentMethod: "对公转账",
  quotas: [
    { id: "api", label: "API 调用", usedLabel: "90 / 100 次", value: 90 },
    { id: "seats", label: "席位", usedLabel: "3 / 10 席", value: 30 },
  ],
  invoices: [INVOICE],
};

interface BillingResponse {
  plan: { title: string };
  meters: { key: string; name: string; used: number; limit: number }[];
}

describe("BillingUsageBlock", () => {
  it("渲染使用者提供的套餐、配额预警与发票，动作只触发回调", async () => {
    const user = userEvent.setup();
    const onUpgrade = vi.fn<() => void>();
    const onInvoiceClick = vi.fn<(invoice: InvoiceRecord) => void>();
    render(
      <BillingUsageBlock data={BILLING} onUpgrade={onUpgrade} onInvoiceClick={onInvoiceClick} />,
    );

    expect(screen.getByText("团队版")).toBeTruthy();
    expect(screen.getByText("下次续费 2026-12-01 · 对公转账")).toBeTruthy();
    expect(screen.getByText("API 调用使用已超过 80%")).toBeTruthy();
    expect(screen.getByText("待处理")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "支付方式" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "升级套餐" }));
    expect(onUpgrade).toHaveBeenCalledTimes(1);
    await user.click(screen.getByRole("button", { name: "查看发票 INV-01" }));
    expect(onInvoiceClick).toHaveBeenCalledWith(INVOICE);
  });

  it("通过 adapter 转换自有接口数据，并支持 labels、formatDate 与 warnAt 覆盖", () => {
    const response: BillingResponse = {
      plan: { title: "Pro" },
      meters: [{ key: "gpu", name: "GPU hours", used: 50, limit: 100 }],
    };
    render(
      <BillingUsageBlock
        data={response}
        adapter={(source: BillingResponse) => ({
          planName: source.plan.title,
          renewsAt: new Date(2027, 0, 5),
          quotas: source.meters.map((m) => ({
            id: m.key,
            label: m.name,
            usedLabel: `${m.used} / ${m.limit}`,
            value: (m.used / m.limit) * 100,
          })),
        })}
        warnAt={50}
        formatDate={(date) => `${date.getMonth() + 1}/${date.getDate()}`}
        labels={{ renewal: (date) => `Renews ${date}`, quotaWarning: "Near limit" }}
      />,
    );
    expect(screen.getByText("Pro")).toBeTruthy();
    expect(screen.getByText("Renews 1/5")).toBeTruthy();
    expect(screen.getByText("Near limit")).toBeTruthy();
    expect(screen.getByText("GPU hours使用已超过 50%")).toBeTruthy();
  });

  it("缺少数据时进入空态，不渲染任何内置账单", () => {
    render(<BillingUsageBlock labels={{ empty: "尚未订阅" }} />);
    expect(screen.getByText("订阅与用量")).toBeTruthy();
    expect(screen.getByText("尚未订阅")).toBeTruthy();
    expect(screen.queryByRole("table")).toBeNull();
  });

  it("加载态标记 aria-busy，错误态以 role=alert 展示并支持重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const view = render(<BillingUsageBlock status="loading" data={BILLING} />);
    const root = view.container.querySelector('[data-slot="billing-usage-block"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("加载中")).toBeTruthy();

    view.rerender(<BillingUsageBlock status="error" error="账单服务不可用" onRetry={onRetry} />);
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toContain("账单服务不可用");
    await user.click(within(alert).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("紧凑模式隐藏账单表格并支持支付方式管理回调", async () => {
    const user = userEvent.setup();
    const onManagePayment = vi.fn<() => void>();
    render(<BillingUsageBlock data={BILLING} compact onManagePayment={onManagePayment} />);
    expect(screen.queryByText("历史账单与发票")).toBeNull();
    await user.click(screen.getByRole("button", { name: "支付方式" }));
    expect(onManagePayment).toHaveBeenCalledTimes(1);
  });
});
