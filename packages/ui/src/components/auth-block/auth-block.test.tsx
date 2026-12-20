import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AuthBlock, type AuthMode, type AuthPayload } from "../../index.js";

afterEach(cleanup);

describe("AuthBlock", () => {
  it("填写邮箱与密码提交登录表单并支持切换注册模式", async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn<(payload: AuthPayload) => void>();

    render(<AuthBlock onSubmit={onSubmit} />);
    await user.type(screen.getByLabelText("工作邮箱"), "ada@example.com");
    await user.type(screen.getByLabelText("密码"), "secret-123");
    await user.click(screen.getByRole("button", { name: "立即登录" }));

    expect(onSubmit).toHaveBeenCalledWith({
      mode: "login",
      email: "ada@example.com",
      password: "secret-123",
    });

    await user.click(screen.getByRole("button", { name: "注册新账号" }));
    expect(screen.getByRole("button", { name: "创建工作区账号" })).toBeTruthy();
  });

  it("未提供 onSsoClick 与 onForgotPassword 时不渲染对应动作入口", () => {
    render(<AuthBlock showForgotPassword />);
    expect(screen.queryByRole("button", { name: /单点登录/ })).toBeNull();
    expect(screen.queryByRole("button", { name: "忘记密码？" })).toBeNull();
  });

  it("支持 split 双栏品牌布局并渲染使用者传入的展示数据", () => {
    render(
      <AuthBlock
        layout="split"
        brandName="Acme Studio"
        variant="elevated"
        showcaseTitle="面向企业团队的身份工作台"
        showcaseMetrics={[{ value: "24/7", label: "审计日志留存" }]}
      />,
    );
    expect(screen.getByText("登录 Acme Studio")).toBeTruthy();
    expect(screen.getByText("面向企业团队的身份工作台")).toBeTruthy();
    expect(screen.getByText("审计日志留存")).toBeTruthy();
  });

  it("支持多 SSO 提供方、忘记密码回调与错误提示横幅", async () => {
    const user = userEvent.setup();
    const onSsoClick = vi.fn<(providerId?: string) => void>();
    const onForgotPassword = vi.fn<() => void>();

    render(
      <AuthBlock
        showForgotPassword
        error="邮箱或密码不正确，请重试。"
        ssoProviders={[
          { id: "github", label: "GitHub" },
          { id: "passkey", label: "Passkey" },
        ]}
        onSsoClick={onSsoClick}
        onForgotPassword={onForgotPassword}
      />,
    );

    expect(screen.getByRole("alert").textContent).toContain("邮箱或密码不正确");
    expect(screen.getByLabelText("工作邮箱").getAttribute("aria-describedby")).toBe(
      screen.getByRole("alert").id,
    );
    await user.click(screen.getByRole("button", { name: "Passkey" }));
    expect(onSsoClick).toHaveBeenCalledWith("passkey");

    await user.click(screen.getByRole("button", { name: "忘记密码？" }));
    expect(onForgotPassword).toHaveBeenCalledTimes(1);
  });

  it("支持受控模式、disabled / readOnly / required 与 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onModeChange = vi.fn<(mode: AuthMode) => void>();

    const { rerender } = render(
      <AuthBlock
        mode="login"
        onModeChange={onModeChange}
        required={false}
        labels={{
          loginTitle: () => "Sign in",
          emailLabel: "Email",
          passwordLabel: "Password",
          loginSubmit: "Continue",
          switchToSignup: "Create account",
        }}
        data-testid="auth-root"
      />,
    );

    expect(screen.getByTestId("auth-root")).toBeTruthy();
    expect(screen.getByText("Sign in")).toBeTruthy();
    expect(screen.getByLabelText("Email").hasAttribute("required")).toBe(false);
    await user.click(screen.getByRole("button", { name: "Create account" }));
    expect(onModeChange).toHaveBeenCalledWith("signup");
    expect(screen.getByRole("button", { name: "Continue" })).toBeTruthy();

    rerender(<AuthBlock disabled readOnly />);
    expect((screen.getByLabelText("工作邮箱") as HTMLInputElement).disabled).toBe(true);
    expect((screen.getByLabelText("工作邮箱") as HTMLInputElement).readOnly).toBe(true);
    expect((screen.getByRole("button", { name: "立即登录" }) as HTMLButtonElement).disabled).toBe(
      true,
    );
  });
});
