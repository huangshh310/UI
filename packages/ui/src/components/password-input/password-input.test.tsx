/**
 * PasswordInput 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PasswordInput } from "../../index.js";

afterEach(cleanup);

describe("PasswordInput", () => {
  it("默认隐藏密码，点击显隐按钮切换 input 类型并回调可见性", async () => {
    const onRevealedChange = vi.fn<(revealed: boolean) => void>();
    render(<PasswordInput label="密码" onRevealedChange={onRevealedChange} />);
    const input = screen.getByLabelText("密码");
    expect(input.getAttribute("type")).toBe("password");

    const toggle = screen.getByRole("button", { name: "显示密码" });
    await userEvent.click(toggle);
    expect(input.getAttribute("type")).toBe("text");
    expect(onRevealedChange).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "隐藏密码" })).toBeTruthy();

    await userEvent.click(screen.getByRole("button", { name: "隐藏密码" }));
    expect(input.getAttribute("type")).toBe("password");
    expect(onRevealedChange).toHaveBeenLastCalledWith(false);
  });
});
