import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AutonomyDial, type AgentAction, type AutonomyLevel } from "../../index.js";

afterEach(cleanup);

const sampleActions: AgentAction[] = [
  { id: "read", label: "读取文件与文档", detail: "云盘 · 知识库", risk: "safe" },
  { id: "draft", label: "起草邮件", risk: "safe" },
  { id: "send", label: "发送客户邮件", detail: "面向外部客户", risk: "risky" },
  { id: "delete", label: "删除文件", risk: "destructive" },
  { id: "spend", label: "发起付款", detail: "单笔上限 ¥3,500", risk: "destructive" },
];

describe("AutonomyDial", () => {
  it("按默认档位分组操作并支持键盘切换三个自主度档位", async () => {
    const user = userEvent.setup();
    const onLevelChange = vi.fn<(level: AutonomyLevel) => void>();

    render(
      <AutonomyDial
        title="销售助手"
        actions={sampleActions}
        defaultLevel={1}
        defaultPinned={["spend"]}
        onLevelChange={onLevelChange}
      />,
    );

    const group = screen.getByRole("group", { name: "自主度" });
    const radios = within(group).getAllByRole<HTMLInputElement>("radio");
    expect(radios).toHaveLength(3);
    expect(radios[1]?.checked).toBe(true);

    const autoSection = screen.getByRole("group", { name: /自主执行/ });
    const askSection = screen.getByRole("group", { name: /先询问你/ });
    expect(within(autoSection).getAllByRole("listitem")).toHaveLength(2);
    expect(within(askSection).getAllByRole("listitem")).toHaveLength(3);

    radios[1]?.focus();
    await user.keyboard("{ArrowRight}");
    expect(radios[2]?.checked).toBe(true);
    expect(onLevelChange).toHaveBeenLastCalledWith(2);
    expect(within(autoSection).getAllByRole("listitem")).toHaveLength(4);
    expect(within(askSection).getAllByRole("listitem")).toHaveLength(1);

    await user.keyboard("{ArrowRight}");
    expect(radios[2]?.checked).toBe(true);

    await user.keyboard("{Home}");
    expect(radios[0]?.checked).toBe(true);
    expect(onLevelChange).toHaveBeenLastCalledWith(0);
    expect(within(autoSection).queryAllByRole("listitem")).toHaveLength(0);
    expect(within(autoSection).getByText("所有操作均会先向你确认")).toBeTruthy();
    expect(within(askSection).getAllByRole("listitem")).toHaveLength(5);
  });

  it("支持通过锁按钮将操作固定为始终询问，并在全自动档位生效", async () => {
    const user = userEvent.setup();
    const onPinnedChange = vi.fn<(pinned: string[]) => void>();

    render(
      <AutonomyDial
        actions={sampleActions}
        defaultLevel={2}
        defaultPinned={["spend"]}
        onPinnedChange={onPinnedChange}
      />,
    );

    const autoSection = screen.getByRole("group", { name: /自主执行/ });
    const askSection = screen.getByRole("group", { name: /先询问你/ });
    expect(within(autoSection).getAllByRole("listitem")).toHaveLength(4);
    expect(within(askSection).getAllByRole("listitem")).toHaveLength(1);

    const sendPin = screen.getByRole("button", { name: /锁定为始终询问：发送客户邮件/ });
    expect(sendPin.getAttribute("aria-pressed")).toBe("false");
    await user.click(sendPin);
    expect(onPinnedChange).toHaveBeenLastCalledWith(["spend", "send"]);
    expect(within(autoSection).getAllByRole("listitem")).toHaveLength(3);
    expect(within(askSection).getAllByRole("listitem")).toHaveLength(2);

    const spendPin = screen.getByRole("button", { name: /发起付款：已锁定为始终询问/ });
    expect(spendPin.getAttribute("aria-pressed")).toBe("true");
    await user.click(spendPin);
    await user.click(screen.getByRole("button", { name: /发送客户邮件：已锁定为始终询问/ }));
    expect(within(askSection).queryAllByRole("listitem")).toHaveLength(0);
    expect(within(askSection).getByText("所有操作均由智能体自主执行")).toBeTruthy();
  });

  it("支持受控模式与实时状态播报", async () => {
    const user = userEvent.setup();
    const onLevelChange = vi.fn<(level: AutonomyLevel) => void>();
    const onPinnedChange = vi.fn<(pinned: string[]) => void>();

    const { rerender } = render(
      <AutonomyDial
        actions={sampleActions}
        level={1 as AutonomyLevel}
        pinned={["spend"]}
        onLevelChange={onLevelChange}
        onPinnedChange={onPinnedChange}
      />,
    );

    await user.click(screen.getByRole("radio", { name: "全自动" }));
    expect(onLevelChange).toHaveBeenCalledWith(2);
    expect(screen.getByRole<HTMLInputElement>("radio", { name: "风险时询问" }).checked).toBe(true);

    rerender(
      <AutonomyDial
        actions={sampleActions}
        level={2}
        pinned={["spend"]}
        onLevelChange={onLevelChange}
        onPinnedChange={onPinnedChange}
      />,
    );

    const live = screen.getByRole("status");
    expect(live.textContent).toContain("全自动");
    expect(live.textContent).toContain("4");
    expect(live.textContent).toContain("1");
  });
});
