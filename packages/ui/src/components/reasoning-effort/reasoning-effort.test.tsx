import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ReasoningEffortPicker } from "../../index.js";

afterEach(cleanup);

describe("ReasoningEffortPicker", () => {
  it("按受控与非受控模式切换分段胶囊档位并支持方向键漫游", () => {
    const onValueChange = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    render(<ReasoningEffortPicker defaultValue="medium" onValueChange={onValueChange} />);

    const group = screen.getByRole("group", { name: "推理深度" });
    expect(group.getAttribute("data-slot")).toBe("reasoning-effort");
    const mediumRadio = screen.getByRole("radio", { name: /均衡/ });
    expect(mediumRadio.getAttribute("aria-checked")).toBe("true");

    fireEvent.keyDown(mediumRadio, { key: "ArrowRight" });
    expect(onValueChange).toHaveBeenCalledWith("high");

    fireEvent.click(screen.getByRole("radio", { name: /极致/ }));
    expect(onValueChange).toHaveBeenCalledWith("max");
    expect(screen.getByRole("radio", { name: /极致/ }).getAttribute("aria-checked")).toBe("true");
  });

  it("spectrum/orbit/matrix 渲染循环每帧仅调度单条 rAF 且卸载时完整清理", () => {
    const rafSpy = vi.spyOn(window, "requestAnimationFrame").mockImplementation(() => 42);
    const cafSpy = vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});

    const { unmount } = render(
      <>
        <ReasoningEffortPicker value="medium" variant="spectrum" />
        <ReasoningEffortPicker value="medium" variant="orbit" />
        <ReasoningEffortPicker value="medium" variant="matrix" />
      </>,
    );
    expect(rafSpy).toHaveBeenCalledTimes(3);

    unmount();
    expect(cafSpy).toHaveBeenCalledTimes(3);
    rafSpy.mockRestore();
    cafSpy.mockRestore();
  });

  it("支持 stepped 液态肩峰步进滑块与 budget 思考预算卡片联动", () => {
    const onStepped = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    const onBudget = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    render(
      <>
        <ReasoningEffortPicker
          value="medium"
          variant="stepped"
          modelLabel="4.7"
          onValueChange={onStepped}
        />
        <ReasoningEffortPicker value="high" variant="budget" onValueChange={onBudget} />
      </>,
    );

    const steppedSlider = screen.getByRole("slider", { name: "推理深度" });
    fireEvent.change(steppedSlider, { target: { value: "2" } });
    expect(onStepped).toHaveBeenCalledWith("high");

    expect(screen.getByText(/24K tokens/)).toBeTruthy();
    const budgetSlider = screen.getByRole("slider", { name: "思考预算深度" });
    fireEvent.change(budgetSlider, { target: { value: "3" } });
    expect(onBudget).toHaveBeenCalledWith("max");
  });

  it("支持 icon 极简循环切换、cards 对比卡与 popover 输入栏下拉", async () => {
    const user = userEvent.setup();
    const onCycle = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    const onPick = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();

    render(
      <>
        <ReasoningEffortPicker value="high" variant="icon" onValueChange={onCycle} />
        <ReasoningEffortPicker value="high" variant="cards" />
        <ReasoningEffortPicker value="medium" variant="popover" showMeta onValueChange={onPick} />
      </>,
    );

    await user.click(screen.getByRole("button", { name: /点击切换下一档/ }));
    expect(onCycle).toHaveBeenCalledWith("max");

    expect(screen.getByText("默认")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "推理深度：均衡" }));
    await user.click(await screen.findByRole("button", { name: /^深度/ }));
    expect(onPick).toHaveBeenCalledWith("high");
  });

  it("支持 dial 精密旋钮的滑块与档位直选交互", () => {
    const onDial = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    render(<ReasoningEffortPicker value="low" variant="dial" onValueChange={onDial} />);

    const group = screen.getByRole("group", { name: "推理深度" });
    expect(group.getAttribute("data-variant")).toBe("dial");

    const slider = screen.getByRole("slider", { name: "推理深度旋钮" });
    fireEvent.change(slider, { target: { value: "2" } });
    expect(onDial).toHaveBeenCalledWith("high");

    fireEvent.click(screen.getByRole("button", { name: /极致/ }));
    expect(onDial).toHaveBeenCalledWith("max");
  });

  it("支持 spectrum 共振频谱与 orbit 星轨跃迁形态切换", () => {
    const onSpectrum = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    const onOrbit = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();

    render(
      <>
        <ReasoningEffortPicker
          defaultValue="medium"
          variant="spectrum"
          onValueChange={onSpectrum}
        />
        <ReasoningEffortPicker value="low" variant="orbit" onValueChange={onOrbit} />
      </>,
    );

    const groups = screen.getAllByRole("group", { name: "推理深度" });
    expect(groups[0]?.getAttribute("data-variant")).toBe("spectrum");
    expect(groups[1]?.getAttribute("data-variant")).toBe("orbit");

    const spectrumButtons = groups[0]!.querySelectorAll("button");
    fireEvent.click(spectrumButtons[3]!);
    expect(onSpectrum).toHaveBeenCalledWith("max");
    expect(groups[0]?.getAttribute("data-value")).toBe("max");

    const orbitButtons = groups[1]!.querySelectorAll("button");
    fireEvent.click(orbitButtons[2]!);
    expect(onOrbit).toHaveBeenCalledWith("high");
  });

  it("支持 rack 航空拨片排与 matrix 点阵脉冲屏形态及禁用拦截", () => {
    const onRack = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    const onMatrix = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();

    render(
      <>
        <ReasoningEffortPicker value="medium" variant="rack" onValueChange={onRack} />
        <ReasoningEffortPicker value="high" variant="matrix" disabled onValueChange={onMatrix} />
      </>,
    );

    const groups = screen.getAllByRole("group", { name: "推理深度" });
    expect(groups[0]?.getAttribute("data-variant")).toBe("rack");
    expect(groups[1]?.getAttribute("data-variant")).toBe("matrix");

    const rackButtons = groups[0]!.querySelectorAll("button");
    expect(rackButtons[0]?.getAttribute("data-engaged")).toBe("true");
    expect(rackButtons[1]?.getAttribute("data-engaged")).toBe("true");
    expect(rackButtons[2]?.getAttribute("data-engaged")).toBe("false");
    fireEvent.click(rackButtons[3]!);
    expect(onRack).toHaveBeenCalledWith("max");

    const matrixButtons = groups[1]!.querySelectorAll("button");
    fireEvent.click(matrixButtons[0]!);
    expect(onMatrix).not.toHaveBeenCalled();
  });

  it("labels 覆盖组容器、budget 卡文案与滑轨名称", () => {
    render(
      <ReasoningEffortPicker
        variant="budget"
        defaultValue="high"
        labels={{
          group: "Reasoning effort",
          budgetTitle: "Thinking budget",
          budgetTrack: "Budget depth",
          budgetTokens: "Est. tokens",
          budgetTokensValue: (budget) => `${budget} tok`,
          budgetLatency: "Est. wait",
        }}
      />,
    );

    expect(screen.getByRole("group", { name: "Reasoning effort" })).toBeTruthy();
    expect(screen.getByRole("slider", { name: "Budget depth" })).toBeTruthy();
    expect(screen.getByText("Thinking budget")).toBeTruthy();
    expect(screen.getByText("Est. tokens")).toBeTruthy();
    expect(screen.getByText("24K tok")).toBeTruthy();
    expect(screen.getByText("Est. wait")).toBeTruthy();
  });

  it("受控 value 只回调，由外部更新选中档位", () => {
    const onValueChange = vi.fn<(value: "low" | "medium" | "high" | "max") => void>();
    const { rerender } = render(
      <ReasoningEffortPicker variant="cards" value="low" onValueChange={onValueChange} />,
    );

    fireEvent.click(screen.getByRole("radio", { name: /极致/ }));
    expect(onValueChange).toHaveBeenCalledWith("max");
    expect(screen.getByRole("radio", { name: /快速/ }).getAttribute("aria-checked")).toBe("true");

    rerender(<ReasoningEffortPicker variant="cards" value="max" onValueChange={onValueChange} />);
    expect(screen.getByRole("radio", { name: /极致/ }).getAttribute("aria-checked")).toBe("true");
  });
});
