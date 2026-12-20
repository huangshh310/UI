/** NotificationStack 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NotificationStack, type NotificationStackItem } from "../../index.js";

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

const cards = () => document.querySelectorAll('[data-slot="notification-stack-item"]');

describe("NotificationStack", () => {
  it("叠放渲染通知，仅最前一张可读可交互，后排缩小露出边缘", () => {
    render(<NotificationStack data={ITEMS} />);

    expect(screen.getByRole("status").textContent).toContain("深色模式上线");
    expect(cards()).toHaveLength(3);
    expect(
      document.querySelectorAll('[data-slot="notification-stack-item"][aria-hidden="true"]'),
    ).toHaveLength(2);
    expect(cards()[1]?.getAttribute("style")).toContain("scale(0.95)");
    expect(cards()[2]?.getAttribute("style")).toContain("scale(0.9)");
  });

  it("卡片列表跟随 data 变化", () => {
    const { rerender } = render(<NotificationStack data={[ITEMS[2]!]} />);
    expect(cards()).toHaveLength(1);
    rerender(<NotificationStack data={ITEMS} />);
    expect(cards()).toHaveLength(3);
    expect(screen.getByRole("status").textContent).toContain("深色模式上线");
  });

  it("通过 adapter 把自有接口数据转换为通知条目", () => {
    const response = { inbox: [{ key: "n1", subject: "账单已出", ago: "刚刚" }] };
    render(
      <NotificationStack
        data={response}
        adapter={(source: typeof response) =>
          source.inbox.map((row) => ({ id: row.key, title: row.subject, time: row.ago }))
        }
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("账单已出");
    expect(screen.getByText("刚刚")).toBeTruthy();
  });

  it("点关闭后首卡滑出、下一张升到前排，动画结束后回报已关闭列表", async () => {
    const user = userEvent.setup();
    const onDismiss = vi.fn<(id: string) => void>();
    const onDismissedIdsChange = vi.fn<(ids: string[]) => void>();

    render(
      <NotificationStack
        data={ITEMS}
        onDismiss={onDismiss}
        onDismissedIdsChange={onDismissedIdsChange}
      />,
    );
    await user.click(screen.getByRole("button", { name: "关闭通知：深色模式上线" }));

    expect(onDismiss).toHaveBeenCalledWith("dark");
    expect(screen.getByRole("status").textContent).toContain("计划内维护");
    await vi.waitFor(() => expect(cards()).toHaveLength(2));
    expect(onDismissedIdsChange).toHaveBeenCalledWith(["dark"]);
  });

  it("受控 dismissedIds 决定隐藏的卡片", async () => {
    const user = userEvent.setup();
    const onDismissedIdsChange = vi.fn<(ids: string[]) => void>();
    const { rerender } = render(
      <NotificationStack
        data={ITEMS}
        dismissedIds={["dark"]}
        onDismissedIdsChange={onDismissedIdsChange}
      />,
    );
    expect(cards()).toHaveLength(2);
    await user.click(screen.getByRole("button", { name: "关闭通知：计划内维护" }));
    await vi.waitFor(() => expect(onDismissedIdsChange).toHaveBeenCalledWith(["dark", "maintain"]));
    // 父组件未更新 dismissedIds 前卡片保留
    expect(cards()).toHaveLength(2);
    rerender(<NotificationStack data={ITEMS} dismissedIds={[]} />);
    expect(cards()).toHaveLength(3);
  });

  it("点操作按钮触发 onAction 并同样滑出关闭；未提供 onAction 时不渲染操作按钮", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn<(id: string) => void>();

    const { rerender } = render(<NotificationStack data={ITEMS} />);
    expect(screen.queryByRole("button", { name: "试一下" })).toBeNull();

    rerender(<NotificationStack data={ITEMS} onAction={onAction} />);
    await user.click(screen.getByRole("button", { name: "试一下" }));
    expect(onAction).toHaveBeenCalledWith("dark");
    expect(screen.getByRole("status").textContent).toContain("计划内维护");
  });

  it("带 actionHref 的操作渲染为链接", () => {
    render(<NotificationStack data={[ITEMS[1]!]} />);
    const link = screen.getByRole("link", { name: /查看状态/ });
    expect(link.getAttribute("href")).toBe("https://example.com/status");
  });

  it("全部关闭后显示空态，文案可经 labels 覆盖", async () => {
    vi.useFakeTimers();
    render(
      <NotificationStack
        data={[ITEMS[0]!]}
        labels={{ empty: "收件箱已清空", dismiss: (title) => `Dismiss ${title}` }}
      />,
    );
    act(() => screen.getByRole("button", { name: "Dismiss 深色模式上线" }).click());
    act(() => vi.advanceTimersByTime(300));
    expect(screen.getByText("收件箱已清空")).toBeTruthy();
    vi.useRealTimers();
  });

  it("加载与错误态：错误态带重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<NotificationStack status="loading" />);
    expect(document.querySelector('[aria-busy="true"]')).toBeTruthy();
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(<NotificationStack status="error" error="通知服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("通知服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
