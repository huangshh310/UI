/** Pagination 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Pagination } from "../../index.js";

afterEach(cleanup);

describe("Pagination", () => {
  it("渲染页码与省略号，点击页码或上一页/下一页触发回调", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn<(page: number) => void>();

    render(<Pagination page={5} totalPages={12} onPageChange={onPageChange} />);
    expect(screen.getByRole("button", { name: "第 5 页" }).getAttribute("aria-current")).toBe(
      "page",
    );

    await user.click(screen.getByRole("button", { name: "下一页" }));
    expect(onPageChange).toHaveBeenCalledWith(6);

    await user.click(screen.getByRole("button", { name: "第 1 页" }));
    expect(onPageChange).toHaveBeenCalledWith(1);
  });

  it("支持 pills / minimal 变体与首尾页快捷跳转", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn<(page: number) => void>();

    const { container } = render(
      <Pagination
        page={3}
        totalPages={10}
        variant="minimal"
        size="sm"
        showEdges
        onPageChange={onPageChange}
      />,
    );

    const nav = container.querySelector('[data-slot="pagination"]');
    expect(nav?.getAttribute("data-variant")).toBe("minimal");
    expect(nav?.getAttribute("data-size")).toBe("sm");

    await user.click(screen.getByRole("button", { name: "最后一页" }));
    expect(onPageChange).toHaveBeenCalledWith(10);
  });

  it("非受控模式：defaultPage 起步，翻页后内部更新并回调", async () => {
    const user = userEvent.setup();
    const onPageChange = vi.fn<(page: number) => void>();
    render(<Pagination defaultPage={2} totalPages={5} onPageChange={onPageChange} />);

    await user.click(screen.getByRole("button", { name: "下一页" }));
    expect(onPageChange).toHaveBeenCalledWith(3);
    expect(screen.getByRole("button", { name: "第 3 页" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("受控模式：未更新 page 时当前页保持不变", async () => {
    const user = userEvent.setup();
    render(<Pagination page={2} totalPages={5} onPageChange={() => {}} />);
    await user.click(screen.getByRole("button", { name: "第 4 页" }));
    expect(screen.getByRole("button", { name: "第 2 页" }).getAttribute("aria-current")).toBe(
      "page",
    );
  });

  it("文案经 labels 覆盖，aria-label 与原生属性透传到 nav", () => {
    render(
      <Pagination
        defaultPage={1}
        totalPages={3}
        showEdges
        aria-label="Results pages"
        style={{ gap: 8 }}
        labels={{
          previous: "Prev",
          next: "Next",
          first: "First page",
          last: "Last page",
          page: (page) => `Page ${page}`,
        }}
      />,
    );
    const nav = screen.getByRole("navigation", { name: "Results pages" });
    expect(nav.style.gap).toBe("8px");
    expect(screen.getByRole("button", { name: "Prev" }).hasAttribute("disabled")).toBe(true);
    expect(screen.getByRole("button", { name: "Next" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Last page" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Page 2" })).toBeTruthy();
  });
});
