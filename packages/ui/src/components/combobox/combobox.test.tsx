/**
 * Combobox 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 * 真实浏览器下的键盘导航与浮层打开时的无障碍焦点审计由展示站 E2E 覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Combobox } from "../../index.js";

const FRAMEWORKS = [
  { value: "next", label: "Next.js", description: "React 全栈框架", badge: "v16" },
  { value: "vite", label: "Vite", description: "轻量前端构建器", badge: "v7" },
  { value: "astro", label: "Astro", description: "内容优先框架" },
];

afterEach(cleanup);

describe("Combobox", () => {
  it("键入关键字实时过滤选项并高亮命中文本，点击后回填并触发 onValueChange", async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(
      <Combobox
        label="前端框架"
        placeholder="搜索框架…"
        options={FRAMEWORKS}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("combobox", { name: "前端框架" });
    await userEvent.click(input);
    await userEvent.type(input, "vi");

    const options = await screen.findAllByRole("option");
    expect(options).toHaveLength(1);
    expect(options[0]?.querySelector("mark")?.textContent?.toLowerCase()).toBe("vi");

    await userEvent.click(options[0]!);
    expect(onValueChange).toHaveBeenCalledWith("vite");
    expect((input as HTMLInputElement).value).toBe("Vite");
  });

  it("没有匹配项时展示 labels.empty", async () => {
    render(<Combobox label="前端框架" options={FRAMEWORKS} labels={{ empty: "未找到匹配框架" }} />);

    const input = screen.getByRole("combobox", { name: "前端框架" });
    await userEvent.click(input);
    await userEvent.type(input, "zzz");

    expect(await screen.findByText("未找到匹配框架")).toBeTruthy();
    expect(screen.queryAllByRole("option")).toHaveLength(0);
  });

  it("点击清除按钮清空当前选中值并通知 null", async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(
      <Combobox
        label="前端框架"
        options={FRAMEWORKS}
        defaultValue="next"
        onValueChange={onValueChange}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "清除选项" }));
    expect(onValueChange).toHaveBeenCalledWith(null);
    expect((screen.getByRole("combobox", { name: "前端框架" }) as HTMLInputElement).value).toBe("");
  });

  it("支持 multiple 多选模式：可连续勾选生成可移除芯片，并支持移除单个芯片", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(
      <Combobox
        multiple
        label="项目标签"
        placeholder="搜索并添加框架…"
        options={FRAMEWORKS}
        defaultValue={["next"]}
        onValueChange={onValueChange}
      />,
    );

    expect(screen.getByRole("button", { name: "移除 Next.js" })).toBeTruthy();

    const input = screen.getByRole("combobox", { name: "项目标签" });
    await userEvent.click(input);
    await userEvent.click(await screen.findByRole("option", { name: /Vite/ }));
    expect(onValueChange).toHaveBeenLastCalledWith(["next", "vite"]);

    await userEvent.keyboard("{Escape}");
    await userEvent.click(screen.getByRole("button", { name: "移除 Next.js" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["vite"]);
  });

  it("支持变体、提示文案与错误校验态（aria-invalid）", () => {
    render(
      <Combobox
        label="目标框架"
        variant="filled"
        size="lg"
        error="请选择至少一个构建框架"
        options={FRAMEWORKS}
      />,
    );

    const input = screen.getByRole("combobox", { name: "目标框架" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("请选择至少一个构建框架")).toBeTruthy();
  });

  it("支持分组展示、同行 hint 过滤与 keywords 匹配，并展示底部已选计数栏", async () => {
    const grouped = [
      {
        value: "maya",
        label: "Maya Chen",
        hint: "产品设计师",
        group: "设计",
        avatar: true as const,
      },
      {
        value: "sara",
        label: "Sara Okafor",
        hint: "首席工程师",
        group: "工程",
        avatar: true as const,
        keywords: ["staff", "backend"],
      },
    ];
    render(
      <Combobox
        multiple
        surface="clean"
        label="评审人"
        options={grouped}
        defaultValue={["maya"]}
      />,
    );

    const input = screen.getByRole("combobox", { name: "评审人" });
    await userEvent.click(input);
    expect(await screen.findByText("设计")).toBeTruthy();
    expect(screen.getByText("工程")).toBeTruthy();
    expect(screen.getByText("1 项已选")).toBeTruthy();

    await userEvent.type(input, "staff");
    const matches = await screen.findAllByRole("option");
    expect(matches).toHaveLength(1);
    expect(matches[0]?.textContent).toContain("Sara Okafor");
  });

  it("支持 creatable 动态创建新项并立即选中，且多选支持 maxVisibleTags 溢出折叠", async () => {
    const created: string[] = [];
    const options = [
      { value: "maya", label: "Maya Chen", group: "设计", avatar: true as const },
      { value: "jonas", label: "Jonas Weber", group: "设计", avatar: true as const },
      { value: "sara", label: "Sara Okafor", group: "工程", avatar: true as const },
    ];
    render(
      <Combobox
        multiple
        creatable
        surface="classic"
        label="评审人"
        maxVisibleTags={2}
        labels={{ create: (q) => `邀请 “${q}”` }}
        onCreate={(text) => {
          created.push(text);
          return { value: text.toLowerCase(), label: text, avatar: true as const };
        }}
        options={options}
        defaultValue={["maya", "jonas", "sara"]}
      />,
    );

    expect(screen.getByText("+1")).toBeTruthy();

    const input = screen.getByRole("combobox", { name: "评审人" });
    await userEvent.click(input);
    await userEvent.type(input, "Alex Rivera");

    const createBtn = await screen.findByRole("button", { name: "邀请 “Alex Rivera”" });
    await userEvent.click(createBtn);
    expect(created).toEqual(["Alex Rivera"]);
    expect(screen.getByText("+2")).toBeTruthy();
  });

  it("受控 open 只回调变更，由外部决定面板展开", async () => {
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const view = render(
      <Combobox label="前端框架" options={FRAMEWORKS} open={false} onOpenChange={onOpenChange} />,
    );
    const input = screen.getByRole("combobox", { name: "前端框架" });
    await userEvent.click(input);
    await userEvent.type(input, "v");
    expect(onOpenChange).toHaveBeenCalledWith(true);
    expect(screen.queryByRole("option")).toBeNull();
    view.rerender(
      <Combobox label="前端框架" options={FRAMEWORKS} open onOpenChange={onOpenChange} />,
    );
    expect((await screen.findAllByRole("option")).length).toBeGreaterThan(0);
  });

  it("readOnly 时不提供清除入口且选择不改变值", async () => {
    const onValueChange = vi.fn<(value: string | null) => void>();
    render(
      <Combobox
        label="前端框架"
        options={FRAMEWORKS}
        defaultValue="vite"
        readOnly
        onValueChange={onValueChange}
        labels={{ clear: "Clear", toggle: "Open" }}
      />,
    );
    const input = screen.getByRole("combobox", { name: "前端框架" }) as HTMLInputElement;
    expect(input.readOnly).toBe(true);
    expect(screen.queryByRole("button", { name: "Clear" })).toBeNull();
    await userEvent.type(input, "x");
    expect(input.value).toBe("Vite");
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
