import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApprovalGates, type ApprovalGate } from "../../index.js";

afterEach(cleanup);
const gates: ApprovalGate[] = [
  {
    id: "mail",
    agent: "增长智能体",
    kind: "message",
    action: "给 1,284 位试用用户发邮件",
    reason: "面向团队之外的客户发送",
    status: "open",
    at: "刚刚",
    input: "Subject: 新套餐\n你好，周一我们调整套餐。",
    holds: ["安排发送"],
  },
  {
    id: "price",
    agent: "Coder",
    kind: "file",
    action: "修改 pricing.ts 的价格",
    reason: "周一起改变客户支付金额",
    status: "open",
    at: "1 分钟前",
    diff: [
      {
        file: "src/billing/pricing.ts",
        lines: [
          { type: "ctx", text: "export const plans = {" },
          { type: "del", text: "pro: { seat: 8 }," },
          { type: "add", text: "pro: { seat: 10 }," },
        ],
      },
    ],
    holds: ["部署到生产", "发布到 #launch"],
  },
  {
    id: "migrate",
    agent: "Coder",
    kind: "tool",
    action: "运行数据库迁移",
    reason: "会修改生产库结构",
    status: "approved",
    at: "6 分钟前",
  },
];

describe("ApprovalGates", () => {
  it("汇总等待与已决定数量，批准后下一张卡升起并播报剩余数量", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn<(id: string, decision: string, value?: string) => void>();
    render(<ApprovalGates gates={gates} task="上线新价格页" live onDecide={onDecide} />);
    const summary = screen.getByRole("region", { name: /审批/ });
    expect(within(summary).getByText("1/3")).toBeTruthy();
    expect(within(summary).getByText("暂停 – 3 步等待 2 个审批")).toBeTruthy();
    expect(screen.getByText("1 / 2")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "批准" }));
    expect(onDecide).toHaveBeenCalledWith("mail", "approved", undefined);
    expect(screen.getByRole("heading", { name: "修改 pricing.ts 的价格" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "批准" })).toBe(document.activeElement);
    expect(screen.getByRole("status").textContent).toContain("剩余 1 个请求");
    expect(within(summary).getByText("2/3")).toBeTruthy();
  });
  it("编辑后保存以修改结果批准，取消返回原卡", async () => {
    const user = userEvent.setup();
    const onDecide = vi.fn<(id: string, decision: string, value?: string) => void>();
    render(<ApprovalGates gates={gates} onDecide={onDecide} />);
    await user.click(screen.getByRole("button", { name: "编辑" }));
    await user.click(screen.getByRole("button", { name: "取消" }));
    expect(screen.queryByRole("textbox", { name: "修改内容" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "编辑" }));
    await user.clear(screen.getByRole("textbox", { name: "修改内容" }));
    await user.type(screen.getByRole("textbox", { name: "修改内容" }), "Subject: 新套餐（仅年度）");
    await user.click(screen.getByRole("button", { name: "保存并批准" }));
    expect(onDecide).toHaveBeenCalledWith("mail", "edited", expect.stringContaining("年度"));
    expect(screen.getAllByText("已修改后批准").length).toBeGreaterThan(0);
  });
  it("已决定列表可展开查看增删行", async () => {
    const user = userEvent.setup();
    render(<ApprovalGates gates={gates} />);
    await user.click(screen.getByRole("button", { name: "批准" }));
    await user.click(screen.getByRole("button", { name: "批准" }));
    const row = screen.getByRole("button", { name: /修改 pricing.ts 的价格/ });
    await user.click(row);
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/Removed:/)).toBeTruthy();
    expect(screen.getByText(/Added:/)).toBeTruthy();
    expect(screen.getByText("3/3")).toBeTruthy();
  });
  it("左右方向键在请求间切换并把焦点移到批准按钮", async () => {
    const user = userEvent.setup();
    render(<ApprovalGates gates={gates} />);
    await user.keyboard("{ArrowRight}");
    expect(screen.getByRole("heading", { name: "修改 pricing.ts 的价格" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "批准" })).toBe(document.activeElement);
    await user.keyboard("{ArrowLeft}");
    expect(await screen.findByRole("heading", { name: "给 1,284 位试用用户发邮件" })).toBeTruthy();
  });
});
