import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApprovalGates, type ApprovalGate, type GateDecision } from "../../index.js";

afterEach(cleanup);

const INITIAL_GATES: ApprovalGate[] = [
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

function StatefulHarness({
  onRecord,
}: {
  onRecord?: (id: string, decision: GateDecision, value?: string) => void;
}) {
  const [items, setItems] = useState<ApprovalGate[]>(INITIAL_GATES);
  const handleDecide = (id: string, decision: GateDecision, value?: string) => {
    onRecord?.(id, decision, value);
    setItems((prev) =>
      prev.map((gate) =>
        gate.id === id ? { ...gate, status: decision, note: value ?? gate.note } : gate,
      ),
    );
  };
  return <ApprovalGates data={items} task="上线新价格页" live onDecide={handleDecide} />;
}

interface RawApprovalTicket {
  ticketId: string;
  owner: string;
  category: ApprovalGate["kind"];
  summary: string;
  rationale: string;
  state: ApprovalGate["status"];
}

describe("ApprovalGates", () => {
  it("未提供 onDecide 时不渲染批准、拒绝与编辑操作按钮", () => {
    render(<ApprovalGates data={INITIAL_GATES} task="只读审查" />);
    expect(screen.getByRole("heading", { name: "给 1,284 位试用用户发邮件" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "批准" })).toBeNull();
    expect(screen.queryByRole("button", { name: "拒绝" })).toBeNull();
    expect(screen.queryByRole("button", { name: "编辑" })).toBeNull();
  });

  it("汇总等待与已决定数量，批准后下一张卡升起并播报剩余数量", async () => {
    const user = userEvent.setup();
    const onRecord = vi.fn<(id: string, decision: GateDecision, value?: string) => void>();
    render(<StatefulHarness onRecord={onRecord} />);

    const summary = screen.getByRole("region", { name: /审批/ });
    expect(within(summary).getByText("1/3")).toBeTruthy();
    expect(within(summary).getByText("暂停 – 3 步等待 2 个审批")).toBeTruthy();
    expect(screen.getByText("1 / 2")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "批准" }));
    expect(onRecord).toHaveBeenCalledWith("mail", "approved", undefined);
    expect(screen.getByRole("heading", { name: "修改 pricing.ts 的价格" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "批准" })).toBe(document.activeElement);
    expect(screen.getByRole("status").textContent).toContain("剩余 1 个请求");
    expect(within(summary).getByText("2/3")).toBeTruthy();
  });

  it("编辑后保存以修改结果批准，取消返回原卡", async () => {
    const user = userEvent.setup();
    const onRecord = vi.fn<(id: string, decision: GateDecision, value?: string) => void>();
    render(<StatefulHarness onRecord={onRecord} />);

    await user.click(screen.getByRole("button", { name: "编辑" }));
    await user.click(screen.getByRole("button", { name: "取消" }));
    expect(screen.queryByRole("textbox", { name: "修改内容" })).toBeNull();

    await user.click(screen.getByRole("button", { name: "编辑" }));
    await user.clear(screen.getByRole("textbox", { name: "修改内容" }));
    await user.type(screen.getByRole("textbox", { name: "修改内容" }), "Subject: 新套餐（仅年度）");
    await user.click(screen.getByRole("button", { name: "保存并批准" }));
    expect(onRecord).toHaveBeenCalledWith("mail", "edited", expect.stringContaining("年度"));
    expect(screen.getAllByText("已修改后批准").length).toBeGreaterThan(0);
  });

  it("已决定列表可展开查看增删行，支持受控 expandedIds", async () => {
    const user = userEvent.setup();
    render(<StatefulHarness />);

    await user.click(screen.getByRole("button", { name: "批准" }));
    await user.click(screen.getByRole("button", { name: "批准" }));
    const row = screen.getByRole("button", { name: /修改 pricing.ts 的价格/ });
    await user.click(row);
    expect(row.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText(/Removed:/)).toBeTruthy();
    expect(screen.getByText(/Added:/)).toBeTruthy();
    expect(screen.getByText("3/3")).toBeTruthy();
  });

  it("支持受控 page 与左右方向键在请求间切换", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn<(page: number) => void>();
    const { rerender } = render(
      <ApprovalGates
        data={INITIAL_GATES}
        page={0}
        onPageChange={onPageChange}
        onDecide={() => undefined}
      />,
    );

    await user.keyboard("{ArrowRight}");
    expect(onPageChange).toHaveBeenCalledWith(1);
    expect(screen.getByRole("heading", { name: "给 1,284 位试用用户发邮件" })).toBeTruthy();

    rerender(
      <ApprovalGates
        data={INITIAL_GATES}
        page={1}
        onPageChange={onPageChange}
        onDecide={() => undefined}
      />,
    );
    expect(screen.getByRole("heading", { name: "修改 pricing.ts 的价格" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "批准" })).toBe(document.activeElement);
  });

  it("支持 adapter 转换、labels 覆盖以及空 / 加载 / 错误状态与重试回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const raw: RawApprovalTicket[] = [
      {
        ticketId: "t-1",
        owner: "Release Bot",
        category: "tool",
        summary: "Deploy gateway",
        rationale: "Production rollout",
        state: "open",
      },
    ];

    const { rerender } = render(
      <ApprovalGates
        title="Release Approvals"
        data={raw}
        adapter={(tickets: RawApprovalTicket[]) =>
          tickets.map((t) => ({
            id: t.ticketId,
            agent: t.owner,
            kind: t.category,
            action: t.summary,
            reason: t.rationale,
            status: t.state,
          }))
        }
        labels={{ approve: "Approve", reject: "Reject", edit: "Edit" }}
        onDecide={() => undefined}
      />,
    );
    expect(screen.getByText("Release Approvals")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Approve" })).toBeTruthy();

    rerender(
      <ApprovalGates title="Release Approvals" labels={{ empty: "No pending approvals" }} />,
    );
    expect(screen.getByText("Release Approvals")).toBeTruthy();
    expect(screen.getByText("No pending approvals")).toBeTruthy();

    rerender(<ApprovalGates title="Release Approvals" status="loading" />);
    expect(document.querySelector('[data-slot="approval-gates"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <ApprovalGates
        title="Release Approvals"
        status="error"
        error="审批队列加载失败"
        onRetry={onRetry}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("审批队列加载失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
