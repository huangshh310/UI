/** CommentThread 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentThread } from "../../index.js";
import type { CommentThreadMessage, CommentThreadQuote } from "../../index.js";

afterEach(cleanup);

const deferred = () => {
  let resolve!: () => void;
  const promise = new Promise<void>((settle) => {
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
  it("渲染使用者提供的消息、命令 chip、@提及与头像角色", () => {
    render(<CommentThread data={THREAD} />);

    expect(screen.getByRole("heading", { name: "评论" })).toBeTruthy();
    expect(screen.getByText("2 条消息")).toBeTruthy();
    expect(screen.getByText("/edit")).toBeTruthy();
    expect(screen.getByText("@Atlas")).toBeTruthy();
    expect(screen.getByText("产品")).toBeTruthy();
    expect(screen.getByText("助理")).toBeTruthy();
  });

  it("未提供回调时不渲染回复框、引用、解决与可切换的表情回应", () => {
    render(<CommentThread data={THREAD} />);

    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: /引用回复/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "解决" })).toBeNull();
    expect(screen.queryByRole("button", { name: /👍/ })).toBeNull();
    expect(screen.getByText("👍 2 个回应")).toBeTruthy();
  });

  it("通过 adapter 把自有接口数据转换为消息", () => {
    interface ApiComment {
      uid: string;
      user: string;
      text: string;
    }
    render(
      <CommentThread
        data={[{ uid: "c1", user: "陈安", text: "同意保留栏目名。" }]}
        adapter={(rows: ApiComment[]) =>
          rows.map((row) => ({ id: row.uid, author: { name: row.user }, body: row.text }))
        }
      />,
    );
    expect(screen.getByText("陈安")).toBeTruthy();
    expect(screen.getByText("同意保留栏目名。")).toBeTruthy();
    expect(screen.getByText("1 条消息")).toBeTruthy();
  });

  it("状态行折叠树状明细，收起时明细不可聚焦", async () => {
    const user = userEvent.setup();
    render(<CommentThread data={THREAD} />);

    const status = screen.getByRole("button", { name: /编辑已完成/ });
    const panel = document.getElementById(status.getAttribute("aria-controls") ?? "");
    const line = screen.getByText("pricing.tsx:24 customers → members");
    expect(status.getAttribute("aria-expanded")).toBe("false");
    expect(panel?.getAttribute("aria-hidden")).toBe("true");
    expect(line.closest("[inert]")).not.toBeNull();

    await user.click(status);

    expect(status.getAttribute("aria-expanded")).toBe("true");
    expect(line.closest("[inert]")).toBeNull();
  });

  it("回车提交回复并清空输入，消息由使用者追加", async () => {
    const user = userEvent.setup();
    const onReply = vi.fn<(body: string, quote: CommentThreadQuote | null) => void>();
    render(<CommentThread data={THREAD} onReply={onReply} />);

    const input = screen.getByRole("textbox", { name: "回复内容" });
    await user.type(input, "收到，下午同步。{Enter}");

    expect(onReply).toHaveBeenCalledWith("收到，下午同步。", null);
    expect((input as HTMLInputElement).value).toBe("");
    expect(screen.getByText("2 条消息")).toBeTruthy();
    expect(screen.queryByText("收到，下午同步。")).toBeNull();
  });

  it("引用消息后发送，回调携带原文摘要", async () => {
    const user = userEvent.setup();
    const onReply = vi.fn<(body: string, quote: CommentThreadQuote | null) => void>();
    render(<CommentThread data={THREAD} onReply={onReply} />);

    await user.click(screen.getByRole("button", { name: "引用回复 Atlas 的消息" }));
    expect(screen.getByText("回复 Atlas", { selector: "p" })).toBeTruthy();
    await user.type(screen.getByRole("textbox", { name: "回复内容" }), "页脚保留就好。{Enter}");

    expect(onReply).toHaveBeenCalledWith("页脚保留就好。", {
      messageId: "m2",
      author: "Atlas",
      excerpt: "改完了，快照测试全绿。",
    });
    expect(screen.queryByText("回复 Atlas", { selector: "p" })).toBeNull();
  });

  it("onReply 返回 Promise 时显示输入中，拒绝后显示错误提示", async () => {
    const user = userEvent.setup();
    const first = deferred();
    let rejectReply!: () => void;
    const second = new Promise<void>((_, reject) => {
      rejectReply = () => reject(new Error("timeout"));
    });
    const onReply = vi
      .fn<(body: string, quote: CommentThreadQuote | null) => Promise<void>>()
      .mockReturnValueOnce(first.promise)
      .mockReturnValueOnce(second);
    render(
      <CommentThread
        data={THREAD}
        assistant={{ name: "Atlas", kind: "agent" }}
        onReply={onReply}
      />,
    );
    const input = screen.getByRole("textbox", { name: "回复内容" });

    await user.type(input, "顺便看下页脚。{Enter}");
    expect(screen.getByText("正在输入")).toBeTruthy();
    expect(screen.getByRole("button", { name: "发送回复" }).hasAttribute("disabled")).toBe(true);
    await act(async () => first.resolve());
    expect(screen.queryByText("正在输入")).toBeNull();

    await user.type(input, "再试一次{Enter}");
    await act(async () => rejectReply());
    expect(screen.getByRole("alert").textContent).toBe("助手暂时没有回应，请稍后再试。");
  });

  it("切换表情回应时回传切换后的状态", async () => {
    const user = userEvent.setup();
    const onReact = vi.fn<(id: string, emoji: string, active: boolean) => void>();
    render(<CommentThread data={THREAD} onReact={onReact} />);

    const pill = screen.getByRole("button", { name: "👍 2 个回应" });
    expect(pill.getAttribute("aria-pressed")).toBe("false");
    await user.click(pill);
    expect(onReact).toHaveBeenCalledWith("m2", "👍", true);
  });

  it("已解决态支持非受控与受控，关闭按钮触发回调", async () => {
    const user = userEvent.setup();
    const onResolveChange = vi.fn<(resolved: boolean) => void>();
    const onClose = vi.fn<() => void>();
    const { container, rerender } = render(
      <CommentThread data={THREAD} onResolveChange={onResolveChange} onClose={onClose} />,
    );

    await user.click(screen.getByRole("button", { name: "解决" }));
    expect(screen.getByRole("button", { name: "已解决" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(container.querySelector('[data-resolved="true"]')).toBeTruthy();

    rerender(<CommentThread data={THREAD} resolved={false} onResolveChange={onResolveChange} />);
    await user.click(screen.getByRole("button", { name: "解决" }));
    expect(screen.getByRole("button", { name: "解决" })).toBeTruthy();
    expect(onResolveChange.mock.calls).toEqual([[true], [true]]);

    rerender(<CommentThread data={THREAD} onClose={onClose} />);
    await user.click(screen.getByRole("button", { name: "关闭评论" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("空、加载与错误态保持标题与回复框，可重试并覆盖文案", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <CommentThread data={[]} onReply={() => {}} labels={{ empty: "暂无讨论" }} />,
    );
    expect(screen.getByText("暂无讨论")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "回复内容" })).toBeTruthy();

    rerender(<CommentThread status="loading" />);
    expect(screen.getByRole("article").getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(<CommentThread status="error" error="评论服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("评论服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("heading", { name: "评论" })).toBeTruthy();
  });

  it("labels 覆盖内部文案", () => {
    render(
      <CommentThread
        data={THREAD}
        onReply={() => {}}
        labels={{ messageCount: (count) => `${count} messages`, replyInput: "Reply" }}
      />,
    );
    expect(screen.getByText("2 messages")).toBeTruthy();
    expect(screen.getByRole("textbox", { name: "Reply" })).toBeTruthy();
  });
});
