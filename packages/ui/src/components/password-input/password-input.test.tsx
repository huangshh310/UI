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

  it("受控模式：revealed 由父组件决定，点击只回调", async () => {
    const onRevealedChange = vi.fn<(revealed: boolean) => void>();
    const { rerender } = render(
      <PasswordInput label="令牌" revealed={false} onRevealedChange={onRevealedChange} />,
    );
    const input = screen.getByLabelText("令牌");
    await userEvent.click(screen.getByRole("button", { name: "显示密码" }));
    expect(onRevealedChange).toHaveBeenCalledWith(true);
    expect(input.getAttribute("type")).toBe("password");

    rerender(<PasswordInput label="令牌" revealed onRevealedChange={onRevealedChange} />);
    expect(input.getAttribute("type")).toBe("text");
  });

  it("显隐按钮名称经 labels 覆盖，错误提示关联到输入框，disabled 时隐藏按钮", () => {
    const { rerender } = render(
      <PasswordInput
        label="Password"
        error="Too short"
        required
        labels={{ show: "Show password", hide: "Hide password" }}
        style={{ maxWidth: 280 }}
      />,
    );
    const input = screen.getByLabelText("Password");
    expect(screen.getByRole("button", { name: "Show password" })).toBeTruthy();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(input.hasAttribute("required")).toBe(true);
    const describedBy = input.getAttribute("aria-describedby") ?? "";
    expect(document.getElementById(describedBy)?.textContent).toContain("Too short");
    const root = document.querySelector<HTMLElement>('[data-slot="password-input"]');
    expect(root?.style.maxWidth).toBe("280px");

    rerender(<PasswordInput label="Password" disabled />);
    expect(screen.queryByRole("button")).toBeNull();
  });
});
