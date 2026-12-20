/**
 * Input 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Input } from "../../index.js";

afterEach(cleanup);

describe("Input", () => {
  it("输入时向 onValueChange 传出最新字符串", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(<Input aria-label="项目名称" onValueChange={onValueChange} />);

    await userEvent.type(screen.getByLabelText("项目名称"), "matt");

    expect(onValueChange).toHaveBeenLastCalledWith("matt");
  });

  it("受控模式：值只由 value 决定，输入只通过 onValueChange 回传", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(<Input aria-label="受控" value="a" onValueChange={onValueChange} />);
    const input = screen.getByLabelText<HTMLInputElement>("受控");

    await userEvent.type(input, "b");

    expect(onValueChange).toHaveBeenLastCalledWith("ab");
    expect(input.value).toBe("a");
  });

  it("非受控模式：defaultValue 作为初始值并随输入更新", async () => {
    render(<Input aria-label="非受控" defaultValue="mat" />);
    const input = screen.getByLabelText<HTMLInputElement>("非受控");

    await userEvent.type(input, "t");

    expect(input.value).toBe("matt");
  });

  it("disabled、required、readOnly 与 aria-invalid 透传到原生 input", async () => {
    const onValueChange = vi.fn<(value: string) => void>();
    render(
      <>
        <Input aria-label="禁用" disabled onValueChange={onValueChange} />
        <Input aria-label="只读" readOnly required aria-invalid defaultValue="x" />
      </>,
    );

    await userEvent.type(screen.getByLabelText("禁用"), "x");
    expect(onValueChange).not.toHaveBeenCalled();
    const readOnly = screen.getByLabelText<HTMLInputElement>("只读");
    expect(readOnly.readOnly).toBe(true);
    expect(readOnly.required).toBe(true);
    expect(readOnly.getAttribute("aria-invalid")).toBe("true");
  });
});
