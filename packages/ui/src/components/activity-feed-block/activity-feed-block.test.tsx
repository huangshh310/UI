import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import {
  ActivityFeedBlock,
  type ActivityFeedBlockItem,
  type ActivityFeedTab,
} from "../../index.js";

afterEach(cleanup);

const ITEMS: ActivityFeedBlockItem[] = [
  {
    id: "a1",
    actor: "林知远",
    initials: "林",
    title: "发布了 edge-gateway v2.4.1",
    detail: "构建耗时 28s。",
    time: "3 分钟前",
    category: "deploy",
    unread: true,
  },
  {
    id: "a2",
    actor: "陈屿",
    initials: "陈",
    title: "更新了对比度审计基线",
    detail: "主色对比度 4.95:1。",
    time: "2 小时前",
    category: "team",
  },
];

interface FeedEvent {
  event_id: string;
  user: string;
  summary: string;
  kind: "release" | "audit";
}

describe("ActivityFeedBlock", () => {
  it("渲染使用者数据，已读动作只回调使用者且回调载荷为条目", async () => {
    const user = userEvent.setup();
    const read: string[] = [];
    const allRead: string[][] = [];
    render(
      <ActivityFeedBlock
        title="动态"
        data={ITEMS}
        onMarkRead={(item) => read.push(item.id)}
        onMarkAllRead={(items) => allRead.push(items.map((item) => item.id))}
      />,
    );

    expect(screen.getByText("1 条未读")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "标为已读" }));
    await user.click(screen.getByRole("button", { name: "全部已读" }));
    expect(read).toEqual(["a1"]);
    expect(allRead).toEqual([["a1"]]);
    // 组件不伪造已读结果：未读状态仍由 data 决定
    expect(screen.getByText("1 条未读")).toBeTruthy();
  });

  it("未提供回调时不渲染已读入口", () => {
    render(<ActivityFeedBlock data={ITEMS} />);
    expect(screen.queryByRole("button", { name: "标为已读" })).toBeNull();
    expect(screen.queryByRole("button", { name: "全部已读" })).toBeNull();
  });

  it("通过 adapter 转换自有接口数据", () => {
    const events: FeedEvent[] = [
      { event_id: "e1", user: "周宁", summary: "同步了 71 个 Registry 条目", kind: "release" },
    ];
    render(
      <ActivityFeedBlock
        data={events}
        adapter={(source: FeedEvent[]) =>
          source.map((row) => ({
            id: row.event_id,
            actor: row.user,
            initials: row.user.slice(0, 1),
            title: row.summary,
            detail: "",
            time: "刚刚",
            category: row.kind === "release" ? "deploy" : "security",
          }))
        }
      />,
    );
    expect(screen.getByText("同步了 71 个 Registry 条目")).toBeTruthy();
    expect(screen.getByText("周宁")).toBeTruthy();
  });

  it("空、加载与错误态保持标题可见，错误态可重试", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const { rerender, container } = render(
      <ActivityFeedBlock title="动态" labels={{ empty: "还没有动态" }} />,
    );
    expect(screen.getByText("还没有动态")).toBeTruthy();

    rerender(<ActivityFeedBlock title="动态" status="loading" />);
    const root = container.querySelector('[data-slot="activity-feed-block"]');
    expect(root?.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("动态")).toBeTruthy();

    rerender(
      <ActivityFeedBlock
        title="动态"
        status="error"
        error="动态服务不可用"
        onRetry={() => (retried += 1)}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("动态服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(retried).toBe(1);
  });

  it("分类页签支持受控模式，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const changes: ActivityFeedTab[] = [];
    render(
      <ActivityFeedBlock
        data={ITEMS}
        tab="all"
        onTabChange={(tab) => changes.push(tab)}
        labels={{ tabUnread: "Unread", emptyTeam: "No team events" }}
        variant="list"
      />,
    );
    await user.click(screen.getByRole("tab", { name: /Unread/ }));
    expect(changes).toEqual(["unread"]);
    expect(screen.getByRole("tab", { name: /全部/ }).getAttribute("aria-selected")).toBe("true");
  });

  it("非受控页签从 defaultTab 开始并展示分类空态", () => {
    render(<ActivityFeedBlock data={ITEMS.slice(1)} defaultTab="security" />);
    expect(screen.getByText("暂无安全事件")).toBeTruthy();
  });
});
