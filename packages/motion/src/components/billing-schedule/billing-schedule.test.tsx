import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  BillingSchedule,
  type BillingCatalogItem,
  type BillingScheduleDefaultValue,
  type BillingScheduleValue,
} from "../../index.js";

afterEach(cleanup);

const CATALOG: readonly BillingCatalogItem[] = [
  { name: "初始化部署费", repeat: "once", price: 4999 },
  { name: "平台企业版许可", repeat: "monthly", price: 1200 },
];

const INITIAL_VALUE: BillingScheduleDefaultValue = {
  phase: "实施部署阶段",
  start: "2026-01-01",
  duration: "milestone",
  lines: [
    {
      id: "line-setup",
      kind: "product",
      name: "初始化部署费",
      repeat: "once",
      price: 4999,
      billed: "advance",
    },
  ],
};

const formatIsoYmd = (iso: string) => iso;
const formatUsd = (n: number) => n.toFixed(2);

describe("BillingSchedule", () => {
  it("未提供 catalog 与 defaultValue 时保持空排期且不渲染添加产品入口", () => {
    render(<BillingSchedule currency="$" />);
    expect(screen.getByText("暂未添加计费项")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "添加产品" })).toBeNull();
  });

  it("渲染使用者提供的计费项与目录，支持切换周期、添加产品、调整后付时机并实时计算总额", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(val: BillingScheduleValue) => void>();
    render(
      <BillingSchedule
        catalog={CATALOG}
        currency="$"
        defaultValue={INITIAL_VALUE}
        formatDate={formatIsoYmd}
        formatValue={formatUsd}
        onValueChange={onValueChange}
      />,
    );

    expect(screen.getByText("创建计费排期")).toBeTruthy();
    expect(screen.getByRole("table", { name: "计费明细" })).toBeTruthy();
    expect(screen.getAllByText("$4999.00").length).toBeGreaterThanOrEqual(2);

    await user.click(screen.getByRole("button", { name: /持续周期/ }));
    await user.click(screen.getByRole("button", { name: "3 个月" }));
    expect(screen.getByText("2026-03-31")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "添加产品" }));
    await user.click(screen.getByRole("button", { name: /平台企业版许可/ }));

    expect(screen.getByText("$6199.00")).toBeTruthy();
    expect(screen.getByText("$8599.00")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /平台企业版许可 计费时机/ }));
    await user.click(screen.getByRole("button", { name: "后付账单" }));
    expect(screen.getByText("$4999.00")).toBeTruthy();
    expect(onValueChange).toHaveBeenCalled();
  });

  it("支持添加折扣与最低承诺消费、触发适用最低消费提示并支持移除计费行", async () => {
    const user = userEvent.setup();
    render(
      <BillingSchedule
        catalog={CATALOG}
        currency="$"
        defaultValue={{ ...INITIAL_VALUE, duration: "3m" }}
        formatValue={formatUsd}
      />,
    );

    const addDiscount = screen.getByRole<HTMLButtonElement>("button", { name: "添加折扣" });
    const addMinimum = screen.getByRole<HTMLButtonElement>("button", { name: "添加最低消费" });

    await user.click(addDiscount);
    expect(addDiscount.disabled).toBe(true);
    expect(screen.getAllByText("$4499.10").length).toBeGreaterThanOrEqual(2);

    await user.click(addMinimum);
    expect(addMinimum.disabled).toBe(true);
    expect(screen.getByText("适用最低消费")).toBeTruthy();
    expect(screen.getByText("$10000.00")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "移除 最低承诺消费" }));
    expect(screen.queryByText("适用最低消费")).toBeNull();
    expect(addMinimum.disabled).toBe(false);
  });

  it("支持开始日期日历弹窗切换月份并更新 inclusive 结束日期", async () => {
    const user = userEvent.setup();
    render(
      <BillingSchedule
        currency="$"
        defaultValue={{ phase: "上线阶段", start: "2026-01-01", duration: "3m" }}
        formatDate={formatIsoYmd}
      />,
    );

    await user.click(screen.getByRole("button", { name: /开始日期/ }));
    expect(screen.getByRole("dialog", { name: "选择开始日期" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "下个月" }));
    const dayButtons = screen.getAllByRole("button", { name: /15/ });
    await user.click(dayButtons[0]!);

    expect(screen.getByText("2026-05-14")).toBeTruthy();
  });

  it("支持受控 value、disabled、readOnly、required、error 与 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(val: BillingScheduleValue) => void>();
    const controlled: BillingScheduleValue = {
      phase: "Phase 1",
      start: "2026-01-01",
      duration: "1m",
      lines: [
        {
          id: "l1",
          kind: "product",
          name: "Seat Pack",
          repeat: "monthly",
          price: 500,
          billed: "advance",
        },
      ],
    };

    const { rerender } = render(
      <BillingSchedule
        catalog={CATALOG}
        currency="USD "
        value={controlled}
        onValueChange={onValueChange}
        required
        error="请至少包含一条年度服务项"
        formatValue={(n) => `${n}`}
        labels={{
          title: "Billing Plan",
          firstInvoice: "First invoice",
          addDiscount: "Add discount",
        }}
      />,
    );

    expect(screen.getByText("Billing Plan")).toBeTruthy();
    expect(screen.getByText("First invoice")).toBeTruthy();
    expect(screen.getByRole("alert").textContent).toBe("请至少包含一条年度服务项");
    const root = screen.getByText("Billing Plan").closest("[data-slot='billing-schedule']");
    expect(root?.getAttribute("aria-invalid")).toBe("true");
    expect(root?.getAttribute("aria-required")).toBe("true");

    await user.click(screen.getByRole("button", { name: "Add discount" }));
    expect(onValueChange).toHaveBeenCalledTimes(1);
    expect(screen.queryByText("折扣")).toBeNull();

    rerender(<BillingSchedule catalog={CATALOG} value={controlled} readOnly />);
    expect(screen.queryByRole("button", { name: "添加产品" })).toBeNull();
    expect(screen.queryByRole("button", { name: /移除/ })).toBeNull();
  });
});
