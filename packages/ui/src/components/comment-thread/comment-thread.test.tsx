import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentThread } from "../../index.js";
import type { CommentThreadItem } from "../../index.js";

afterEach(cleanup);

const COMMENT: CommentThreadItem = {
  id: "review",
  author: { name: "林娜", kind: "user" },
  time: "3 分钟前",
  body: "`/edit` 把定价页所有的「customers」改成「members」。",
  status: "done",
  statusLabel: "编辑已完成",
  details: ["pricing.tsx:24 customers → members", "pricing.tsx:61 customers → members"],
  replies: [
    {
      id: "atlas",
      author: { name: "Atlas", kind: "agent", role: "智能体" },
      time: "1 分钟前",
      body: "已完成替换，共 2 处。",
      replies: [
        {
          id: "nested",
          author: { name: "林娜", kind: "user" },
          time: "刚刚",
          body: "收到，我再核对一遍快照。",
        },
      ],
    },
  ],
};

describe("CommentThread", () => {
  it("渲染标题计数、主评论、命令 chip 与嵌套回复", () => {
    render(<CommentThread comment={COMMENT} />);

    expect(screen.getByText("评论")).toBeTruthy();
    expect(screen.getByText("3 条消息")).toBeTruthy();
    expect(screen.getByText("/edit")).toBeTruthy();
    expect(screen.getByText(/把定价页所有的/)).toBeTruthy();
    expect(screen.getByText("已完成替换，共 2 处。")).toBeTruthy();
    expect(screen.getByText("收到，我再核对一遍快照。")).toBeTruthy();
  });

  it("Details 折叠展开并渲染等宽明细行", async () => {
    const user = userEvent.setup();
    render(<CommentThread comment={COMMENT} />);

    const status = screen.getByRole("button", { name: /编辑已完成/ });
    expect(status.getAttribute("aria-expanded")).toBe("false");
    await user.click(status);
    expect(status.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("pricing.tsx:24 customers → members")).toBeTruthy();
    await user.click(status);
    expect(status.getAttribute("aria-expanded")).toBe("false");
  });

  it("底部输入框常驻，回车提交后追加回复并清空输入", async () => {
    const user = userEvent.setup();
    const onReply = vi.fn<(body: string) => void>();

    render(<CommentThread comment={COMMENT} onReply={onReply} />);
    const input = screen.getByRole("textbox", { name: "回复内容" });
    await user.type(input, "收到，下午同步。{Enter}");

    expect(onReply).toHaveBeenCalledWith("收到，下午同步。");
    expect(screen.getByText("收到，下午同步。")).toBeTruthy();
    expect((input as HTMLInputElement).value).toBe("");
    expect(screen.getByText("4 条消息")).toBeTruthy();
  });

  it("Resolve 切换已解决态并回传，线程内容淡化", async () => {
    const user = userEvent.setup();
    const onResolveChange = vi.fn<(resolved: boolean) => void>();

    const { container } = render(
      <CommentThread comment={COMMENT} onResolveChange={onResolveChange} />,
    );
    const resolve = screen.getByRole("button", { name: /解决/ });
    expect(resolve.getAttribute("aria-pressed")).toBe("false");
    await user.click(resolve);

    expect(onResolveChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: /已解决/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(container.querySelector("article")?.className).toContain("border-emerald-500/45");

    await user.click(screen.getByRole("button", { name: /已解决/ }));
    expect(onResolveChange).toHaveBeenLastCalledWith(false);
  });

  it("处理中的评论禁用回复输入", () => {
    render(
      <CommentThread comment={{ ...COMMENT, status: "thinking", statusLabel: "正在整理回复…" }} />,
    );

    expect(screen.getByRole("textbox", { name: "回复内容" }).hasAttribute("disabled")).toBe(true);
  });
});
