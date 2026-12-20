import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { Sortable } from "../../index.js";

beforeAll(() => {
  if (typeof Element !== "undefined" && !Element.prototype.getAnimations) {
    Element.prototype.getAnimations = () => [];
  }
});

afterEach(cleanup);

const ITEMS = [
  { id: "a", title: "校验设计 Token", subtitle: "WCAG AA 对比度" },
  { id: "b", title: "生成 Registry", subtitle: "单文件扁平化" },
  { id: "c", title: "执行浏览器 E2E", subtitle: "亮/暗双主题" },
];

describe("Sortable", () => {
  it("支持键盘 Space 拿起、方向键重排并 Space 放下提交新顺序", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(ids: string[]) => void>();

    render(<Sortable ariaLabel="构建流水线" data={ITEMS} onValueChange={onValueChange} />);
    const options = screen.getAllByRole("listitem");
    expect(options[0]?.textContent).toContain("校验设计 Token");

    options[0]?.focus();
    await user.keyboard(" ");
    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");

    expect(onValueChange).toHaveBeenCalledWith(["b", "a", "c"]);
  });

  it("支持 divided 发丝列表变体、compact 密度与序号展示", () => {
    const { container } = render(
      <Sortable
        ariaLabel="模型回退队列"
        data={ITEMS}
        variant="divided"
        density="compact"
        showIndex
      />,
    );
    const root = container.querySelector('[data-slot="sortable"]');
    expect(root?.getAttribute("data-variant")).toBe("divided");
    expect(root?.getAttribute("data-density")).toBe("compact");
    expect(screen.getByText("01")).toBeTruthy();
  });

  it("grid 布局：容器切换为网格并支持键盘向右换位", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(ids: string[]) => void>();
    const assets = [
      { id: "cover", title: "封面主视觉" },
      { id: "hero", title: "首页横幅" },
      { id: "icon", title: "应用图标" },
    ];

    const { container } = render(
      <Sortable
        ariaLabel="媒体资产网格"
        data={assets}
        layout="grid"
        onValueChange={onValueChange}
      />,
    );
    expect(container.querySelector('[data-slot="sortable"]')?.getAttribute("data-layout")).toBe(
      "grid",
    );
    expect(container.querySelector("ul")?.className).toContain("grid-cols-2");

    const first = screen.getAllByRole("listitem")[0];
    expect(first?.textContent).toContain("封面主视觉");
    first?.focus();
    await user.keyboard(" ");
    await user.keyboard("{ArrowRight}");
    await user.keyboard(" ");
    expect(onValueChange).toHaveBeenCalledWith(["hero", "cover", "icon"]);
  });

  it("受控模式下父级可拒绝新顺序实现持久化失败回滚", async () => {
    const user = userEvent.setup();
    // 模拟持久化失败：回调收到新顺序但不更新受控 value，UI 必须停留在旧顺序
    const onValueChange = vi.fn<(ids: string[]) => void>();
    render(
      <Sortable
        ariaLabel="持久化任务"
        data={ITEMS}
        value={["a", "b", "c"]}
        onValueChange={onValueChange}
      />,
    );

    const options = screen.getAllByRole("listitem");
    options[0]?.focus();
    await user.keyboard(" ");
    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");

    expect(onValueChange).toHaveBeenCalledWith(["b", "a", "c"]);
    const after = screen.getAllByRole("listitem");
    expect(after[0]?.textContent).toContain("校验设计 Token");
    expect(after[1]?.textContent).toContain("生成 Registry");
  });

  it("defaultValue 决定初始顺序，adapter 转换自有接口数据，labels 覆盖读屏文案", async () => {
    const user = userEvent.setup();
    const response = {
      tasks: [
        { key: "x", name: "First" },
        { key: "y", name: "Second" },
      ],
    };
    render(
      <Sortable
        data={response}
        adapter={(source: typeof response) =>
          source.tasks.map((task) => ({ id: task.key, title: task.name }))
        }
        defaultValue={["y", "x"]}
        labels={{
          list: "Tasks",
          itemRole: "draggable item",
          moved: (title, position) => `Moved ${title} to ${position}`,
        }}
      />,
    );
    const list = screen.getByRole("list", { name: "Tasks" });
    const options = screen.getAllByRole("listitem");
    expect(list).toBeTruthy();
    expect(options[0]?.textContent).toContain("Second");
    expect(options[0]?.getAttribute("aria-roledescription")).toBe("draggable item");

    options[0]?.focus();
    await user.keyboard(" ");
    await user.keyboard("{ArrowDown}");
    await user.keyboard(" ");
    expect(screen.getByText("Moved First to 1")).toBeTruthy();
  });

  it("空数据进入空态，加载与错误态由 status 驱动并回调重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(
      <Sortable data={[]} labels={{ empty: "没有待排序任务" }} />,
    );
    expect(screen.getByText("没有待排序任务")).toBeTruthy();
    expect(screen.queryByRole("list")).toBeNull();

    rerender(<Sortable status="loading" />);
    expect(container.querySelector('[data-slot="sortable"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<Sortable status="error" error="顺序加载失败" onRetry={onRetry} />);
    // @ui-sdk/core 在 body 上挂有全局播报区（role=alert），断言限定在组件根节点内
    const root = container.querySelector<HTMLElement>('[data-slot="sortable"]')!;
    expect(within(root).getByRole("alert").textContent).toContain("顺序加载失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
