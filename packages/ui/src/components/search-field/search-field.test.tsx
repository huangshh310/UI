/**
 * SearchField 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { SearchField } from "../../index.js";

afterEach(cleanup);

describe("SearchField", () => {
  it("输入搜索词并通过清空按钮重置，同时触发 value 与 clear 回调", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    const onClear = vi.fn<() => void>();
    render(<SearchField label="搜索" onValueChange={onValueChange} onClear={onClear} />);
    const input = screen.getByRole("searchbox", { name: "搜索" });

    await userEvent.type(input, "button");
    expect(onValueChange).toHaveBeenLastCalledWith("button");

    await userEvent.click(screen.getByRole("button", { name: "清空搜索" }));
    expect((input as HTMLInputElement).value).toBe("");
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(onClear).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "清空搜索" })).toBeNull();
  });

  it("受控模式只回报新值，清空按钮名称可经 labels 覆盖", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <SearchField
        label="Search"
        value="docs"
        onValueChange={onValueChange}
        labels={{ clear: "Clear search" }}
      />,
    );
    const input = screen.getByRole("searchbox", { name: "Search" }) as HTMLInputElement;

    await userEvent.type(input, "x");
    expect(onValueChange).toHaveBeenLastCalledWith("docsx");
    expect(input.value).toBe("docs");

    await userEvent.click(screen.getByRole("button", { name: "Clear search" }));
    expect(onValueChange).toHaveBeenLastCalledWith("");
    expect(input.value).toBe("docs");
  });

  it("只读或禁用时不渲染清空按钮，错误提示关联到输入框", () => {
    render(<SearchField label="Search" defaultValue="docs" readOnly error="Required" />);
    const input = screen.getByRole("searchbox", { name: "Search" });
    expect(screen.queryByRole("button")).toBeNull();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.getAttribute("aria-describedby")).toBeTruthy();
  });
});
