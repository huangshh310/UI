import { act, cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ApprovalCard, type ApprovalStatus } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});
const props = {
  title: "发送活动邮件",
  description: "十月产品更新",
  details: [{ label: "收件人", value: "欧盟客户 42 人" }],
};
const resolved = (container: HTMLElement) =>
  container.querySelector("[data-slot=approval-resolved]");

describe("ApprovalCard", () => {
  it("批准后收起为结果行，焦点跟随，并通过 live region 播报", async () => {
    const user = userEvent.setup();
    const { container } = render(<ApprovalCard {...props} />);
    await user.click(screen.getByRole("button", { name: /批准/ }));
    const row = resolved(container);
    expect(row?.textContent).toContain("已批准");
    expect(document.activeElement).toBe(row);
    expect(screen.getByRole("status").textContent).toBe("已批准：发送活动邮件");
    expect(screen.queryByRole("button", { name: /批准/ })).toBeNull();
  });
  it("承诺未完成时保持 aria-busy 并锁定按钮，失败后回到待审批", async () => {
    const user = userEvent.setup();
    let rejectApproval: ((error: Error) => void) | undefined;
    const onApprove = vi.fn<() => Promise<void>>(
      () =>
        new Promise<void>((_, reject) => {
          rejectApproval = reject;
        }),
    );
    const { container } = render(<ApprovalCard {...props} onApprove={onApprove} />);
    await user.click(screen.getByRole("button", { name: /批准/ }));
    const group = screen.getByRole("group");
    expect(group.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByRole("button", { name: /批准/ }).getAttribute("aria-disabled")).toBe("true");
    await act(async () => {
      rejectApproval?.(new Error("网络错误"));
      await Promise.resolve();
    });
    expect(resolved(container)).toBeNull();
    expect(screen.getByRole("button", { name: /批准/ })).toBeTruthy();
  });
  it("倒计时归零时触发 onExpire 并以 timeout 原因拒绝", async () => {
    vi.useFakeTimers();
    const onExpire = vi.fn<() => void>();
    const onDeny = vi.fn<(deny: { reason: string }) => void>();
    const { container } = render(
      <ApprovalCard {...props} expiresIn={1} onExpire={onExpire} onDeny={onDeny} />,
    );
    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByText(/剩余 0:0[01]/)).toBeTruthy();
    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(onExpire).toHaveBeenCalledTimes(1);
    expect(onDeny).toHaveBeenCalledWith({ reason: "timeout" });
    expect(resolved(container)?.textContent).toContain("已拒绝");
  });
  it("快捷键拒绝，受控状态回到待审批后重新开始", async () => {
    const user = userEvent.setup();
    const onDeny = vi.fn<(deny: { reason: string }) => void>();
    const view = render(<ApprovalCard {...props} onDeny={onDeny} />);
    await user.tab();
    await user.keyboard("{Escape}");
    expect(onDeny).toHaveBeenCalledWith({ reason: "user" });
    view.rerender(<ApprovalCard {...props} status="pending" />);
    expect(screen.getByRole("button", { name: /批准/ })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /批准/ }));
    expect(resolved(view.container)).toBeNull();
    view.rerender(<ApprovalCard {...props} status="approved" />);
    expect(resolved(view.container)).toBeTruthy();
  });
  it("始终允许状态随批准传出，自定义预览与编辑按钮按需出现", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn<(decision: { always: boolean }) => void>();
    const onEdit = vi.fn<() => void>();
    render(
      <ApprovalCard
        {...props}
        preview={<p>收件人列表</p>}
        allowAlways
        onEdit={onEdit}
        onApprove={onApprove}
      />,
    );
    expect(screen.getByText("收件人列表")).toBeTruthy();
    expect(
      within(screen.getByRole("group", { name: "发送活动邮件" })).getByRole("checkbox"),
    ).toBeTruthy();
    await user.click(screen.getByRole("checkbox", { name: "始终允许此操作" }));
    await user.click(screen.getByRole("button", { name: "编辑" }));
    expect(onEdit).toHaveBeenCalled();
    await user.click(screen.getByRole("button", { name: /批准/ }));
    expect(onApprove).toHaveBeenCalledWith({ always: true });
  });
  it("支持 labels 覆盖文案，defaultStatus 与 onStatusChange 生效", async () => {
    const user = userEvent.setup();
    const onStatusChange = vi.fn<(status: ApprovalStatus) => void>();
    const { container, rerender } = render(
      <ApprovalCard
        {...props}
        risk="high"
        onStatusChange={onStatusChange}
        labels={{
          approve: "Confirm",
          deny: "Cancel",
          always: "Always allow",
          approved: "Confirmed",
          risk: { low: "Low", medium: "Med", high: "High" },
          riskSuffix: " risk",
          announceApproved: (title) => `Confirmed: ${title}`,
        }}
      />,
    );
    expect(screen.getByText("High")).toBeTruthy();
    expect(screen.getByRole("checkbox", { name: "Always allow" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Confirm/ }));
    expect(onStatusChange).toHaveBeenCalledWith("approved");
    expect(resolved(container)?.textContent).toContain("Confirmed");
    expect(screen.getByRole("status").textContent).toBe("Confirmed: 发送活动邮件");

    rerender(<ApprovalCard {...props} defaultStatus="denied" key="preset" />);
    expect(resolved(container)?.textContent).toContain("已拒绝");
  });
});
