/** PreviewCard 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { PreviewCard } from "../../index.js";

afterEach(cleanup);

describe("PreviewCard", () => {
  it("受控打开时渲染富内容预览并保留触发器", () => {
    render(
      <PreviewCard open trigger={<button type="button">查看成员</button>}>
        <p>成员资料预览</p>
      </PreviewCard>,
    );

    expect(screen.getByRole("button", { name: "查看成员" })).toBeTruthy();
    expect(screen.getByText("成员资料预览")).toBeTruthy();
  });
});
