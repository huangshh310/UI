import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { NumberInput } from "../../index.js";

afterEach(cleanup);

describe("NumberInput", () => {
  it("点击加减步进按钮按步长更新数值并遵守上下界", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(val: number | null) => void>();

    render(
      <NumberInput
        label="并发数"
        defaultValue={4}
        min={1}
        max={6}
        step={2}
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("textbox", { name: "并发数" }) as HTMLInputElement;
    expect(input.value).toBe("4");

    await user.click(screen.getByRole("button", { name: "增加" }));
    expect(onValueChange).toHaveBeenCalledWith(6);
    expect(input.value).toBe("6");

    await user.click(screen.getByRole("button", { name: "减少" }));
    expect(onValueChange).toHaveBeenCalledWith(4);
  });

  it("支持 stepper 变体、前后缀单位与错误校验态", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(val: number | null) => void>();

    render(
      <NumberInput
        label="超时阈值"
        variant="stepper"
        size="sm"
        defaultValue={300}
        step={50}
        prefix=">"
        suffix="ms"
        error="阈值不能低于 500ms"
        onValueChange={onValueChange}
      />,
    );

    const input = screen.getByRole("textbox", { name: "超时阈值" });
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByRole("alert").textContent).toBe("阈值不能低于 500ms");
    expect(screen.getByText("ms")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "增加" }));
    expect(onValueChange).toHaveBeenCalledWith(350);
  });

  it("受控模式：value 由父组件决定，点击只回调新值", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(val: number | null) => void>();
    const { rerender } = render(
      <NumberInput label="席位" value={3} onValueChange={onValueChange} />,
    );
    const input = screen.getByRole("textbox", { name: "席位" }) as HTMLInputElement;

    await user.click(screen.getByRole("button", { name: "增加" }));
    expect(onValueChange).toHaveBeenCalledWith(4);
    expect(input.value).toBe("3");

    rerender(<NumberInput label="席位" value={9} onValueChange={onValueChange} />);
    expect(input.value).toBe("9");
  });

  it("步进按钮的无障碍名称可经 labels 覆盖，根节点透传 className 与 style", () => {
    render(
      <NumberInput
        label="Replicas"
        defaultValue={2}
        labels={{ increment: "Increase", decrement: "Decrease" }}
        className="custom-root"
        style={{ maxWidth: 320 }}
      />,
    );
    expect(screen.getByRole("button", { name: "Increase" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Decrease" })).toBeTruthy();
    const root = document.querySelector<HTMLElement>('[data-slot="number-input"]');
    expect(root?.classList.contains("custom-root")).toBe(true);
    expect(root?.style.maxWidth).toBe("320px");
  });

  it("disabled 时步进按钮不可用", () => {
    render(<NumberInput label="上限" defaultValue={1} disabled />);
    expect(screen.getByRole("button", { name: "增加" }).hasAttribute("disabled")).toBe(true);
  });
});
