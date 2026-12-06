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
});
