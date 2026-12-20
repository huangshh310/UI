/**
 * Textarea 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Textarea } from "../../index.js";

afterEach(cleanup);

describe("Textarea", () => {
  it("输入多行文本时向 onValueChange 传出最新字符串", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(<Textarea aria-label="项目说明" onValueChange={onValueChange} />);

    await userEvent.type(screen.getByLabelText("项目说明"), "第一行{enter}第二行");

    expect(onValueChange).toHaveBeenLastCalledWith("第一行\n第二行");
  });

  it("受控 value 由使用者回写，禁用与必填透传到原生 textarea", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    const { rerender } = render(
      <Textarea aria-label="备注" value="a" required onValueChange={onValueChange} />,
    );
    const field = screen.getByLabelText("备注") as HTMLTextAreaElement;

    await userEvent.type(field, "b");
    expect(onValueChange).toHaveBeenLastCalledWith("ab");
    expect(field.value).toBe("a");
    expect(field.required).toBe(true);

    rerender(<Textarea aria-label="备注" value="ab" disabled onValueChange={onValueChange} />);
    expect(field.value).toBe("ab");
    expect(field.disabled).toBe(true);
  });
});
