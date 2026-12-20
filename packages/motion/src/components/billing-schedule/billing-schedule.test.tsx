import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { BillingSchedule, type BillingScheduleValue } from "./index.js";

afterEach(cleanup);

describe("BillingSchedule", () => {
  it("渲染默认计费项，支持切换周期、从目录添加产品、调整后付时机并实时计算首期与阶段总额", () => {
    const onChange = vi.fn<(val: BillingScheduleValue) => void>();
    render(<BillingSchedule currency="$" onChange={onChange} />);

    expect(screen.getByText("创建计费排期")).toBeDefined();
    expect(screen.getByRole("table", { name: "计费明细" })).toBeDefined();
    expect(screen.getAllByText("$4,999.00").length).toBeGreaterThanOrEqual(2);

    fireEvent.click(screen.getByRole("button", { name: /持续周期/ }));
    fireEvent.click(screen.getByRole("button", { name: "3 个月" }));
    expect(screen.getByText("2026年3月31日")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "添加产品" }));
    fireEvent.click(screen.getByRole("button", { name: /平台企业版许可/ }));

    expect(screen.getByText("$6,199.00")).toBeDefined();
    expect(screen.getByText("$8,599.00")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: /平台企业版许可 计费时机/ }));
    fireEvent.click(screen.getByRole("button", { name: "后付账单" }));
    expect(screen.getByText("$4,999.00")).toBeDefined();
    expect(onChange).toHaveBeenCalled();
  });

  it("支持添加折扣与最低承诺消费、触发适用最低消费提示并支持移除计费行", () => {
    render(<BillingSchedule currency="$" defaultDuration="3m" />);

    const addDiscount = screen.getByRole("button", { name: "添加折扣" });
    const addMinimum = screen.getByRole("button", { name: "添加最低消费" });

    fireEvent.click(addDiscount);
    expect((addDiscount as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getAllByText("$4,499.10").length).toBeGreaterThanOrEqual(2);

    fireEvent.click(addMinimum);
    expect((addMinimum as HTMLButtonElement).disabled).toBe(true);
    expect(screen.getByText("适用最低消费")).toBeDefined();
    expect(screen.getByText("$10,000.00")).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "移除 最低承诺消费" }));
    expect(screen.queryByText("适用最低消费")).toBeNull();
    expect((addMinimum as HTMLButtonElement).disabled).toBe(false);
  });

  it("支持开始日期日历弹窗切换月份并更新 inclusive 结束日期", () => {
    render(<BillingSchedule currency="$" defaultDuration="3m" defaultStart="2026-01-01" />);

    fireEvent.click(screen.getByRole("button", { name: /开始日期/ }));
    expect(screen.getByRole("dialog", { name: "选择开始日期" })).toBeDefined();

    fireEvent.click(screen.getByRole("button", { name: "下个月" }));
    fireEvent.click(screen.getByRole("button", { name: /2026年2月15日/ }));

    expect(screen.getByText("2026年5月14日")).toBeDefined();
  });
});
