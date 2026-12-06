/**
 * ToggleGroup 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ToggleGroup } from "../../index.js";

afterEach(cleanup);

describe("ToggleGroup", () => {
  it("单选模式点击选项后替换当前值并回调字符串数组", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string[]) => void>();
    render(
      <ToggleGroup
        defaultValue={["left"]}
        onValueChange={onValueChange}
        options={[
          { value: "left", label: "左对齐" },
          { value: "center", label: "居中" },
        ]}
      />,
    );

    await user.click(screen.getByRole("button", { name: "居中" }));
    expect(screen.getByRole("button", { name: "居中" }).getAttribute("aria-pressed")).toBe("true");
    expect(screen.getByRole("button", { name: "左对齐" }).getAttribute("aria-pressed")).toBe(
      "false",
    );
    expect(onValueChange).toHaveBeenLastCalledWith(["center"]);
  });
});
