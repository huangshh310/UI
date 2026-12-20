import { act, cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CommentsPanel } from "../../index.js";
import type { CommentsPanelComment, CommentsPanelProps } from "../../index.js";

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

const patch = (list: CommentsPanelComment[], id: string, change: Partial<CommentsPanelComment>) =>
  list.map((comment) => (comment.id === id ? { ...comment, ...change } : comment));

/** 模拟使用者：在回调中更新评论数据 */
const Harness = ({
  onRunEdit,
  ...props
}: Omit<CommentsPanelProps, "data" | "adapter"> & { initial?: CommentsPanelComment[] }) => {
  const [comments, setComments] = useState(props.initial ?? COMMENTS);
  return (
    <CommentsPanel
      {...props}
      data={comments}
      onAdd={(text) =>
        setComments((list) => [
          ...list,
          { id: `new-${list.length}`, author: { name: "许然" }, createdAt: Date.now(), text },
        ])
      }
      onResolveChange={(comment, resolved) =>
        setComments((list) => patch(list, comment.id, { resolved }))
      }
      onRunEdit={async (comment) => {
        await onRunEdit?.(comment);
        setComments((list) => patch(list, comment.id, { applied: true }));
      }}
      onUndoEdit={(comment) => setComments((list) => patch(list, comment.id, { applied: false }))}
    />
  );
};

describe("CommentsPanel", () => {
  it("渲染使用者提供的评论、筛选页签、编辑计数与 /edit 指令", () => {
    render(
      <CommentsPanel
        data={COMMENTS}
        onRunEdit={vi.fn<(comment: CommentsPanelComment) => void>()}
      />,
    );

    expect(screen.getByRole("heading", { name: "评论" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: "全部" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /编辑，2 个/ })).toBeTruthy();
    expect(screen.getAllByText("/Edit")).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "运行编辑" })).toHaveLength(2);
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
  });

  it("未提供回调时不渲染输入区、运行、解决与撤销入口", () => {
    render(<CommentsPanel data={[{ ...COMMENTS[0]!, applied: true }]} />);
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "运行编辑" })).toBeNull();
    expect(screen.queryByRole("button", { name: "解决评论" })).toBeNull();
    expect(screen.queryByRole("button", { name: "撤销" })).toBeNull();
    expect(screen.getByText("编辑已应用")).toBeTruthy();
  });

  it("通过 adapter 把自有接口数据转换为评论", () => {
    interface ApiNote {
      key: string;
      by: string;
      note: string;
    }
    render(
      <CommentsPanel
        data={[{ key: "n1", by: "周屿", note: "首屏要不要加折扣？" }]}
        adapter={(rows: ApiNote[]) =>
          rows.map((row) => ({ id: row.key, author: { name: row.by }, text: row.note }))
        }
      />,
    );
    expect(screen.getByText("周屿")).toBeTruthy();
    expect(screen.getByText("首屏要不要加折扣？")).toBeTruthy();
  });

  it("筛选页签支持非受控与受控", async () => {
    const user = userEvent.setup();
    const onFilterChange = vi.fn<(filter: string) => void>();
    const { rerender } = render(<CommentsPanel data={COMMENTS} onFilterChange={onFilterChange} />);

    await user.click(screen.getByRole("tab", { name: "提问" }));
    expect(screen.getAllByRole("listitem")).toHaveLength(2);
    expect(screen.queryByText("新版插画在手机上看起来很好。")).toBeNull();

    rerender(<CommentsPanel data={COMMENTS} filter="all" onFilterChange={onFilterChange} />);
    await user.click(screen.getByRole("tab", { name: /编辑/ }));
    expect(screen.getAllByRole("listitem")).toHaveLength(5);
    expect(onFilterChange.mock.calls).toEqual([["questions"], ["edits"]]);
  });

  it("解决评论回传新状态，使用者更新数据后从编辑计数中移除", async () => {
    const user = userEvent.setup();
    render(<Harness />);

    await user.click(screen.getAllByRole("button", { name: "解决评论" })[0]!);

    expect(
      document.querySelector('[data-comment-id="edit-1"]')?.getAttribute("data-resolved"),
    ).toBe("true");
    expect(screen.getByRole("button", { name: "重新打开评论" })).toBeTruthy();
    expect(screen.getByRole("tab", { name: /编辑，1 个/ })).toBeTruthy();
    expect(screen.getByRole("status").textContent).toBe("已解决评论");
  });

  it("运行编辑时显示运行中，完成后按数据展示已应用并可撤销", async () => {
    const user = userEvent.setup();
    const { promise, resolve } = deferred();
    const onRunEdit = vi.fn<(comment: CommentsPanelComment) => Promise<void>>(() => promise);
    render(<Harness onRunEdit={onRunEdit} />);

    await user.click(screen.getAllByRole("button", { name: "运行编辑" })[0]!);
    expect(onRunEdit).toHaveBeenCalledWith(COMMENTS[0]);
    expect(screen.getByRole("button", { name: "运行中…" }).hasAttribute("disabled")).toBe(true);

    await act(async () => resolve());

    expect(screen.getByText("编辑已应用")).toBeTruthy();
    expect(screen.getAllByRole("button", { name: "运行编辑" })).toHaveLength(1);
    await user.click(screen.getByRole("button", { name: "撤销" }));
    expect(screen.queryByText("编辑已应用")).toBeNull();
    expect(screen.getByRole("tab", { name: /编辑，2 个/ })).toBeTruthy();
  });

  it("运行失败时显示重试", async () => {
    const user = userEvent.setup();
    const onRunEdit = vi.fn<(comment: CommentsPanelComment) => Promise<void>>(() =>
      Promise.reject(new Error("boom")),
    );
    render(<CommentsPanel data={COMMENTS} onRunEdit={onRunEdit} />);

    await user.click(screen.getAllByRole("button", { name: "运行编辑" })[0]!);
    expect(await screen.findByRole("button", { name: "重试" })).toBeTruthy();
  });

  it("提交新评论回调正文并清空输入", async () => {
    const user = userEvent.setup();
    const onAdd = vi.fn<(text: string) => void>();
    render(<CommentsPanel data={COMMENTS} onAdd={onAdd} />);

    const input = screen.getByRole("textbox", { name: "添加评论" });
    await user.type(input, "补充一条评论{Enter}");

    expect(onAdd).toHaveBeenCalledWith("补充一条评论");
    expect((input as HTMLInputElement).value).toBe("");
  });

  it("排序支持非受控与受控", async () => {
    const user = userEvent.setup();
    const onSortChange = vi.fn<(sort: string) => void>();
    const { rerender } = render(<CommentsPanel data={COMMENTS} onSortChange={onSortChange} />);

    await user.click(screen.getByRole("button", { name: "排序评论" }));
    await user.click(await screen.findByRole("menuitemradio", { name: "最早优先" }));
    expect(screen.getAllByRole("listitem")[0]?.textContent).toContain("Sofia Marin");
    expect(onSortChange).toHaveBeenCalledWith("oldest");

    rerender(<CommentsPanel data={COMMENTS} sort="newest" />);
    expect(screen.getAllByRole("listitem")[0]?.textContent).toContain("Mara Lindqvist");
  });

  it("空、筛选无结果、加载与错误态，文案可经 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <CommentsPanel data={[{ id: "c", author: { name: "Lena" }, text: "普通评论。" }]} />,
    );
    await user.click(screen.getByRole("tab", { name: "提问" }));
    expect(screen.getByText("没有符合条件的评论")).toBeTruthy();

    rerender(<CommentsPanel data={[]} labels={{ empty: "这页还没人评论" }} />);
    expect(screen.getByText("这页还没人评论")).toBeTruthy();

    rerender(<CommentsPanel status="loading" />);
    expect(screen.getByRole("article").getAttribute("aria-busy")).toBe("true");

    rerender(<CommentsPanel status="error" error="评论加载失败" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("评论加载失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("tab", { name: "全部" })).toBeTruthy();
  });

  it("关闭按钮触发 onClose", async () => {
    const user = userEvent.setup();
    const onClose = vi.fn<() => void>();
    render(<CommentsPanel data={COMMENTS} onClose={onClose} labels={{ close: "Close" }} />);

    await user.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});
