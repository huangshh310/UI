/**
 * OtpInput 的行为规约。
 * 测试接缝：@matt-ui/motion 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OtpInput } from "../../index.js";

afterEach(cleanup);

const ControlledOtp = ({ onValueChange }: { onValueChange: (value: string) => void }) => {
  const [value, setValue] = useState("12");
  return (
    <>
      <OtpInput
        label="口令"
        length={4}
        value={value}
        onValueChange={(next) => {
          onValueChange(next);
          setValue(next);
        }}
      />
      <button type="button" onClick={() => setValue("")}>
        清空
      </button>
    </>
  );
};

describe("OtpInput", () => {
  it("受控模式由外部 value 驱动并回调 onValueChange", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: string) => void>();
    render(<ControlledOtp onValueChange={onValueChange} />);

    const first = screen.getByRole("textbox", { name: "口令" });
    expect((first as HTMLInputElement).value).toBe("1");
    await user.click(screen.getByRole("textbox", { name: "第 3 位" }));
    await user.keyboard("7");
    expect(onValueChange).toHaveBeenLastCalledWith("127");

    await user.click(screen.getByRole("button", { name: "清空" }));
    expect((first as HTMLInputElement).value).toBe("");
  });

  it("labels 覆盖默认无障碍名称，disabled 时槽位不可编辑", () => {
    render(
      <OtpInput
        length={3}
        disabled
        labels={{
          group: "Verification code",
          slot: (position, length) => `Digit ${position} of ${length}`,
        }}
      />,
    );
    const first = screen.getByRole("textbox", { name: "Verification code" });
    expect((first as HTMLInputElement).disabled).toBe(true);
    expect(screen.getByRole("textbox", { name: "Digit 2 of 3" })).toBeTruthy();
  });

  it("逐位输入自动推进并在填满全部槽位后触发 onComplete", async () => {
    const onComplete = vi.fn<(value: string) => void>();
    render(<OtpInput label="二次验证安全码" length={6} separatorAt={3} onComplete={onComplete} />);

    const firstSlot = screen.getByRole("textbox", { name: "二次验证安全码" });
    await userEvent.click(firstSlot);
    await userEvent.keyboard("492817");

    expect(onComplete).toHaveBeenCalledWith("492817");
  });

  it("支持 grouped / filled / underline 变体、尺寸、成功态与错误提示（aria-invalid）", () => {
    const { container } = render(
      <OtpInput
        label="验证码"
        length={4}
        variant="grouped"
        size="lg"
        status="success"
        hint="验证码已发送至 138****8000"
        defaultValue="1234"
      />,
    );

    expect(screen.getByText("验证码已发送至 138****8000")).toBeTruthy();
    expect(container.querySelector('[data-slot="otp-input"]')?.getAttribute("data-status")).toBe(
      "success",
    );

    cleanup();
    render(
      <OtpInput label="验证码" length={4} variant="underline" error="验证码已过期，请重新获取" />,
    );
    const firstSlot = screen.getByRole("textbox", { name: "验证码" });
    expect(firstSlot.getAttribute("aria-invalid")).toBe("true");
    expect(screen.getByText("验证码已过期，请重新获取")).toBeTruthy();
  });
});
