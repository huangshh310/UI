/**
 * DragToConfirm 的行为规约。
 */
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DragToConfirm } from "../../index.js";

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

describe("DragToConfirm", () => {
  it("键盘聚焦滑块按 Enter 确认并触发 onConfirm，超时后自动复位并触发 onReset", () => {
    vi.useFakeTimers();
    const onConfirm = vi.fn<() => void>();
    const onReset = vi.fn<() => void>();
    const onConfirmedChange = vi.fn<(confirmed: boolean) => void>();
    render(
      <DragToConfirm
        labels={{ slide: "滑动确认转账", confirmed: "已发起转账" }}
        tone="emerald"
        variant="glass"
        size="sm"
        autoResetDelay={1000}
        haptics={false}
        onConfirm={onConfirm}
        onReset={onReset}
        onConfirmedChange={onConfirmedChange}
      />,
    );

    const handle = screen.getByRole("button", { name: /滑动确认转账/ });
    const track = handle.closest('[data-slot="drag-to-confirm"]');
    expect(track?.getAttribute("data-tone")).toBe("emerald");
    expect(track?.getAttribute("data-variant")).toBe("glass");
    expect(track?.getAttribute("data-size")).toBe("sm");

    fireEvent.keyDown(handle, { key: "Enter" });
    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onConfirmedChange).toHaveBeenLastCalledWith(true);
    expect(track?.hasAttribute("data-confirmed")).toBe(true);

    act(() => vi.advanceTimersByTime(1000));
    expect(onReset).toHaveBeenCalledTimes(1);
    expect(onConfirmedChange).toHaveBeenLastCalledWith(false);
    expect(track?.hasAttribute("data-confirmed")).toBe(false);
  });

  it("支持受控 confirmed 与 onConfirmedChange，外部决定状态流转", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<() => void>();
    const onConfirmedChange = vi.fn<(confirmed: boolean) => void>();
    const { rerender } = render(
      <DragToConfirm
        confirmed={false}
        haptics={false}
        labels={{ slide: "滑动发布", confirmed: "发布完成" }}
        onConfirm={onConfirm}
        onConfirmedChange={onConfirmedChange}
      />,
    );

    const handle = screen.getByRole("button", { name: /滑动发布/ });
    const track = handle.closest('[data-slot="drag-to-confirm"]');
    handle.focus();
    await user.keyboard("{Enter}");

    expect(onConfirm).toHaveBeenCalledTimes(1);
    expect(onConfirmedChange).toHaveBeenCalledWith(true);
    expect(track?.hasAttribute("data-confirmed")).toBe(false);

    rerender(
      <DragToConfirm
        confirmed
        haptics={false}
        labels={{ slide: "滑动发布", confirmed: "发布完成" }}
        onConfirm={onConfirm}
        onConfirmedChange={onConfirmedChange}
      />,
    );
    expect(track?.hasAttribute("data-confirmed")).toBe(true);
    expect(screen.getAllByText("发布完成").length).toBeGreaterThan(0);
  });

  it("支持 defaultConfirmed 初始化为已确认状态", () => {
    render(
      <DragToConfirm
        defaultConfirmed
        haptics={false}
        labels={{ slide: "滑动归档", confirmed: "已归档" }}
      />,
    );
    const handle = screen.getByRole("button", { name: /滑动归档/ });
    const track = handle.closest('[data-slot="drag-to-confirm"]');
    expect(track?.hasAttribute("data-confirmed")).toBe(true);
  });

  it("disabled 或 loading 为真时阻止确认并标记无障碍状态", async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn<() => void>();
    const { rerender } = render(
      <DragToConfirm
        label="滑动删除"
        disabled
        haptics={false}
        onConfirm={onConfirm}
        data-testid="track"
      />,
    );

    const handle = screen.getByRole("button", { name: /滑动删除/ });
    handle.focus();
    await user.keyboard("{Enter}");
    expect(onConfirm).not.toHaveBeenCalled();

    rerender(
      <DragToConfirm
        labels={{ slide: "滑动删除", loading: "正在删除…" }}
        loading
        haptics={false}
        onConfirm={onConfirm}
        data-testid="track"
      />,
    );
    const track = screen.getByTestId("track");
    expect(track.getAttribute("aria-busy")).toBe("true");
    expect(track.hasAttribute("data-loading")).toBe(true);
    const loadingHandle = screen.getByRole("button", { name: "正在删除…" });
    loadingHandle.focus();
    await user.keyboard(" ");
    expect(onConfirm).not.toHaveBeenCalled();
  });

  it("支持 labels 覆盖滑块无障碍模板与原生属性透传", () => {
    render(
      <DragToConfirm
        id="confirm-payment"
        labels={{
          slide: "Slide to pay",
          confirmed: "Paid",
          handleAriaLabel: (text) => `${text} (press Enter)`,
        }}
        haptics={false}
      />,
    );

    const handle = screen.getByRole("button", { name: "Slide to pay (press Enter)" });
    const track = handle.closest('[data-slot="drag-to-confirm"]');
    expect(track?.getAttribute("id")).toBe("confirm-payment");
  });
});
