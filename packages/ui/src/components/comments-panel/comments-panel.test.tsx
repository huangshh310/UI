import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentsPanel } from "../../index.js";
import type { CommentsPanelComment } from "../../index.js";

afterEach(cleanup);

const COMMENTS: CommentsPanelComment[] = [
  {
    id: "edit-1",
    author: { name: "Mara Lindqvist" },
    time: "3 分钟前",
    createdAt: Date.parse("2026-12-14T04:10:00Z"),
    text: "/Edit 把定价页里的「客户」改成「会员」。",
  },
  {
    id: "question-1",
    author: { name: "Jonas Weber" },
    time: "6 分钟前",
    createdAt: Date.parse("2026-12-14T04:07:00Z"),
    text: "要不要在首屏也提一下发布折扣？",
  },
  {
    id: "comment-1",
    author: { name: "Lena Hart" },
    time: "9 分钟前",
    createdAt: Date.parse("2026-12-14T04:04:00Z"),
    text: "新版插画在手机上看起来很好。",
  },
  {
    id: "edit-2",
    author: { name: "Theo Brandt" },
    time: "12 分钟前",
    createdAt: Date.parse("2026-12-14T04:01:00Z"),
    text: "/Edit 把每个常见问题答案压缩到两句话。",
  },
  {
    id: "question-2",
    author: { name: "Sofia Marin" },
    time: "15 分钟前",
    createdAt: Date.parse("2026-12-14T03:58:00Z"),
    text: "周五之前能上线吗？",
  },
];

const deferred = () => {
  let resolve!: () => void;
  const promise = new Promise<void>((settle) => {
    resolve = settle;
  });
  return { promise, resolve };
};

describe("CommentsPanel", () => {
  it("渲染标题、筛选页签、编辑计数与 /edit 指令", () => {
    render(
      <CommentsPanel
        comments={COMMENTS}
        onRunEdit={vi.fn<(comment: CommentsPanelComment) => void>()}
      />,
    );

    expect(screen.getByRole("heading", { name: "评论" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "全部" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "提问" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /编辑，2 个/ })).toBeTruthy();
    expect(screen.getAllByText("/Edit")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "运行编辑" })).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });

  it("按问题与编辑筛选评论", async () => {
    const user = userEvent.setup();
    render(
      <CommentsPanel
        comments={COMMENTS}
        onRunEdit={vi.fn<(comment: CommentsPanelComment) => void>()}
      />,
    );

    await user.click(screen.getByRole("tab", { name: "提问" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getByText("要不要在首屏也提一下发布折扣？")).toBeTruthy();
    expect(screen.queryByText("新版插画在手机上看起来很好。")).toBeNull();

    await user.click(screen.getByRole("tab", { name: /编辑，2 个/ }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "运行编辑" })).toHaveLength(2);

    await user.click(screen.getByRole("tab", { name: "全部" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });

  it("解决评论后切换文案并从编辑计数中移除", async () => {
    const user = userEvent.setup();
    const onResolveChange = vi.fn<(comment: CommentsPanelComment, resolved: boolean) => void>();
    render(<CommentsPanel comments={COMMENTS} onResolveChange={onResolveChange} />);

    await user.click(screen.getAllByRole("button", { name: "解决评论" })[0]!);

    expect(onResolveChange).toHaveBeenCalledWith(COMMENTS[0], true);
    expect(
      document.querySelector('[data-comment-id="edit-1"]')?.getAttribute("data-resolved"),
    ).toBe("true");
    expect(screen.getByRole("button", { name: "重新打开评论" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /编辑，1 个/ })).toBeTruthy();
  });

  it("运行编辑时显示运行中，完成后移除按钮并减少计数", async () => {
    const user = userEvent.setup();
    const { promise, resolve } = deferred();
    const onRunEdit = vi.fn<(comment: CommentsPanelComment) => Promise<void>>(() => promise);
    render(<CommentsPanel comments={COMMENTS} onRunEdit={onRunEdit} />);

    await user.click(screen.getAllByRole("button", { name: "运行编辑" })[0]!);

    expect(onRunEdit).toHaveBeenCalledWith(COMMENTS[0]);
    expect(screen.getByRole("button", { name: "运行中…" }).hasAttribute("disabled")).toBe(true);

    await act(async () => {
      resolve();
    });

    expect(screen.queryByRole("button", { name: "运行中…" })).toBeNull();
    expect(screen.getByText("编辑已应用")).toBeTruthy();
    expect(screen.getByRole("button", { name: "撤销" })).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "运行编辑" })).toHaveLength(1);
    await user.click(screen.getByRole("tab", { name: /编辑，1 个/ }));
    expect(screen.getByText("编辑已应用")).toBeTruthy();
    expect(screen.getByRole("button", { name: "撤销" })).toBeTruthy();
  });

  it("新增评论后追加、清空输入并回调 onAdd", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn<(comment: CommentsPanelComment) => void>();
    render(<CommentsPanel comments={COMMENTS} onAdd={onAdd} />);

    const input = screen.getByRole("textbox", { name: "添加评论" });
    await user.type(input, "补充一条评论{Enter}");

    expect(onAdd).toHaveBeenCalledTimes(1);
    expect(onAdd.mock.calls[0]?.[0]).toMatchObject({
      text: "补充一条评论",
      author: { name: "你" },
    });
    expect(screen.getByText("补充一条评论")).toBeTruthy();
    expect((input as HTMLInputElement).value).toBe("");
    expect(screen.getByRole("tab", { name: "全部" }).getAttribute("aria-selected")).toBe("true");
  });

  it("撤销已应用编辑后恢复运行按钮与计数", async () => {
    const user = userEvent.setup();
    const onUndoEdit = vi.fn<(comment: CommentsPanelComment) => void>();
    render(
      <CommentsPanel
        comments={COMMENTS}
        onRunEdit={vi.fn<(comment: CommentsPanelComment) => void>()}
        onUndoEdit={onUndoEdit}
      />,
    );

    await user.click(screen.getAllByRole("button", { name: "运行编辑" })[0]!);
    expect(await screen.findByText("编辑已应用")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "撤销" }));

    expect(onUndoEdit).toHaveBeenCalledWith(COMMENTS[0]);
    expect(screen.queryByText("编辑已应用")).toBeNull();
    expect(screen.getAllByRole("button", { name: "运行编辑" })).toHaveLength(2);
    expect(screen.getByRole("tab", { name: /编辑，2 个/ })).toBeTruthy();
  });

  it("在编辑筛选下新增普通评论会切回全部", async () => {
    const user = userEvent.setup();
    render(<CommentsPanel comments={COMMENTS} />);

    await user.click(screen.getByRole("tab", { name: /编辑，2 个/ }));
    await user.type(screen.getByRole("textbox", { name: "添加评论" }), "普通评论{Enter}");

    expect(screen.getByRole("tab", { name: "全部" }).getAttribute("aria-selected")).toBe("true");
    expect(screen.getByText("普通评论")).toBeTruthy();
  });

  it("切换排序为最早优先后重排列表", async () => {
    const user = userEvent.setup();
    render(<CommentsPanel comments={COMMENTS} />);

    await user.click(screen.getByRole("button", { name: "排序评论" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "最早优先" }));

    expect(screen.getAllByRole("listitem")[0]?.textContent).toContain("Sofia Marin");
  });

  it("没有匹配评论时显示空状态", async () => {
    const user = userEvent.setup();
    render(
      <CommentsPanel
        comments={[
          {
            id: "comment-only",
            author: { name: "Lena Hart" },
            text: "只是一条普通评论。",
          },
        ]}
      />,
    );

    await user.click(screen.getByRole("tab", { name: "提问" }));
    expect(screen.getByText("没有符合条件的评论")).toBeTruthy();
  });

  it("关闭按钮触发 onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn<() => void>();
    render(<CommentsPanel comments={COMMENTS} onClose={onClose} />);

    await user.click(screen.getByRole("button", { name: "关闭评论" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
