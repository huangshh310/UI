/** Avatar 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Avatar } from "../../index.js";

afterEach(cleanup);

describe("Avatar", () => {
  it("图片尚未可用时显示姓名缩写 fallback", () => {
    render(<Avatar name="Grace Hopper" src="/grace.png" />);
    expect(screen.getByText("GH")).toBeTruthy();
  });

  it("自定义 fallback 优先，根节点透传 className、style 与原生属性", () => {
    render(
      <Avatar
        name="Katherine Johnson"
        fallback="KJ"
        size="lg"
        className="ring-2"
        style={{ opacity: 0.5 }}
        title="Katherine"
      />,
    );
    const root = screen.getByText("KJ").closest('[data-slot="avatar"]');
    expect(root?.getAttribute("data-size")).toBe("lg");
    expect(root?.className).toContain("ring-2");
    expect(root?.getAttribute("style")).toContain("opacity: 0.5");
    expect(root?.getAttribute("title")).toBe("Katherine");
  });
});
