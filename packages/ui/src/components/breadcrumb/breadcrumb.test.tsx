import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Breadcrumb } from "../../index.js";

afterEach(cleanup);

const DEEP = [
  { label: "首页", href: "#home" },
  { label: "组件库", href: "#ui" },
  { label: "导航", href: "#nav" },
  { label: "面包屑" },
];

describe("Breadcrumb", () => {
  it("渲染面包屑并在超过 maxItems 时折叠中间层级，点击省略号展开", async () => {
    const user = userEvent.setup();
    render(<Breadcrumb maxItems={3} items={DEEP} />);

    expect(screen.getByRole("navigation", { name: "面包屑导航" })).toBeTruthy();
    expect(screen.queryByText("组件库")).toBeNull();
    expect(screen.getByText("面包屑").getAttribute("aria-current")).toBe("page");

    await user.click(screen.getByRole("button", { name: "展开省略路径" }));
    expect(screen.getByText("组件库")).toBeTruthy();
    expect(document.activeElement?.textContent).toBe("组件库");
  });

  it("受控 expanded 由外部决定是否展开，点击省略号只回调不自行展开", async () => {
    const user = userEvent.setup();
    const onExpandedChange = vi.fn<(expanded: boolean) => void>();
    const view = render(
      <Breadcrumb
        maxItems={3}
        items={DEEP}
        expanded={false}
        onExpandedChange={onExpandedChange}
        labels={{ expand: "Show full path", navigation: "Breadcrumbs" }}
      />,
    );
    expect(screen.getByRole("navigation", { name: "Breadcrumbs" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "Show full path" }));
    expect(onExpandedChange).toHaveBeenCalledWith(true);
    expect(screen.queryByText("组件库")).toBeNull();

    view.rerender(<Breadcrumb maxItems={3} items={DEEP} expanded />);
    expect(screen.getByText("组件库")).toBeTruthy();
    expect(screen.queryByRole("button")).toBeNull();
  });

  it("支持 slash 与 pill 变体并渲染对应标识属性", () => {
    const { container } = render(
      <Breadcrumb
        variant="slash"
        size="sm"
        items={[{ label: "工作区", href: "#ws" }, { label: "设置" }]}
      />,
    );
    const nav = container.querySelector('[data-slot="breadcrumb"]');
    expect(nav?.getAttribute("data-variant")).toBe("slash");
    expect(nav?.getAttribute("data-size")).toBe("sm");
    expect(screen.getByText("/")).toBeTruthy();
  });
});
