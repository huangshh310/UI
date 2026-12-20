import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { CollaborationStream, type StreamSend } from "../../index.js";

const agents = [
  { id: "writer", name: "撰稿人", model: "Pro" },
  { id: "editor", name: "编辑" },
  { id: "review", name: "Reviewer" },
];

function setup() {
  const sent: StreamSend[] = [];
  const user = userEvent.setup();
  render(
    <CollaborationStream
      data={{
        agents,
        messages: [
          { id: "price", kind: "question", from: "editor", to: "you", text: "价格确认了吗？" },
        ],
      }}
      placeholder="给参与者发消息"
      onSend={(value) => sent.push(value)}
    />,
  );
  return {
    user,
    sent,
    field: screen.getByPlaceholderText<HTMLTextAreaElement>("给参与者发消息"),
  };
}

afterEach(cleanup);

describe("CollaborationStream 消息输入", () => {
  it("忽略空白消息和输入法确认，保留换行，默认发给所有人并清空输入框", async () => {
    const { user, sent, field } = setup();
    await user.type(field, "  {Enter}价格已确认");
    fireEvent.keyDown(field, { key: "Enter", isComposing: true });
    await user.keyboard("{Shift>}{Enter}{/Shift}可以发布  ");
    expect(sent).toEqual([]);
    await user.keyboard("{Enter}");
    expect(sent).toEqual([{ text: "价格已确认\n可以发布", to: ["all"] }]);
    expect(field.value).toBe("");
    expect(document.activeElement).toBe(field);
  });

  it("用方向键循环候选，Tab 和回车补全，发送时按成员顺序去重", async () => {
    const { user, field, sent } = setup();
    await user.type(field, "请 @");
    const menu = screen.getByRole("listbox");
    expect(field.getAttribute("aria-controls")).toBe(menu.id);
    await user.keyboard("{ArrowUp}");
    expect(screen.getByRole("option", { selected: true }).textContent).toContain("Reviewer");
    await user.keyboard("{Tab}@稿{Enter}@rev{Tab}");
    expect(field.value).toBe("请 @Reviewer @撰稿人 @Reviewer ");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(sent).toEqual([]);
    await user.click(screen.getByRole("button", { name: "发送" }));
    expect(sent[0]).toEqual({
      text: "请 @Reviewer @撰稿人 @Reviewer",
      to: ["writer", "review"],
    });
  });

  it("邮箱和未匹配的昵称不会误发给其他成员", async () => {
    const { user, field, sent } = setup();
    await user.type(field, "hello@reviewer.com @编辑部 你好{Enter}");
    expect(sent[0]?.to).toEqual(["all"]);
  });
  it("提及按钮能反复开合菜单，选择前不写入正文", async () => {
    const { user, field } = setup();
    const toggle = screen.getByRole("button", { name: "提及智能体" });
    await user.type(field, "收到");
    await user.click(toggle);
    expect(screen.getByRole("option", { name: /撰稿人/ }).textContent).toContain("Pro");
    await user.click(toggle);
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(field.value).toBe("收到");
    await user.click(toggle);
    await user.click(screen.getByRole("option", { name: "编辑" }));
    expect(field.value).toBe("收到 @编辑 ");
    expect(document.activeElement).toBe(field);
  });

  it("回复时聚焦输入框，问题作者排在提及的成员之前且只收一次", async () => {
    const { user, field, sent } = setup();
    await user.click(screen.getByRole("button", { name: /回复/ }));
    expect(document.activeElement).toBe(field);
    await user.keyboard("@撰稿人 @编辑 审核完成{Enter}");
    expect(sent[0]).toEqual({
      text: "@撰稿人 @编辑 审核完成",
      to: ["editor", "writer"],
      replyTo: "price",
    });
    expect(screen.queryByRole("button", { name: "取消回复" })).toBeNull();
    await user.keyboard("已发布{Enter}");
    expect(sent[1]).toEqual({ text: "已发布", to: ["all"] });
  });

  it("Escape 先关闭提及，再退出回复，保留草稿", async () => {
    const { user, field } = setup();
    await user.click(screen.getByRole("button", { name: /回复/ }));
    await user.keyboard("请 @{Escape}");
    expect(screen.queryByRole("listbox")).toBeNull();
    expect(screen.getByRole("button", { name: "取消回复" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("button", { name: "取消回复" })).toBeNull();
    expect(field.value).toBe("请 @");
  });
});

describe("CollaborationStream 附件预览", () => {
  it("显示来源、元信息与自定义预览，Escape 关闭后回到触发附件", async () => {
    const user = userEvent.setup();
    render(
      <CollaborationStream
        data={{
          agents,
          messages: [
            {
              id: "files",
              kind: "share",
              from: "writer",
              to: "editor",
              at: "16:00",
              text: "请审核定价",
              attachments: [
                {
                  label: "定价.csv",
                  meta: "三种方案",
                  preview: <strong>基础版每月 12 元</strong>,
                },
                { label: "素材/" },
              ],
            },
          ],
        }}
      />,
    );
    const trigger = screen.getByRole("button", { name: /定价\.csv/ });
    await user.click(trigger);
    const dialog = await screen.findByRole("dialog", { name: "定价.csv" });
    expect(dialog.textContent).toContain("撰稿人");
    expect(dialog.textContent).toContain("16:00");
    expect(dialog.textContent).toContain("三种方案");
    expect(within(dialog).getByText("基础版每月 12 元")).toBeTruthy();
    await waitFor(() =>
      expect(document.activeElement).toBe(within(dialog).getByRole("button", { name: "关闭预览" })),
    );
    await user.keyboard("{Escape}");
    await waitFor(() => expect(document.activeElement).toBe(trigger));
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(screen.getByRole("button", { name: /素材/ }));
    expect(await screen.findByText("暂无预览内容")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "关闭预览" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
  });
});
