/**
 * ToggleGroup 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToggleGroup, type ToggleGroupOption } from "../../index.js";

afterEach(cleanup);

const OPTIONS: ToggleGroupOption[] = [
  { value: "left", label: "左对齐" },
  { value: "center", label: "居中" },
];

const pressed = (name: string) => screen.getByRole("button", { name }).getAttribute("aria-pressed");

describe("ToggleGroup", () => {
  it("单选模式点击选项后替换当前值并回调字符串数组", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(<ToggleGroup defaultValue={["left"]} onValueChange={onValueChange} options={OPTIONS} />);

    await user.click(screen.getByRole("button", { name: "居中" }));
    expect(pressed("居中")).toBe("true");
    expect(pressed("左对齐")).toBe("false");
    expect(onValueChange).toHaveBeenLastCalledWith(["center"]);
  });

  it("受控模式只随外部 value 变化", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string[]) => void>();
    const { rerender } = render(
      <ToggleGroup value={["left"]} onValueChange={onValueChange} options={OPTIONS} />,
    );

    await user.click(screen.getByRole("button", { name: "居中" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["center"]);
    expect(pressed("左对齐")).toBe("true");

    rerender(<ToggleGroup value={["center"]} onValueChange={onValueChange} options={OPTIONS} />);
    expect(pressed("居中")).toBe("true");
    expect(pressed("左对齐")).toBe("false");
  });

  it("多选模式累积按下值，禁用项不可切换", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(
      <ToggleGroup
        multiple
        aria-label="文字样式"
        onValueChange={onValueChange}
        options={[
          { value: "bold", label: "加粗" },
          { value: "italic", label: "斜体" },
          { value: "strike", label: "删除线", disabled: true },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "加粗" }));
    await user.click(screen.getByRole("button", { name: "斜体" }));
    expect(onValueChange).toHaveBeenLastCalledWith(["bold", "italic"]);
    await user.click(screen.getByRole("button", { name: "删除线" }));
    expect(pressed("删除线")).toBe("false");
    expect(screen.getByRole("group", { name: "文字样式" })).toBeTruthy();
  });
});
