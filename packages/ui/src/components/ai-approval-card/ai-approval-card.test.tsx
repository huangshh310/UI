import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiApprovalCard } from "../../index.js";

afterEach(cleanup);

describe("AiApprovalCard", () => {
  it("选择执行策略后点击批准执行触发 onApprove 并进入已审计状态", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn<(optionId: string) => void>();

    render(<AiApprovalCard title="授权执行生产迁移脚本" onApprove={onApprove} />);
    await user.click(screen.getByRole("button", { name: /单次授权并记录审计日志/ }));
    await user.click(screen.getByRole("button", { name: /^批准执行/ }));

    expect(onApprove).toHaveBeenCalledWith("once");
    expect(screen.getByText(/已批准执行/)).toBeTruthy();
  });

  it("展示预览键值并同步始终允许状态", async () => {
    const user = userEvent.setup();
    const onAlwaysChange = vi.fn<(always: boolean) => void>();

    render(
      <AiApprovalCard
        title="发送产品更新邮件"
        riskLevel="medium"
        details={[
          { label: "主题", value: "十月更新" },
          { label: "收件人", value: "5 位订阅者" },
        ]}
        allowAlways
        onAlwaysChange={onAlwaysChange}
      />,
    );

    expect(screen.getByText("十月更新")).toBeTruthy();
    expect(screen.getByText("5 位订阅者")).toBeTruthy();
    const checkbox = screen.getByRole("checkbox", { name: "始终允许此操作" });
    await user.click(checkbox);

    expect((checkbox as HTMLInputElement).checked).toBe(true);
    expect(onAlwaysChange).toHaveBeenCalledWith(true);
  });

  it("支持拒绝操作、工作目录与来源标注以及点击重审恢复待审批态", async () => {
    const user = userEvent.setup();
    const onReject = vi.fn<() => void>();

    render(
      <AiApprovalCard
        title="写入边缘配置"
        riskLevel="high"
        agentName="Core Agent · Bash"
        workingDir="~/work/UI"
        impact="影响 2 个节点 · 自动快照"
        onReject={onReject}
      />,
    );

    expect(screen.getByText(/Core Agent · Bash/)).toBeTruthy();
    expect(screen.getByText("~/work/UI")).toBeTruthy();
    expect(screen.getByText("影响 2 个节点 · 自动快照")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /^拒绝/ }));
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/已拒绝执行/)).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "重审" }));
    expect(screen.getByRole("button", { name: /^批准执行/ })).toBeTruthy();
  });

  it("倒计时初始展示剩余时间，归零后进入过期禁用态并触发 onExpire", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const onExpire = vi.fn<() => void>();
      const onApprove = vi.fn<(id: string) => void>();
      render(
        <AiApprovalCard
          title="发送活动邮件"
          countdown={2}
          onExpire={onExpire}
          onApprove={onApprove}
        />,
      );

      expect(screen.getByText("0:02")).toBeTruthy();
      expect(document.querySelector("[data-slot='ai-approval-countdown']")).toBeTruthy();

      await vi.advanceTimersByTimeAsync(2600);

      expect(onExpire).toHaveBeenCalled();
      expect(screen.getByText("已过期")).toBeTruthy();
      const approve = screen.getByRole("button", { name: /^批准执行/ }) as HTMLButtonElement;
      expect(approve.disabled).toBe(true);
      expect(
        document.querySelector("[data-slot='ai-approval-card']")?.getAttribute("data-expired"),
      ).toBe("true");
      expect(onApprove).not.toHaveBeenCalled();
    } finally {
      vi.useRealTimers();
    }
  });

  it("⌘A / ⌘D 快捷键触发批准与拒绝，决议后快捷键不再生效", async () => {
    const user = userEvent.setup();
    const onApprove = vi.fn<(id: string) => void>();
    const onReject = vi.fn<() => void>();

    render(<AiApprovalCard title="写入边缘配置" onApprove={onApprove} onReject={onReject} />);
    await user.keyboard("{Meta>}a{/Meta}");
    expect(onApprove).toHaveBeenCalledWith("once");
    expect(screen.getByText(/已批准执行/)).toBeTruthy();

    // 已决议后快捷键不再触发新一轮回调
    await user.keyboard("{Meta>}d{/Meta}");
    expect(onReject).not.toHaveBeenCalled();

    // 重审还原后拒绝快捷键恢复可用
    await user.click(screen.getByRole("button", { name: "重审" }));
    await user.keyboard("{Meta>}d{/Meta}");
    expect(onReject).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/已拒绝执行/)).toBeTruthy();
  });

  it("hover 卡片时倒计时徽标显示暂停指示", async () => {
    const user = userEvent.setup();
    render(<AiApprovalCard title="发送活动邮件" countdown={47} />);

    expect(screen.getByText("0:47")).toBeTruthy();
    const chip = document.querySelector("[data-slot='ai-approval-countdown']") as HTMLElement;
    expect(chip.dataset.paused).toBeUndefined();

    await user.hover(screen.getByText("发送活动邮件"));
    expect(chip.dataset.paused).toBe("true");

    await user.unhover(screen.getByText("发送活动邮件"));
    expect(chip.dataset.paused).toBeUndefined();
  });

  it("批准后收缩为一行高的已解决行并保留撤销入口", async () => {
    const user = userEvent.setup();
    render(<AiApprovalCard title="发送活动邮件" />);

    await user.click(screen.getByRole("button", { name: /^批准执行/ }));

    const row = document.querySelector("[data-slot='ai-approval-card-decision']") as HTMLElement;
    expect(row).toBeTruthy();
    expect(row.dataset.decision).toBe("approved");
    expect(within(row).getByText("发送活动邮件")).toBeTruthy();
    expect(within(row).getByText(/已批准执行 · 刚刚/)).toBeTruthy();

    // 撤销还原为待决卡片
    await user.click(screen.getByRole("button", { name: "重审" }));
    expect(screen.getByRole("button", { name: /^拒绝/ })).toBeTruthy();
  });
});
