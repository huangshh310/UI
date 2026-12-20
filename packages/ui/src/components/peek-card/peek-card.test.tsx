/** PeekCard 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { PeekCard } from "../../index.js";

afterEach(cleanup);

describe("PeekCard", () => {
  it("悬停链接时展示结构化预览卡片指标与状态", async () => {
    const user = userEvent.setup();
    render(
      <PeekCard
        labels={{ trigger: "ORD-2026-089" }}
        href="#order"
        delay={0}
        title="ORD-2026-089"
        subtitle="Checkout Gateway"
        value="¥1,290.00"
        identity={{ initials: "林", name: "林知远", meta: "zhiyuan@matt.dev" }}
        metrics={[
          { label: "支付方式", value: "Visa •••• 4242" },
          { label: "手续费", value: "¥19.35" },
        ]}
        footerLeft="2 分钟前"
        status="已结算"
      />,
    );

    expect(screen.queryByText("Visa •••• 4242")).toBeNull();
    await user.hover(screen.getByRole("link", { name: "ORD-2026-089" }));

    expect(await screen.findByText("Visa •••• 4242")).toBeTruthy();
    expect(screen.getByText("林知远")).toBeTruthy();
    expect(screen.getByText("已结算")).toBeTruthy();
  });

  it("支持 size、badge 与 statusTone 扩展属性", () => {
    render(
      <PeekCard
        open
        size="lg"
        badge="MAIN"
        statusTone="success"
        title="matt-ui/ui"
        status="构建通过"
      />,
    );

    const card = screen.getByText("matt-ui/ui").closest('[data-slot="peek-card"]');
    expect(card?.getAttribute("data-size")).toBe("lg");
    expect(screen.getByText("MAIN")).toBeTruthy();
    expect(screen.getByText("构建通过")).toBeTruthy();
  });

  it("非受控 defaultOpen 初始展开，关闭时回调 onOpenChange", async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    render(
      <PeekCard
        defaultOpen
        onOpenChange={onOpenChange}
        title="v2.4.0"
        labels={{ trigger: "Open preview" }}
      />,
    );
    expect(screen.getByText("v2.4.0")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Open preview" })).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });

  it("受控 open 决定显示，面板透传 className 与 style", () => {
    const { rerender } = render(
      <PeekCard open={false} title="受控预览" className="custom-panel" style={{ width: 300 }} />,
    );
    expect(screen.queryByText("受控预览")).toBeNull();
    rerender(<PeekCard open title="受控预览" className="custom-panel" style={{ width: 300 }} />);
    const card = screen.getByText("受控预览").closest<HTMLElement>('[data-slot="peek-card"]');
    expect(card?.classList.contains("custom-panel")).toBe(true);
    expect(card?.style.width).toBe("300px");
    expect(screen.getByRole("button", { name: "查看预览" })).toBeTruthy();
  });
});
