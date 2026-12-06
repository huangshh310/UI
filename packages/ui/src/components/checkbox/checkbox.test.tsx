/**
 * Checkbox 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Checkbox } from "../../index.js";

afterEach(cleanup);

describe("Checkbox", () => {
  it("点击标签或按空格切换勾选并回调 onCheckedChange", async () => {
    const onCheckedChange = vi.fn<(checked: boolean) => void>();
    render(<Checkbox label="接受条款" onCheckedChange={onCheckedChange} />);
    const box = screen.getByRole("checkbox", { name: "接受条款" });

    await userEvent.click(screen.getByText("接受条款"));
    expect(box.getAttribute("aria-checked")).toBe("true");

    box.focus();
    await userEvent.keyboard(" ");
    expect(box.getAttribute("aria-checked")).toBe("false");
    expect(onCheckedChange).toHaveBeenLastCalledWith(false);
  });
});
