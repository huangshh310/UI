/**
 * Field 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { Button, Field, Form, Input } from "../../index.js";

afterEach(cleanup);

describe("Field", () => {
  it("关联标签与描述，并在自定义校验失败时展示错误", async () => {
    render(
      <Form>
        <Field
          name="username"
          label="用户名"
          description="将展示在个人主页"
          control={<Input placeholder="输入用户名" />}
          validate={(value) =>
            String(value ?? "").trim().length < 3 ? "用户名至少 3 个字符" : null
          }
        />
        <Button type="submit">提交</Button>
      </Form>,
    );

    const input = screen.getByRole("textbox", { name: "用户名" });
    expect(input.getAttribute("aria-describedby")).toBeTruthy();

    await userEvent.type(input, "ab");
    await userEvent.click(screen.getByRole("button", { name: "提交" }));

    expect(screen.getByText("用户名至少 3 个字符")).toBeTruthy();
  });

  it("支持外部 error 错误态、horizontal 布局与 optional 标记", () => {
    render(
      <Field
        label="工坊代号"
        optional
        layout="horizontal"
        error="该代号已被占用"
        control={<Input defaultValue="kiln-01" />}
      />,
    );

    expect(screen.getByText("选填")).toBeTruthy();
    expect(screen.getByText("该代号已被占用")).toBeTruthy();
    const input = screen.getByRole("textbox", { name: /工坊代号/ });
    expect(input.getAttribute("aria-invalid")).toBe("true");
  });

  it("选填提示可经 labels 覆盖，必填时不显示", () => {
    const { rerender } = render(
      <Field label="Nickname" optional labels={{ optional: "Optional" }} control={<Input />} />,
    );
    expect(screen.getByText("Optional")).toBeTruthy();
    expect(screen.queryByText("选填")).toBeNull();

    rerender(
      <Field
        label="Nickname"
        optional
        required
        labels={{ optional: "Optional" }}
        control={<Input />}
      />,
    );
    expect(screen.queryByText("Optional")).toBeNull();
  });
});
