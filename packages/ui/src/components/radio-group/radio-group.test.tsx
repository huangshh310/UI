/**
 * RadioGroup 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RadioGroup } from "../../index.js";

afterEach(cleanup);

describe("RadioGroup", () => {
  it("点击选择单项，方向键在选项间移动并回调新值", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <RadioGroup
        aria-label="套餐"
        defaultValue="free"
        options={[
          { value: "free", label: "Free" },
          { value: "pro", label: "Pro" },
          { value: "team", label: "Team" },
        ]}
        onValueChange={onValueChange}
      />,
    );

    await userEvent.click(screen.getByRole("radio", { name: "Pro" }));
    expect(onValueChange).toHaveBeenLastCalledWith("pro");

    screen.getByRole("radio", { name: "Free" }).focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(onValueChange).toHaveBeenLastCalledWith("pro");
  });

  it("受控模式只回调新值，由外部更新选中项", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    const options = [
      { value: "free", label: "Free" },
      { value: "pro", label: "Pro" },
    ];
    const { rerender } = render(
      <RadioGroup aria-label="套餐" value="free" options={options} onValueChange={onValueChange} />,
    );

    await userEvent.click(screen.getByRole("radio", { name: "Pro" }));
    expect(onValueChange).toHaveBeenLastCalledWith("pro");
    expect(screen.getByRole("radio", { name: "Free" }).getAttribute("aria-checked")).toBe("true");

    rerender(<RadioGroup aria-label="套餐" value="pro" options={options} />);
    expect(screen.getByRole("radio", { name: "Pro" }).getAttribute("aria-checked")).toBe("true");
  });

  it("error 渲染 role=alert 提示并以 aria-describedby / aria-invalid 关联到组", () => {
    render(
      <RadioGroup
        aria-label="套餐"
        required
        error="请选择一个套餐"
        options={[{ value: "free", label: "Free" }]}
      />,
    );

    const group = screen.getByRole("radiogroup", { name: "套餐" });
    const alert = screen.getByRole("alert");
    expect(alert.textContent).toBe("请选择一个套餐");
    expect(group.getAttribute("aria-describedby")).toBe(alert.id);
    expect(group.getAttribute("aria-invalid")).toBe("true");
  });
});
