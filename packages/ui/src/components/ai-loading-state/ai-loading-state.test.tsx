import { act, cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AiLoadingState } from "../../index.js";

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

describe("AiLoadingState", () => {
  it("渲染 3×3 像素矩阵指示器、动词文案与等宽计时器", () => {
    render(<AiLoadingState pattern="orbit" label="思考中" elapsedSeconds={12.4} />);

    const status = screen.getByRole("status");
    expect(status.getAttribute("data-slot")).toBe("ai-loading-state");
    expect(status.getAttribute("data-pattern")).toBe("orbit");
    expect(status.textContent).toContain("思考中");
    expect(status.textContent).toContain("12.4s");
    expect(status.querySelectorAll('[data-slot="ai-loading-cell"]')).toHaveLength(9);
  });

  it("支持隐藏计时器、胶囊与卡片变体以及副文案说明", () => {
    render(
      <AiLoadingState
        pattern="surfer"
        variant="card"
        showElapsed={false}
        label="检索中"
        detail="扫描 18 份仓库规范"
      />,
    );

    const status = screen.getByRole("status");
    expect(status.getAttribute("data-variant")).toBe("card");
    expect(status.textContent).toContain("检索中");
    expect(status.textContent).toContain("扫描 18 份仓库规范");
    expect(status.textContent).not.toContain("0.0s");
  });

  it("支持通过 labels 与 formatElapsed 覆盖默认文案与耗时格式", () => {
    render(
      <AiLoadingState
        elapsedSeconds={3.5}
        labels={{ defaultLabel: "Reasoning" }}
        formatElapsed={(s) => `${s.toFixed(0)} sec`}
      />,
    );

    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Reasoning");
    expect(status.textContent).toContain("4 sec");
  });

  it("支持 steps 的非受控轮播与受控 step 模式", () => {
    vi.useFakeTimers();
    const steps = ["梳理上下文", "核对类型", "组织回答"];
    const onStepChange = vi.fn<(step: number) => void>();

    const { rerender } = render(
      <AiLoadingState
        steps={steps}
        defaultStep={0}
        stepInterval={500}
        onStepChange={onStepChange}
        showElapsed={false}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("梳理上下文");

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole("status").textContent).toContain("核对类型");
    expect(onStepChange).toHaveBeenCalledWith(1);

    rerender(
      <AiLoadingState
        steps={steps}
        step={2}
        stepInterval={500}
        onStepChange={onStepChange}
        showElapsed={false}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("组织回答");

    act(() => {
      vi.advanceTimersByTime(500);
    });
    expect(screen.getByRole("status").textContent).toContain("组织回答");
    expect(onStepChange).toHaveBeenLastCalledWith(0);
  });

  it("透传原生属性且不泄露自定义属性到 DOM", () => {
    render(
      <AiLoadingState
        id="loader-1"
        data-testid="custom-loader"
        paused
        labels={{ defaultLabel: "已暂停" }}
        showElapsed={false}
      />,
    );
    const el = screen.getByTestId("custom-loader");
    expect(el.id).toBe("loader-1");
    expect(el.getAttribute("data-paused")).toBe("true");
    expect(el.hasAttribute("paused")).toBe(false);
    expect(el.hasAttribute("labels")).toBe(false);
  });
});
