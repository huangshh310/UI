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
});
