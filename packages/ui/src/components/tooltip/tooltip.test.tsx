/**
 * Tooltip 的行为规约。
 * 测试接缝：@matt-ui/ui 的公开入口。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Tooltip } from "../../index.js";

afterEach(cleanup);

describe("Tooltip", () => {
  it("受控打开时渲染提示内容并关联触发器", () => {
    render(<Tooltip open trigger={<button type="button">保存</button>} content="保存当前文档" />);

    expect(screen.getByRole("button", { name: "保存" })).toBeTruthy();
    expect(screen.getByText("保存当前文档")).toBeTruthy();
  });
});
