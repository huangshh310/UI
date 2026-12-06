/**
 * ModelSelector 行为规约：验证多供应商筛选、搜索过滤、1-9 数字快捷键、
 * 原生离散推理深度滑块、深度思考与联网开关以及非推理模型降级行为。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModelSelector, type ModelSelectorValue } from "../../index.js";

afterEach(cleanup);

describe("ModelSelector", () => {
  it("支持多供应商筛选、搜索模型与 1-9 数字快捷键切换", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(next: ModelSelectorValue) => void>();

    render(<ModelSelector onValueChange={onValueChange} />);

    await user.click(screen.getByRole("button", { name: /选择模型/ }));
    expect(screen.getByRole("button", { name: "OpenAI" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Anthropic" })).toBeTruthy();

    await user.click(screen.getByRole("button", { name: "Google" }));
    await user.click(screen.getByRole("button", { name: /Gemini 2.5 Flash/ }));

    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        modelId: "gemini-2.5-flash",
        provider: "Google",
        effort: "balanced",
        extendedThinking: true,
      }),
    );

    fireEvent.keyDown(window, { key: "1" });
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({
        modelId: "gemini-2.5-pro",
        provider: "Google",
      }),
    );
  });

  it("支持离散推理深度滑块、深度思考与联网开关，并在非推理模型下禁用深度调节", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(next: ModelSelectorValue) => void>();

    render(
      <ModelSelector variant="ghost" size="sm" showWebSearchToggle onValueChange={onValueChange} />,
    );

    const trigger = screen.getByRole("button", { name: /选择模型/ });
    expect(trigger.getAttribute("data-variant")).toBe("ghost");
    await user.click(trigger);

    const slider = screen.getByRole("slider", { name: "推理深度" });
    fireEvent.change(slider, { target: { value: "4" } });
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ effort: "max", extendedThinking: true }),
    );

    await user.click(screen.getByRole("switch", { name: "深度思考" }));
    expect(onValueChange).toHaveBeenLastCalledWith(
      expect.objectContaining({ effort: "max", extendedThinking: false }),
    );

    await user.click(screen.getByRole("switch", { name: "联网检索" }));
    expect(onValueChange).toHaveBeenLastCalledWith(expect.objectContaining({ webSearch: true }));

    await user.type(screen.getByRole("searchbox", { name: "搜索模型" }), "DeepSeek V3");
    await user.click(screen.getByRole("button", { name: /DeepSeek V3/ }));
    expect((screen.getByRole("slider", { name: "推理深度" }) as HTMLInputElement).disabled).toBe(
      true,
    );
  });
});
