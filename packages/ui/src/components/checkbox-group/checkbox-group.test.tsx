/**
 * CheckboxGroup 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CheckboxGroup } from "../../index.js";

afterEach(cleanup);

const options = [
  { value: "apple", label: "Apple" },
  { value: "banana", label: "Banana" },
  { value: "cherry", label: "Cherry" },
];

describe("CheckboxGroup", () => {
  it("维护数组值，parent 可全选、清空并进入半选态", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(<CheckboxGroup options={options} showParent onValueChange={onValueChange} />);

    await userEvent.click(screen.getByRole("checkbox", { name: "全部" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["apple", "banana", "cherry"]);

    await userEvent.click(screen.getByRole("checkbox", { name: "Banana" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["apple", "cherry"]);
    expect(screen.getByRole("checkbox", { name: "全部" }).getAttribute("aria-checked")).toBe(
      "mixed",
    );
  });
});
