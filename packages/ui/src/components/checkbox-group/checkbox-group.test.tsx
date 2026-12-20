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

  it("受控模式由外部 value 决定勾选，labels 覆盖父级文案", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    const view = render(
      <CheckboxGroup
        options={options}
        showParent
        labels={{ parent: "选择全部水果" }}
        value={["apple"]}
        onValueChange={onValueChange}
      />,
    );
    await userEvent.click(screen.getByRole("checkbox", { name: "Banana" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["apple", "banana"]);
    expect(screen.getByRole("checkbox", { name: "Banana" }).getAttribute("aria-checked")).toBe(
      "false",
    );
    view.rerender(
      <CheckboxGroup
        options={options}
        showParent
        labels={{ parent: "选择全部水果" }}
        value={["apple", "banana", "cherry"]}
      />,
    );
    expect(
      screen.getByRole("checkbox", { name: "选择全部水果" }).getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("error 渲染为提示并关联到组，readOnly 阻止切换", async () => {
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(
      <CheckboxGroup
        aria-label="水果"
        options={options}
        readOnly
        error="至少选择一项"
        onValueChange={onValueChange}
      />,
    );
    const group = screen.getByRole("group", { name: "水果" });
    expect(group.getAttribute("aria-describedby")).toBe(screen.getByRole("alert").id);
    await userEvent.click(screen.getByRole("checkbox", { name: "Apple" }));
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
