import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentThread } from "../../index.js";
import type { CommentThreadMessage, CommentThreadQuote } from "../../index.js";

afterEach(cleanup);

const deferred = <T,>() => {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
};

const THREAD: CommentThreadMessage[] = [
  {
    id: "m1",
    author: { name: "林娜", kind: "user", role: "产品" },
    time: "3 分钟前",
    body: "`/edit` 把定价页里的 customers 改成 members。@Atlas 改完告诉我。",
  },
  {
    id: "m2",
    author: { name: "Atlas", kind: "agent", role: "助理" },
    time: "1 分钟前",
    body: "改完了，快照测试全绿。",
    status: "done",
    statusLabel: "编辑已完成",
    details: ["pricing.tsx:24 customers → members", "pricing.tsx:61 customers → members"],
    reactions: [{ emoji: "👍", count: 2 }],
  },
];

describe("CommentThread", () => {
  it("渲染标题、消息数、命令 chip、@提及与头像角色", () => {
    render(<CommentThread initialMessages={THREAD} />);

    expect(screen.getByRole("heading", { name: "评论" })).toBeTruthy();
    expect(screen.getByText("2 条消息")).toBeTruthy();
    expect(screen.getByText("/edit")).toBeTruthy();
    expect(screen.getByText("@Atlas")).toBeTruthy();
    expect(screen.getByText("林娜")).toBeTruthy();
    expect(screen.getByText("产品")).toBeTruthy();
    expect(screen.getByText("助理")).toBeTruthy();
  });

  it("状态行折叠树状明细，收起时明细不可聚焦", async () => {
    const user = userEvent.setup();
    render(<CommentThread initialMessages={THREAD} />);

    const status = screen.getByRole("button", { name: /编辑已完成/ });
    const detailsId = status.getAttribute("aria-controls");
    expect(detailsId).toBeTruthy();
    const panel = document.getElementById(detailsId ?? "");
    const line = screen.getByText("pricing.tsx:24 customers → members");
    expect(status.getAttribute("aria-expanded")).toBe("false");
    expect(panel?.getAttribute("aria-hidden")).toBe("true");
    expect(line.closest("[inert]")).not.toBeNull();

    await user.click(status);

    expect(status.getAttribute("aria-expanded")).toBe("true");
    expect(panel?.getAttribute("aria-hidden")).toBe("false");
    expect(line.closest("[inert]")).toBeNull();
  });

  it("回车提交回复、清空输入并追加本地消息", async () => {
    const user = userEvent.setup();
    const onReply = vi.fn<(body: string, quote: unknown) => void>();
    render(<CommentThread initialMessages={THREAD} onReply={onReply} />);

    const input = screen.getByRole("textbox", { name: "回复内容" });
    await user.type(input, "收到，下午同步。{Enter}");

    expect(onReply).toHaveBeenCalledWith("收到，下午同步。", null);
    expect((input as HTMLInputElement).value).toBe("");
    expect(screen.getByText("收到，下午同步。")).toBeTruthy();
    expect(screen.getByText("3 条消息")).toBeTruthy();
  });

  it("点击消息上的引用按钮后发送，回复携带原文摘要", async () => {
    const user = userEvent.setup();
    const onReply = vi.fn<(body: string, quote: unknown) => void>();
    render(<CommentThread initialMessages={THREAD} onReply={onReply} />);

    await user.click(screen.getByRole("button", { name: "引用回复 Atlas 的消息" }));
    expect(screen.getByText("回复 Atlas", { selector: "p" })).toBeTruthy();

    const input = screen.getByRole("textbox", { name: "回复内容" });
    await user.type(input, "页脚保留就好。{Enter}");

    expect(onReply).toHaveBeenCalledWith("页脚保留就好。", {
      messageId: "m2",
      author: "Atlas",
      excerpt: "改完了，快照测试全绿。",
    });
    expect(screen.getByText("回复 Atlas", { selector: "span" })).toBeTruthy();
    expect(screen.queryByText("回复 Atlas", { selector: "p" })).toBeNull();
  });

  it("等待异步智能体回复时显示正在输入，返回后追加消息", async () => {
    const user = userEvent.setup();
    const { promise, resolve: resolveReply } = deferred<CommentThreadMessage>();
    const onReply = vi.fn<
      (body: string, quote: CommentThreadQuote | null) => Promise<CommentThreadMessage>
    >(() => promise);
    render(
      <CommentThread
        initialMessages={THREAD}
        assistant={{ name: "Atlas", kind: "agent", role: "助理" }}
        onReply={onReply}
      />,
    );

    await user.type(screen.getByRole("textbox", { name: "回复内容" }), "顺便看下页脚。{Enter}");
    expect(screen.getByText("正在输入")).toBeTruthy();
    expect(screen.getByRole("button", { name: "发送回复" }).hasAttribute("disabled")).toBe(true);

    await act(async () => {
      resolveReply({ id: "m3", author: { name: "Atlas", kind: "agent" }, body: "页脚没问题。" });
    });

    expect(await screen.findByText("页脚没问题。")).toBeTruthy();
    expect(screen.queryByText("正在输入")).toBeNull();
    expect(screen.getByText("4 条消息")).toBeTruthy();
  });

  it("切换表情回应时更新计数与按下态", async () => {
    const user = userEvent.setup();
    const onReact = vi.fn<(id: string, emoji: string, active: boolean) => void>();
    render(<CommentThread initialMessages={THREAD} onReact={onReact} />);

    const pill = screen.getByRole("button", { name: "👍 2 个回应" });
    expect(pill.getAttribute("aria-pressed")).toBe("false");

    await user.click(pill);

    expect(onReact).toHaveBeenCalledWith("m2", "👍", true);
    const active = screen.getByRole("button", { name: "👍 3 个回应，已选择" });
    expect(active.getAttribute("aria-pressed")).toBe("true");
  });

  it("解决按钮回传状态并展示已解决文案，关闭按钮触发回调", async () => {
    const user = userEvent.setup();
    const onResolveChange = vi.fn<(resolved: boolean) => void>();
    const onClose = vi.fn<() => void>();
    const { container } = render(
      <CommentThread
        initialMessages={THREAD}
        onResolveChange={onResolveChange}
        onClose={onClose}
      />,
    );

    await user.click(screen.getByRole("button", { name: "解决" }));
    expect(onResolveChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "已解决" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(container.querySelector('[data-resolved="true"]')).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "已解决" }));
    expect(onResolveChange.mock.calls).toEqual([[true], [false]]);

    await user.click(screen.getByRole("button", { name: "关闭评论" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("受控消息列表不自动追加，空线程显示空状态", async () => {
    const user = userEvent.setup();
    const onReply = vi.fn<(body: string, quote: unknown) => void>();
    const { rerender } = render(<CommentThread messages={THREAD} onReply={onReply} />);

    await user.type(screen.getByRole("textbox", { name: "回复内容" }), "只在外部更新。{Enter}");
    expect(onReply).toHaveBeenCalledTimes(1);
    expect(screen.getByText("2 条消息")).toBeTruthy();
    expect(screen.queryByText("只在外部更新。")).toBeNull();

    rerender(<CommentThread messages={[]} onReply={onReply} />);
    expect(screen.getByText("还没有评论，写下第一条吧。")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "回复内容" })).toBeTruthy();
  });
});
