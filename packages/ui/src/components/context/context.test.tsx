/**
 * Context 行为规约：验证用户数据渲染、adapter 转换、状态视图、压缩回调、受控模式与文案覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Context, type ContextData, type ContextSegment } from "../../index.js";

const SAMPLE_DATA: ContextData = {
  maxTokens: 100_000,
  modelName: "matt-pro",
  costLabel: "~$0.024",
  segments: [
    { id: "system", label: "系统提示", tokens: 10_000, tone: "primary" },
    { id: "history", label: "历史消息", tokens: 50_000, tone: "signal" },
  ],
};

afterEach(cleanup);

describe("Context", () => {
  it("pill 形态渲染紧凑占用百分比，点击展开浮层并仅在提供 onCompact 时渲染压缩按钮", async () => {
    const user = userEvent.setup();
    const onCompact = vi.fn<(data: ContextData) => void>();

    render(<Context data={SAMPLE_DATA} onCompact={onCompact} />);

    const trigger = screen.getByRole("button", { name: /上下文窗口占用 60%/ });
    await user.click(trigger);

    expect(screen.getByText("历史消息")).toBeTruthy();
    expect(screen.getByText(/matt-pro/)).toBeTruthy();
    expect(screen.getByText("~$0.024")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "压缩上下文" }));
    expect(onCompact).toHaveBeenCalledWith(SAMPLE_DATA);
  });

  it("variant=inline 直接平铺分段进度，支持受控与非受控分段聚焦，未传 onCompact 时不渲染压缩按钮", async () => {
    const user = userEvent.setup();
    const onFocusedSegmentChange = vi.fn<(id: string | null) => void>();
    const onSegmentSelect = vi.fn<(seg: ContextSegment) => void>();

    render(
      <Context
        variant="inline"
        surface="glass"
        data={SAMPLE_DATA}
        onFocusedSegmentChange={onFocusedSegmentChange}
        onSegmentSelect={onSegmentSelect}
      />,
    );

    const historyBtn = screen.getByRole("button", { name: /历史消息/ });
    await user.click(historyBtn);
    expect(historyBtn.getAttribute("aria-pressed")).toBe("true");
    expect(onFocusedSegmentChange).toHaveBeenCalledWith("history");
    expect(onSegmentSelect).toHaveBeenCalledWith(SAMPLE_DATA.segments[1]);
    expect(screen.queryByRole("button", { name: "压缩上下文" })).toBeNull();
  });

  it("支持受控 open、受控 focusedSegmentId 与 savedTokens 展示", () => {
    render(
      <Context
        data={{ ...SAMPLE_DATA, savedTokens: 30_000 }}
        open
        focusedSegmentId="system"
        formatValue={(v) => `${(v / 1000).toFixed(1)}K`}
      />,
    );

    expect(screen.getByText("已释放 30.0K")).toBeTruthy();
    expect(screen.getByRole("button", { name: /系统提示/ }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("缺省数据时进入空态，支持 adapter、labels、formatValue、loading/error 态与 onRetry", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    interface QuotaApi {
      cap: number;
      model: string;
      parts: { key: string; name: string; count: number }[];
    }
    const raw: QuotaApi = {
      cap: 128_000,
      model: "atlas-5",
      parts: [{ key: "ctx", name: "Context", count: 64_000 }],
    };

    const { rerender } = render(
      <Context
        variant="inline"
        data={raw}
        adapter={(src: QuotaApi): ContextData => ({
          maxTokens: src.cap,
          modelName: src.model,
          segments: src.parts.map((p) => ({ id: p.key, label: p.name, tokens: p.count })),
        })}
        formatValue={(v) => `${Math.round(v / 1000)}k`}
        labels={{
          title: "Token Budget",
          remaining: (v) => `${v} remaining`,
          statusHealthy: "Healthy",
        }}
      />,
    );

    expect(screen.getByText("Token Budget")).toBeTruthy();
    expect(screen.getByText("64k remaining")).toBeTruthy();
    expect(screen.getByText("Healthy")).toBeTruthy();

    rerender(<Context variant="inline" labels={{ empty: "暂无上下文数据" }} />);
    expect(screen.getByText("上下文窗口")).toBeTruthy();
    expect(screen.getByText("暂无上下文数据")).toBeTruthy();

    rerender(<Context variant="inline" status="loading" labels={{ loading: "统计中" }} />);
    expect(screen.getByText("统计中")).toBeTruthy();

    rerender(
      <Context variant="inline" status="error" error="无法获取上下文统计" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("无法获取上下文统计");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
