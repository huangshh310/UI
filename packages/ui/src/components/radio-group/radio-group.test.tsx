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
});
