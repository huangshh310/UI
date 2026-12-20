/**
 * Slider 行为规约：渲染读数、键盘交互、受控/非受控、只读与 labels 覆盖。
 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { Slider, type SliderValue } from "../../index.js";

afterEach(cleanup);

describe("Slider", () => {
  it("渲染单滑块与区间双滑块并输出实时数值", () => {
    render(<Slider label="采样率" defaultValue={40} showValue />);
    const slider = screen.getByRole("slider");
    expect(slider.getAttribute("aria-valuenow")).toBe("40");
    expect(screen.getByText("40")).toBeTruthy();

    cleanup();
    render(<Slider label="预算区间" value={[20, 80]} showValue formatValue={(v) => `¥${v}`} />);
    const thumbs = screen.getAllByRole("slider");
    expect(thumbs.length).toBe(2);
    expect(screen.getByText("¥20 – ¥80")).toBeTruthy();
  });

  it("支持尺寸、色调与浮动数值气泡", () => {
    const { container } = render(
      <Slider
        label="推理温度"
        defaultValue={70}
        size="lg"
        tone="signal"
        showTooltip
        formatValue={(v) => `${v}%`}
      />,
    );
    const root = container.querySelector('[data-slot="slider"]');
    expect(root?.getAttribute("data-size")).toBe("lg");
    expect(root?.getAttribute("data-tone")).toBe("signal");
    expect(screen.getByText("70%")).toBeTruthy();
  });

  it("非受控模式下方向键按步进调整并回调新值", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: SliderValue) => void>();
    render(<Slider label="音量" defaultValue={40} step={5} onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider", { name: "音量" });

    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(45);
    expect(slider.getAttribute("aria-valuenow")).toBe("45");
  });

  it("受控模式由外部 value 决定读数", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: SliderValue) => void>();
    const Controlled = () => {
      const [value, setValue] = useState<SliderValue>(10);
      return (
        <Slider
          label="阈值"
          value={value}
          onValueChange={(next) => {
            onValueChange(next);
            if (typeof next === "number" && next <= 11) setValue(next);
          }}
        />
      );
    };
    render(<Controlled />);
    const slider = screen.getByRole("slider", { name: "阈值" });
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(slider.getAttribute("aria-valuenow")).toBe("11");
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).toHaveBeenLastCalledWith(12);
    expect(slider.getAttribute("aria-valuenow")).toBe("11");
  });

  it("readOnly 保留焦点但拒绝修改", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(value: SliderValue) => void>();
    render(<Slider label="锁定" defaultValue={30} readOnly onValueChange={onValueChange} />);
    const slider = screen.getByRole("slider", { name: "锁定" });
    slider.focus();
    await user.keyboard("{ArrowRight}");
    expect(onValueChange).not.toHaveBeenCalled();
    expect(slider.getAttribute("aria-valuenow")).toBe("30");
  });

  it("labels 覆盖区间滑块的默认无障碍名称", () => {
    render(
      <Slider
        defaultValue={[10, 90]}
        labels={{ rangeStart: () => "Minimum", rangeEnd: () => "Maximum" }}
      />,
    );
    expect(screen.getByRole("slider", { name: "Minimum" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Maximum" })).toBeTruthy();
  });
});
