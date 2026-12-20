import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { CommandMenu } from "../../index.js";

beforeAll(() => {
  if (typeof Element !== "undefined" && !Element.prototype.getAnimations) {
    Element.prototype.getAnimations = () => [];
  }
});

afterEach(cleanup);

const GROUPS = [
  {
    heading: "导航",
    items: [
      {
        id: "docs",
        label: "查看文档",
        description: "浏览全部组件指南",
        badge: "DOC",
        keywords: ["docs", "guide"],
        shortcut: "G D",
      },
      { id: "tokens", label: "设计 Token", keywords: ["color", "theme"] },
    ],
  },
  {
    heading: "操作",
    items: [
      {
        id: "theme",
        label: "切换主题",
        subPage: {
          heading: "选择主题",
          items: [
            { id: "theme-light", label: "浅色模式" },
            { id: "theme-dark", label: "深色模式" },
          ],
        },
      },
    ],
  },
];

describe("CommandMenu", () => {
  it("打开命令面板后可过滤命令、执行选择并渲染多键帽与页脚提示", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string) => void>();

    render(<CommandMenu triggerLabel="命令面板" size="lg" groups={GROUPS} onSelect={onSelect} />);

    await user.click(screen.getByRole("button", { name: /命令面板/ }));
    expect(screen.getByText("DOC")).toBeTruthy();
    expect(screen.getByText("选择")).toBeTruthy();

    const input = await screen.findByPlaceholderText("输入命令或关键词…");
    await user.type(input, "Token");

    const item = await screen.findByRole("option", { name: /设计 Token/, hidden: true });
    await user.click(item);
    expect(onSelect).toHaveBeenCalledWith("tokens");
  });

  it("支持进入子页面栈并返回上一级", async () => {
    const user = userEvent.setup();
    const onSelect = vi.fn<(id: string) => void>();

    render(<CommandMenu defaultOpen groups={GROUPS} onSelect={onSelect} />);
    await user.click(await screen.findByRole("option", { name: /切换主题/, hidden: true }));

    expect(await screen.findByText("选择主题")).toBeTruthy();
    await user.click(screen.getByRole("option", { name: /深色模式/, hidden: true }));
    expect(onSelect).toHaveBeenCalledWith("theme-dark");
  });

  it("支持 inline 内嵌模式、assistantFallback 兜底搜索与底部执行反馈", async () => {
    const user = userEvent.setup();
    const calls: [string, string | undefined][] = [];

    render(
      <CommandMenu
        assistantFallback
        groups={[
          {
            id: "suggestions",
            heading: "推荐操作",
            quickShortcuts: true,
            items: [
              { id: "mail", label: "撰写邮件", hint: "收件箱" },
              { id: "task", label: "创建任务", hint: "看板" },
            ],
          },
        ]}
        inline
        onSelect={(id, query) => calls.push([id, query])}
        surface="clean"
        title="快捷命令"
      />,
    );

    const input = screen.getByRole("combobox", { name: "快捷命令" });
    await user.click(screen.getByRole("option", { name: /撰写邮件/ }));
    expect(calls[0]).toEqual(["mail", undefined]);
    expect(screen.getAllByText("撰写邮件")).toHaveLength(2);

    await user.type(input, "zzzzzz");
    const askOpt = await screen.findByRole("option", { name: /询问助手关于 “zzzzzz”/ });
    await user.click(askOpt);
    expect(calls[1]).toEqual(["ask", "zzzzzz"]);
  });

  it("支持受控 query / pages 与 labels 覆盖，以及原生属性透传", async () => {
    const user = userEvent.setup();
    const onQueryChange = vi.fn<(q: string) => void>();
    const onPagesChange = vi.fn<(pages: string[]) => void>();

    const { rerender } = render(
      <CommandMenu
        inline
        data-testid="cmd-root"
        groups={GROUPS}
        onQueryChange={onQueryChange}
        labels={{
          placeholder: "Search commands...",
          empty: "No commands found",
          back: "Go back",
          selectHint: "Navigate",
          executeHint: "Run",
          backHint: "Back",
          closeHint: "Close",
        }}
      />,
    );

    expect(screen.getByTestId("cmd-root")).toBeTruthy();
    const input = screen.getByPlaceholderText("Search commands...");
    expect(screen.getByText("Navigate")).toBeTruthy();
    await user.type(input, "xyz-not-found");
    expect(onQueryChange).toHaveBeenCalled();
    expect(await screen.findByText("No commands found")).toBeTruthy();

    rerender(
      <CommandMenu
        inline
        groups={GROUPS}
        pages={["theme"]}
        onPagesChange={onPagesChange}
        labels={{ back: "Go back" }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "Go back" }));
    expect(onPagesChange).toHaveBeenCalledWith([]);
  });
});
