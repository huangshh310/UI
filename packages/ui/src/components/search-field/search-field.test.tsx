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
});
