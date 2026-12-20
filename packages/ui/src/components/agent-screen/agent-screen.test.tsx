import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AgentScreen, type AgentScreenStatus } from "../../index.js";

afterEach(cleanup);

const STEPS = [
  { id: "s1", label: "打开库存页", url: "https://ops.internal/inventory" },
  { id: "s2", label: "筛选低库存 SKU", url: "https://ops.internal/inventory?low=1" },
];

describe("AgentScreen", () => {
  it("连接中状态显示加载视图、aria-busy 与自定义连接提示文案", () => {
    render(<AgentScreen status="loading" loadingLabel="正在连接智能体屏幕" />);

    const region = screen.getByRole("region", { name: "智能体屏幕" });
    expect(region.getAttribute("data-slot")).toBe("agent-screen");
    expect(region.getAttribute("data-status")).toBe("loading");
    expect(region.getAttribute("aria-busy")).toBe("true");
    expect(screen.getByText("正在连接智能体屏幕")).toBeTruthy();
  });

  it("运行中状态渲染实时画面并支持状态切换回调", () => {
    const onStatusChange = vi.fn<(status: AgentScreenStatus) => void>();
    render(
      <AgentScreen status="working" onStatusChange={onStatusChange}>
        <div>正在浏览产品文档</div>
      </AgentScreen>,
    );

    expect(screen.getByText("正在浏览产品文档")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "连接中" }));
    expect(onStatusChange).toHaveBeenCalledWith("loading");
  });

  it("支持非受控与受控模式切换状态、接管控制及时间轴步骤", () => {
    const onTakeover = vi.fn<(takingOver: boolean) => void>();
    const onStepChange = vi.fn<(index: number) => void>();

    const view = render(
      <AgentScreen
        defaultStatus="working"
        allowTakeover
        steps={STEPS}
        defaultCurrentStep={1}
        onTakeoverChange={onTakeover}
        onStepChange={onStepChange}
      >
        <div>视口画面</div>
      </AgentScreen>,
    );

    expect(screen.getByText("https://ops.internal/inventory?low=1")).toBeTruthy();
    expect(screen.getByText("2/2")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "接管控制" }));
    expect(onTakeover).toHaveBeenCalledWith(true);
    expect(screen.getByRole("button", { name: "交还智能体" })).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    expect(onStepChange).toHaveBeenCalledWith(0);
    expect(screen.getByText("1/2")).toBeTruthy();

    view.rerender(
      <AgentScreen
        status="working"
        allowTakeover
        steps={STEPS}
        currentStep={1}
        onTakeoverChange={onTakeover}
        onStepChange={onStepChange}
      >
        <div>视口画面</div>
      </AgentScreen>,
    );
    fireEvent.click(screen.getByRole("button", { name: "上一步" }));
    expect(screen.getByText("2/2")).toBeTruthy();
  });

  it("支持通过 labels 覆盖所有内置文案", () => {
    render(
      <AgentScreen
        status="takeover"
        allowTakeover
        steps={STEPS}
        currentStep={0}
        labels={{
          title: "Sandbox Viewport",
          handBack: "Return to Agent",
          takeoverBanner: "Manual control active",
          backToLive: "Live",
        }}
      >
        <div>Canvas</div>
      </AgentScreen>,
    );

    expect(screen.getByRole("region", { name: "Sandbox Viewport" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Return to Agent" })).toBeTruthy();
    expect(screen.getByText("Manual control active")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Live" })).toBeTruthy();
  });
});
