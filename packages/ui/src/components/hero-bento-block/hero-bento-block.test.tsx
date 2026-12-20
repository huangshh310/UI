/**
 * HeroBentoBlock 的行为规约。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { HeroBentoBlock, type HeroBentoData } from "../../index.js";

afterEach(cleanup);

const DATA: HeroBentoData = {
  features: [
    { id: "sync", title: "离线同步", description: "断网也能编辑", span: 3 },
    { id: "latency", title: "低延迟", metric: { value: "8ms", label: "P99" } },
    { id: "goal", title: "季度目标", progress: { value: 60, label: "完成度" } },
  ],
  members: [{ id: "a", name: "Ada", initials: "A" }],
};

describe("HeroBentoBlock", () => {
  it("渲染使用者提供的首屏内容与特性卡，不内置任何示例数据", () => {
    render(
      <HeroBentoBlock
        headline="构建更快"
        subheadline="副标题"
        socialProof="已服务 9 家"
        data={DATA}
      />,
    );

    expect(screen.getByRole("heading", { name: "构建更快" })).toBeTruthy();
    expect(screen.getByRole("article", { name: "构建更快" })).toBeTruthy();
    expect(screen.getByText("离线同步")).toBeTruthy();
    expect(screen.getByText("8ms")).toBeTruthy();
    expect(screen.getByRole("progressbar")).toBeTruthy();
    expect(screen.getByText("已服务 9 家")).toBeTruthy();
  });

  it("adapter 把源数据转换为特性卡", () => {
    const source = { items: [{ key: "k1", name: "来自接口" }] };
    render(
      <HeroBentoBlock
        headline="标题"
        data={source}
        adapter={(src: typeof source) => ({
          features: src.items.map((item) => ({ id: item.key, title: item.name })),
        })}
      />,
    );
    expect(screen.getByText("来自接口")).toBeTruthy();
  });

  it("未提供回调时不渲染操作按钮；提供时触发并支持 labels 覆盖", async () => {
    const onPrimary = vi.fn<() => void>();
    const onSecondary = vi.fn<() => void>();
    const { rerender } = render(<HeroBentoBlock headline="标题" data={DATA} />);
    expect(screen.queryByRole("button", { name: "开始使用" })).toBeNull();
    expect(screen.queryByRole("button", { name: "了解更多" })).toBeNull();

    rerender(
      <HeroBentoBlock
        headline="标题"
        data={DATA}
        labels={{ primaryAction: "立即体验" }}
        onPrimaryClick={onPrimary}
        onSecondaryClick={onSecondary}
      />,
    );
    await userEvent.click(screen.getByRole("button", { name: "立即体验" }));
    await userEvent.click(screen.getByRole("button", { name: "了解更多" }));
    expect(onPrimary).toHaveBeenCalledTimes(1);
    expect(onSecondary).toHaveBeenCalledTimes(1);
  });

  it("无特性数据进入空态，标题区保持可见", () => {
    render(<HeroBentoBlock headline="标题" labels={{ empty: "还没有特性" }} />);
    expect(screen.getByRole("heading", { name: "标题" })).toBeTruthy();
    expect(screen.getByText("还没有特性")).toBeTruthy();
  });

  it("加载态标记 aria-busy；错误态 role=alert 并可重试", async () => {
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<HeroBentoBlock headline="标题" status="loading" />);
    expect(
      container.querySelector('[data-slot="hero-bento-block"]')?.getAttribute("aria-busy"),
    ).toBe("true");

    rerender(
      <HeroBentoBlock headline="标题" status="error" error="服务不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("服务不可用");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("variant、align 写入 data 属性并透传 className 与原生属性", () => {
    const { container } = render(
      <HeroBentoBlock
        headline="标题"
        data={DATA}
        variant="spotlight"
        align="center"
        className="custom"
        id="hero"
      />,
    );
    const root = container.querySelector('[data-slot="hero-bento-block"]');
    expect(root?.getAttribute("data-variant")).toBe("spotlight");
    expect(root?.getAttribute("data-align")).toBe("center");
    expect(root?.className).toContain("custom");
    expect(root?.id).toBe("hero");
  });
});
