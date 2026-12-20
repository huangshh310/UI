/**
 * ModelSelector 行为规约：验证用户数据渲染、adapter 转换、空/加载/错误态、
 * 多供应商筛选、搜索过滤、1-9 数字快捷键、推理深度滑块、开关与受控状态。
 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModelSelector, type ModelOption, type ModelSelectorValue } from "../../index.js";

const TEST_MODELS: ModelOption[] = [
  {
    id: "claude-sonnet-4-5",
    name: "Claude Sonnet 4.5",
    provider: "Anthropic",
    providerId: "anthropic",
    contextWindow: "200K",
    badge: "推荐",
    capabilities: ["reasoning", "code", "vision"],
  },
  {
    id: "gpt-5",
    name: "GPT-5",
    provider: "OpenAI",
    providerId: "openai",
    contextWindow: "400K",
    capabilities: ["reasoning", "code"],
  },
  {
    id: "gemini-2.5-pro",
    name: "Gemini 2.5 Pro",
    provider: "Google",
    providerId: "google",
    contextWindow: "1M",
    capabilities: ["reasoning", "vision"],
  },
  {
    id: "gemini-2.5-flash",
    name: "Gemini 2.5 Flash",
    provider: "Google",
    providerId: "google",
    contextWindow: "1M",
    capabilities: ["fast"],
  },
  {
    id: "deepseek-v3",
    name: "DeepSeek V3",
    provider: "DeepSeek",
    providerId: "deepseek",
    contextWindow: "128K",
    supportsReasoning: false,
  },
];

afterEach(cleanup);

describe("ModelSelector", () => {
  it("支持多供应商筛选、搜索模型与 1-9 数字快捷键切换", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(next: ModelSelectorValue) => void>();

    render(<ModelSelector data={TEST_MODELS} onValueChange={onValueChange} />);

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
      expect.objectContaining({ modelId: "gemini-2.5-pro", provider: "Google" }),
    );
  });

  it("支持离散推理深度滑块、深度思考与联网开关，并在非推理模型下禁用深度调节", async () => {
    const user = userEvent.setup();
    const onValueChange = vi.fn<(next: ModelSelectorValue) => void>();

    render(
      <ModelSelector
        data={TEST_MODELS}
        variant="ghost"
        size="sm"
        showWebSearchToggle
        onValueChange={onValueChange}
      />,
    );

    const trigger = screen.getByRole("button", { name: /选择模型/ });
    expect(trigger.getAttribute("data-variant")).toBe("ghost");
    await user.click(trigger);

    fireEvent.change(screen.getByRole("slider", { name: "推理深度" }), { target: { value: "4" } });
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

  it("支持 adapter 转换、受控 open / modelId 与 labels 覆盖", async () => {
    const user = userEvent.setup();
    interface RawCatalog {
      list: { slug: string; title: string; vendor: string }[];
    }
    const raw: RawCatalog = {
      list: [
        { slug: "m1", title: "Model Alpha", vendor: "OpenAI" },
        { slug: "m2", title: "Model Beta", vendor: "Google" },
      ],
    };
    const onOpenChange = vi.fn<(open: boolean) => void>();
    const onValueChange = vi.fn<(val: ModelSelectorValue) => void>();

    render(
      <ModelSelector
        data={raw}
        adapter={(src: RawCatalog) =>
          src.list.map((row) => ({ id: row.slug, name: row.title, provider: row.vendor }))
        }
        open
        modelId="m1"
        onOpenChange={onOpenChange}
        onValueChange={onValueChange}
        labels={{ searchAria: "Filter models", thinking: "Deep Think" }}
      />,
    );

    expect(screen.getByRole("searchbox", { name: "Filter models" })).toBeTruthy();
    expect(screen.getByRole("switch", { name: "Deep Think" })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Model Beta/ }));
    expect(onValueChange).toHaveBeenCalledWith(expect.objectContaining({ modelId: "m2" }));
    // 受控 modelId 保持为 m1
    expect(
      screen.getByRole("button", { name: "Model Alpha（OpenAI）" }).getAttribute("aria-pressed"),
    ).toBe("true");
  });

  it("缺省数据进入空态，并支持 loading / error 状态与 onRetry 回调", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<ModelSelector defaultOpen />);
    expect(screen.getByText("暂无可用模型")).toBeTruthy();

    rerender(<ModelSelector defaultOpen status="loading" />);
    expect(document.querySelector('[data-slot="model-selector"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <ModelSelector defaultOpen status="error" error="模型目录拉取失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("模型目录拉取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
