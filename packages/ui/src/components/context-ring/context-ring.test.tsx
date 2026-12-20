/**
 * ContextRing 的行为规约：覆盖用户数据渲染、adapter 转换、loading / empty / error 状态与重试、
 * 水位着色、配速刻度、压缩回调、formatValue / labels 覆盖与受控浮层。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ContextRing, type ContextRingData } from "../../index.js";

afterEach(cleanup);

const arcOf = (container: HTMLElement) => container.querySelector("circle[stroke-dasharray]");

describe("ContextRing 环形表盘与数据渲染", () => {
  it("渲染按钮触发器，可访问名称包含百分比与已用/总量", () => {
    render(<ContextRing data={{ used: 62_000, max: 200_000 }} />);

    const trigger = screen.getByRole("button", { name: /上下文用量 31%/ });
    expect(trigger.getAttribute("aria-label")).toContain("62.0K / 200.0K");
  });

  it("用量语义着色：≤75% 主色、>75% 警示、>90% 危险", () => {
    const cases = [
      { ratio: 0.7, klass: "text-primary" },
      { ratio: 0.8, klass: "text-warning" },
      { ratio: 0.95, klass: "text-destructive" },
    ] as const;
    for (const { ratio, klass } of cases) {
      const { container, unmount } = render(
        <ContextRing data={{ used: ratio * 100_000, max: 100_000 }} />,
      );
      expect(container.querySelector("svg")?.getAttribute("class")).toContain(klass);
      unmount();
    }
  });

  it("空用量不画前景弧，超出总量时百分比如实展示", () => {
    const { container, rerender } = render(<ContextRing data={{ used: 0, max: 200_000 }} />);
    expect(arcOf(container)).toBeNull();
    expect(container.querySelectorAll("circle").length).toBe(1);

    rerender(<ContextRing data={{ used: 210_000, max: 200_000 }} size={24} />);
    expect(screen.getByRole("button", { name: /上下文用量 105%/ })).toBeTruthy();
    expect(container.querySelector("svg")?.getAttribute("width")).toBe("24");
  });

  it("支持 adapter 从业务接口结构转换数据并透传原生属性", async () => {
    const user = userEvent.setup();
    interface TelemetryPayload {
      promptTokens: number;
      completionTokens: number;
      windowSize: number;
      expectedRatio: number;
    }
    const payload: TelemetryPayload = {
      promptTokens: 80_000,
      completionTokens: 20_000,
      windowSize: 200_000,
      expectedRatio: 0.4,
    };

    const { container } = render(
      <ContextRing
        data={payload}
        adapter={(raw) => ({
          used: raw.promptTokens + raw.completionTokens,
          max: raw.windowSize,
          paceAt: raw.expectedRatio,
        })}
        data-testid="ring-root"
        style={{ opacity: 0.9 }}
      />,
    );

    const root = screen.getByTestId("ring-root");
    expect(root.getAttribute("data-slot")).toBe("context-ring");
    expect(root.getAttribute("data-status")).toBe("success");
    expect(root.style.opacity).toBe("0.9");
    expect(container.querySelector('[data-slot="context-ring-pace"]')).not.toBeNull();

    await user.click(screen.getByRole("button", { name: /上下文用量 50%/ }));
    expect(screen.getByText("50%")).toBeTruthy();
    expect(screen.getByText(/超前 10 个百分点/)).toBeTruthy();
  });
});

describe("ContextRing 状态视图与交互契约", () => {
  it("缺省 data 自动进入空态并渲染空环，浮层保持标题可见", async () => {
    const user = userEvent.setup();
    const { container } = render(<ContextRing title="会话上下文" />);

    expect(arcOf(container)).toBeNull();
    const trigger = screen.getByRole("button", { name: "上下文用量未知" });
    await user.click(trigger);
    expect(screen.getByText("会话上下文")).toBeTruthy();
    expect(screen.getByText("暂无上下文用量")).toBeTruthy();
  });

  it("支持 loading 与 error 状态，错误态支持 onRetry 回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender, container } = render(<ContextRing status="loading" defaultOpen />);

    expect(container.querySelector('[data-slot="context-ring"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("上下文窗口")).toBeTruthy();
    expect(screen.getByText("加载中")).toBeTruthy();

    rerender(<ContextRing status="error" error="用量服务超时" onRetry={onRetry} open />);
    expect(screen.getByRole("alert").textContent).toContain("用量服务超时");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("onCompact 仅在提供时渲染，点击回调 data 并关闭浮层；支持 formatValue、labels 与受控 open", async () => {
    const user = userEvent.setup();
    const onCompact = vi.fn<(data: ContextRingData) => void>();
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const sample: ContextRingData = { used: 62_000, max: 200_000, paceAt: 0.4 };

    const { rerender } = render(<ContextRing data={sample} defaultOpen />);
    expect(screen.queryByRole("button", { name: "立即压缩" })).toBeNull();

    rerender(
      <ContextRing
        data={sample}
        open
        onOpenChange={onOpenChange}
        onCompact={onCompact}
        formatValue={(v) => `${Math.round(v / 1000)}k`}
        details={<p>自动压缩目标 120k</p>}
        labels={{
          title: "Context budget",
          compact: "Compact now",
          paceBehind: (pace, diff) => `Pace ${pace}% (-${diff}pt)`,
        }}
      />,
    );

    expect(screen.getByText("Context budget")).toBeTruthy();
    expect(screen.getByText("62k / 200k")).toBeTruthy();
    expect(screen.getByText("Pace 40% (-9pt)")).toBeTruthy();
    expect(screen.getByText("自动压缩目标 120k")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Compact now" }));
    expect(onCompact).toHaveBeenCalledWith(sample);
    expect(onOpenChange).toHaveBeenCalledWith(false);
  });
});
