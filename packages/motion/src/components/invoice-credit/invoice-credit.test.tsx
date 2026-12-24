import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InvoiceCredit, type InvoiceCreditData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_INVOICE: InvoiceCreditData = {
  seller: {
    name: "流明云算科技有限公司",
    lines: ["上海市浦东新区张江高科技园区 48 号", "201203 · 中国"],
  },
  buyer: {
    name: "北风国际物流有限公司",
    lines: ["汉堡港仓储区 12 号", "20457 · 德国"],
  },
  invoiceNo: "INV-2041",
  creditNo: "CN-0117",
  invoiceDate: "2026-10-01",
  dueDate: "2026-10-31",
  period: "2026-09-01 至 2026-09-30",
  payOnlineHref: "#pay",
  currency: "USD",
  lines: [
    { id: "growth", name: "成长版订阅套餐", qty: 1, rate: 1250, tax: 0.2 },
    { id: "seats", name: "增购成员席位", qty: 12, rate: 40, tax: 0.2 },
    {
      id: "api",
      name: "API 调用量（每千次）",
      qty: 18420,
      rate: 0.42,
      tax: 0.2,
      group: "按量计费",
    },
  ],
};

describe("InvoiceCredit", () => {
  it("渲染发票总额与分组明细，并支持切换至贷项通知单与跳回原发票", async () => {
    const user = userEvent.setup();
    const onDownloadPdf = vi.fn<(doc: "invoice" | "credit") => void>();

    render(<InvoiceCredit data={SAMPLE_INVOICE} onDownloadPdf={onDownloadPdf} />);

    expect(screen.getAllByText("$11,359.68").length).toBeGreaterThan(0);
    expect(screen.getByText("按量计费")).toBeTruthy();
    expect(screen.getByRole("cell", { name: "API 调用量（每千次）" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "PDF" }));
    expect(onDownloadPdf).toHaveBeenCalledWith("invoice");

    await user.click(screen.getByRole("button", { name: "开具贷项" }));
    expect(screen.getByRole("tab", { name: "贷项通知单" }).getAttribute("aria-selected")).toBe(
      "true",
    );

    await user.click(screen.getByRole("button", { name: "INV-2041" }));
    expect(screen.getByRole("tab", { name: "发票" }).getAttribute("aria-selected")).toBe("true");
  });

  it("支持行勾选、贷记金额编辑钳制、全不选禁用、签发锁定与重新编辑", async () => {
    const user = userEvent.setup();
    const onIssue = vi.fn<(credits: Record<string, number>, total: number) => void>();

    render(
      <InvoiceCredit
        data={SAMPLE_INVOICE}
        defaultTab="credit"
        variant="classic"
        onIssue={onIssue}
      />,
    );

    const seatsCheckbox = screen.getByRole("checkbox", { name: "贷记 增购成员席位" });
    await user.click(seatsCheckbox);
    expect((seatsCheckbox as HTMLInputElement).checked).toBe(false);
    expect(screen.getAllByText("−$10,783.68").length).toBeGreaterThan(0);

    const growthInput = screen.getByRole("textbox", { name: "成长版订阅套餐 的贷记金额" });
    await user.clear(growthInput);
    await user.type(growthInput, "99999{Enter}");
    expect((growthInput as HTMLInputElement).value).toBe("1250.00");

    await user.clear(growthInput);
    await user.type(growthInput, "500{Enter}");
    expect((growthInput as HTMLInputElement).value).toBe("500.00");
    expect(screen.getAllByText("−$9,883.68").length).toBeGreaterThan(0);

    await user.type(growthInput, "123{Escape}");
    expect((growthInput as HTMLInputElement).value).toBe("500.00");

    await user.click(screen.getByRole("button", { name: "签发贷项通知单" }));
    expect(onIssue).toHaveBeenCalledWith(
      expect.objectContaining({ growth: 500, seats: 0 }),
      9883.68,
    );
    expect(screen.getByText("已签发")).toBeTruthy();
    expect(screen.getByRole("button", { name: "编辑贷项通知单" })).toBeTruthy();
    expect((growthInput as HTMLInputElement).disabled).toBe(true);

    await user.click(screen.getByRole("button", { name: "编辑贷项通知单" }));
    expect(screen.queryByText("已签发")).toBeNull();
    expect((growthInput as HTMLInputElement).disabled).toBe(false);

    await user.click(screen.getByRole("checkbox", { name: "贷记 成长版订阅套餐" }));
    await user.click(screen.getByRole("checkbox", { name: "贷记 API 调用量（每千次）" }));
    expect(
      (screen.getByRole("button", { name: "签发贷项通知单" }) as HTMLButtonElement).disabled,
    ).toBe(true);
  });

  it("支持 adapter、空态/错误态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(
      <InvoiceCredit
        data={{ billNo: "INV-9001", amount: 200 }}
        adapter={(raw: { billNo: string; amount: number }): InvoiceCreditData => ({
          seller: { name: "星河数科", lines: ["北京"] },
          buyer: { name: "清风物流", lines: ["上海"] },
          invoiceNo: raw.billNo,
          creditNo: "CN-9001",
          currency: "¥",
          lines: [{ id: "l1", name: "基础服务", qty: 1, rate: raw.amount, tax: 0.1 }],
        })}
      />,
    );

    expect(screen.getByRole("button", { name: "INV-9001" })).toBeTruthy();
    expect(screen.getAllByText("¥220.00").length).toBeGreaterThan(0);

    rerender(
      <InvoiceCredit data={SAMPLE_INVOICE} status="error" error="单据拉取失败" onRetry={onRetry} />,
    );

    expect(screen.getByRole("alert")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
