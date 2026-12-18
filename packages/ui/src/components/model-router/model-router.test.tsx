import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ModelRouter,
  type RouterModel,
  type RouterPolicy,
  type RouterStrategy,
} from "../../index.js";

const MODELS: readonly RouterModel[] = [
  { id: "opus", name: "Claude Opus 5.5", provider: "Anthropic", p95: 2.16, cost: 0.0126 },
  { id: "gpt", name: "GPT-5.5", provider: "OpenAI", p95: 1.34, cost: 0.0048 },
  { id: "gemini", name: "Gemini 3 Flash", provider: "Google", p95: 0.64, cost: 0.0007 },
  { id: "grok", name: "Grok 5 Fast", provider: "xAI", p95: 1.09, cost: 0.0019 },
];

const STRATEGIES: readonly RouterStrategy[] = [
  { id: "cost", label: "成本优先", shares: { opus: 6, gpt: 21, gemini: 49, grok: 24 } },
  { id: "balanced", label: "均衡", shares: { opus: 17, gpt: 42, gemini: 27, grok: 14 } },
  { id: "quality", label: "质量优先", shares: { opus: 58, gpt: 30, gemini: 8, grok: 4 } },
];

const LIVE_POLICY: RouterPolicy = {
  strategy: "balanced",
  fallback: { enabled: true, from: "opus", to: "gpt" },
};

afterEach(cleanup);

describe("ModelRouter", () => {
  it("渲染线上策略综合成本、流向图（aria-hidden）与语义化路由表，切换策略实时计算差异并支持撤销", async () => {
    const ref = createRef<HTMLElement>();
    const onChange = vi.fn<(policy: RouterPolicy) => void>();

    render(
      <ModelRouter
        ref={ref}
        title="模型路由器"
        environment="chat-prod"
        version={14}
        models={MODELS}
        strategies={STRATEGIES}
        live={LIVE_POLICY}
        onChange={onChange}
      />,
    );

    expect(ref.current?.tagName).toBe("SECTION");
    expect(screen.getByRole("region", { name: "模型路由器" })).toBeTruthy();
    expect(
      document.querySelector('[data-slot="model-router-flow"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(screen.getByRole("table")).toBeTruthy();
    expect(document.querySelector('[data-slot="model-router-price"]')?.textContent).toContain(
      "$0.0046",
    );

    const deployBtn = screen.getByRole("button", { name: "部署策略" });
    expect(deployBtn.getAttribute("aria-disabled")).toBe("true");

    // 切换为成本优先，综合成本下降至 $0.0026（-44%）并出现撤销按钮
    const costRadio = screen.getByRole("radio", { name: "成本优先" });
    await userEvent.click(costRadio);
    expect(onChange).toHaveBeenCalledWith({
      strategy: "cost",
      fallback: LIVE_POLICY.fallback,
    });
    expect(document.querySelector('[data-slot="model-router-price"]')?.textContent).toContain(
      "$0.0026",
    );
    expect(document.querySelector('[data-slot="model-router-delta"]')?.textContent).toContain(
      "-44%",
    );
    expect(deployBtn.getAttribute("aria-disabled")).toBe("false");

    // 方向键向右切换至均衡再至质量优先（+92%）
    costRadio.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.querySelector('[data-slot="model-router-price"]')?.textContent).toContain(
      "$0.0089",
    );
    expect(document.querySelector('[data-slot="model-router-delta"]')?.textContent).toContain(
      "+92%",
    );

    // 点击撤销恢复线上状态且焦点归还至部署按钮
    const revertBtn = screen.getByRole("button", { name: "撤销" });
    await userEvent.click(revertBtn);
    expect(document.activeElement).toBe(deployBtn);
    expect(deployBtn.getAttribute("aria-disabled")).toBe("true");
  });

  it("支持 Fallback 开关、向上菜单选择且自动避免起止模型相同，并支持异步部署递增版本号", async () => {
    const deferred: { resolve: (() => void) | null } = { resolve: null };
    const onDeploy = vi.fn<(policy: RouterPolicy) => Promise<void>>(
      () =>
        new Promise<void>((resolve) => {
          deferred.resolve = resolve;
        }),
    );

    render(
      <ModelRouter
        environment="chat-prod"
        version={14}
        models={MODELS}
        strategies={STRATEGIES}
        live={LIVE_POLICY}
        onDeploy={onDeploy}
      />,
    );

    // 打开故障源模型菜单并选择 GPT-5.5（原目标为 GPT-5.5，应自动切换目标避免重复）
    const fromBtn = screen.getByRole("button", { name: /当故障模型失败时/ });
    await userEvent.click(fromBtn);
    const menu = screen.getByRole("listbox", { name: "当该模型失败时" });
    expect(menu).toBeTruthy();

    await userEvent.click(screen.getByRole("option", { name: /GPT-5\.5/ }));
    const toBtn = screen.getByRole("button", { name: /自动切换至/ });
    expect(toBtn.textContent).not.toContain("GPT-5.5");

    // 点击部署进入异步 Deploying 状态，完成后版本升至 v15
    const deployBtn = screen.getByRole("button", { name: "部署策略" });
    await userEvent.click(deployBtn);
    expect(onDeploy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /部署中/ })).toBeTruthy();

    deferred.resolve?.();
    await waitFor(() => {
      expect(document.querySelector('[data-slot="model-router-foot"]')?.textContent).toContain(
        "v15",
      );
    });
  });

  it("悬停表格行触发联动高亮，且正确处理空模型与单模型边界及 Classic 风格", () => {
    const { rerender } = render(
      <ModelRouter models={MODELS} strategies={STRATEGIES} live={LIVE_POLICY} surface="classic" />,
    );

    // Classic 默认不展示 p95 列
    expect(screen.queryByRole("columnheader", { name: "p95" })).toBeNull();
    const firstRow = document.querySelector('[data-slot="model-router-table"] tbody tr')!;
    fireEvent.pointerEnter(firstRow);
    expect(firstRow.getAttribute("data-on")).toBe("true");
    expect(
      document.querySelector('[data-slot="model-router-flow"]')?.getAttribute("data-hover"),
    ).toBe("true");

    // 单模型隐藏 Fallback
    rerender(<ModelRouter models={[MODELS[0]!]} strategies={STRATEGIES} live={LIVE_POLICY} />);
    expect(document.querySelector('[data-slot="model-router-fallback"]')).toBeNull();

    // 空模型渲染空态
    rerender(<ModelRouter models={[]} strategies={STRATEGIES} live={LIVE_POLICY} />);
    expect(screen.getByText("暂无可路由的模型")).toBeTruthy();
  });
});
