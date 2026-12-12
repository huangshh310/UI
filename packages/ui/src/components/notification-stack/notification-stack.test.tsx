import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NotificationStack } from "../../index.js";
import type { NotificationStackItem } from "../../index.js";

afterEach(cleanup);

const ITEMS: NotificationStackItem[] = [
  {
    id: "dark",
    badge: "NEW",
    title: "深色模式上线",
    description: "界面已跟随系统主题，也可以在设置中手动选择。",
    actionLabel: "试一下",
  },
  {
    id: "maintain",
    badge: "NOTICE",
    title: "计划内维护",
    description: "周日 02:00 至 03:00 UTC 短暂离线，数据不受影响。",
    actionLabel: "查看状态",
    actionHref: "https://example.com/status",
    tone: "warning",
  },
  { id: "review", title: "Reviewer 留下 3 条评论", time: "8 分钟前" },
];

describe("NotificationStack", () => {
  it("叠放渲染通知，仅最前一张可读可交互，后排缩小露出边缘", () => {
    render(<NotificationStack notifications={ITEMS} />);

    expect(screen.getByRole("status").textContent).toContain("深色模式上线");
    const cards = document.querySelectorAll('[data-slot="notification-stack-item"]');
    expect(cards).toHaveLength(3);
    expect(
      document.querySelectorAll('[data-slot="notification-stack-item"][aria-hidden="true"]'),
    ).toHaveLength(2);
    expect(cards[1]?.getAttribute("style")).toContain("scale(0.95)");
    expect(cards[2]?.getAttribute("style")).toContain("scale(0.9)");
  });

  it("点关闭后首卡滑出、下一张升到前排并回调", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn<(id: string) => void>();

    render(<NotificationStack notifications={ITEMS} onDismiss={onDismiss} />);
    await user.click(screen.getByRole("button", { name: "关闭通知：深色模式上线" }));

    expect(onDismiss).toHaveBeenCalledWith("dark");
    // 首卡滑出期间，下一张立即在 DOM 顺序上补位
    expect(screen.getByRole("status").textContent).toContain("计划内维护");
    // 滑出动画结束后卡片才真正移除
    await vi.waitFor(() => {
      expect(document.querySelectorAll('[data-slot="notification-stack-item"]')).toHaveLength(2);
    });
  });

  it("点操作按钮触发 onAction 并同样滑出关闭", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn<(id: string) => void>();

    render(<NotificationStack notifications={ITEMS} onAction={onAction} />);
    await user.click(screen.getByRole("button", { name: "试一下" }));

    expect(onAction).toHaveBeenCalledWith("dark");
    expect(screen.getByRole("status").textContent).toContain("计划内维护");
  });

  it("带 actionHref 的操作渲染为链接", () => {
    render(<NotificationStack notifications={[ITEMS[1]!]} />);
    const link = screen.getByRole("link", { name: /查看状态/ });
    expect(link.getAttribute("href")).toBe("https://example.com/status");
  });

  it("全部关闭后显示空状态", async () => {
    const user = userEvent.setup();
    render(<NotificationStack notifications={[ITEMS[0]!]} />);

    await user.click(screen.getByRole("button", { name: "关闭通知：深色模式上线" }));
    expect(await screen.findByText("没有新通知")).toBeTruthy();
  });
});
