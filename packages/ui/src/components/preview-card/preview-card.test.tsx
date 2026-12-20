/** PreviewCard 的行为规约。测试接缝：@matt-ui/ui 的公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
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

  it("受控关闭时不渲染内容，打开后透传 className 与 style", () => {
    const { rerender } = render(
      <PreviewCard open={false} trigger={<button type="button">查看成员</button>}>
        <p>成员资料预览</p>
      </PreviewCard>,
    );
    expect(screen.queryByText("成员资料预览")).toBeNull();

    rerender(
      <PreviewCard
        open
        className="custom-card"
        style={{ maxWidth: 200 }}
        trigger={<button type="button">查看成员</button>}
      >
        <p>成员资料预览</p>
      </PreviewCard>,
    );
    const popup = screen.getByText("成员资料预览").closest<HTMLElement>("[data-slot=preview-card]");
    expect(popup?.className).toContain("custom-card");
    expect(popup?.style.maxWidth).toBe("200px");
  });

  it("非受控 defaultOpen 打开，Escape 关闭时回调 onOpenChange(false)", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <PreviewCard
        defaultOpen
        onOpenChange={onOpenChange}
        trigger={<button type="button">查看成员</button>}
      >
        <p>成员资料预览</p>
      </PreviewCard>,
    );
    expect(screen.getByText("成员资料预览")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });
});
