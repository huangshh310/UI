import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { createRef, useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ModelRouter,
  type ModelRouterData,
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

const ROUTER_DATA: ModelRouterData = {
  models: MODELS,
  strategies: STRATEGIES,
  live: LIVE_POLICY,
  version: 14,
  environment: "chat-prod",
};

afterEach(cleanup);

describe("ModelRouter", () => {
  it("渲染线上策略综合成本、流向图与语义化路由表，切换策略实时计算差异并支持撤销", async () => {
    const ref = createRef<HTMLElement>();
    const onPolicyChange = vi.fn<(policy: RouterPolicy) => void>();
    const onDeploy = vi.fn<(policy: RouterPolicy) => void>();

    render(
      <ModelRouter
        ref={ref}
        title="模型路由器"
        data={ROUTER_DATA}
        onPolicyChange={onPolicyChange}
        onDeploy={onDeploy}
      />,
    );

    expect(ref.current?.tagName).toBe("SECTION");
    expect(screen.getByRole("region", { name: "模型路由器" })).toBeTruthy();
    expect(
      document.querySelector('[data-slot="model-router-flow"]')?.getAttribute("aria-hidden"),
    ).toBe("true");
    expect(document.querySelector('[data-slot="model-router-price"]')?.textContent).toContain(
      "$0.0046",
    );

    const deployBtn = screen.getByRole("button", { name: "部署策略" });
    expect(deployBtn.getAttribute("aria-disabled")).toBe("true");

    const costRadio = screen.getByRole("radio", { name: "成本优先" });
    await userEvent.click(costRadio);
    expect(onPolicyChange).toHaveBeenCalledWith({
      strategy: "cost",
      fallback: LIVE_POLICY.fallback,
    });
    expect(document.querySelector('[data-slot="model-router-delta"]')?.textContent).toContain(
      "-44%",
    );

    costRadio.focus();
    await userEvent.keyboard("{ArrowRight}{ArrowRight}");
    expect(document.querySelector('[data-slot="model-router-delta"]')?.textContent).toContain(
      "+92%",
    );

    await userEvent.click(screen.getByRole("button", { name: "撤销" }));
    expect(document.activeElement).toBe(deployBtn);
    expect(deployBtn.getAttribute("aria-disabled")).toBe("true");
  });

  it("未提供 onDeploy 时不渲染部署按钮；提供后支持异步部署并在外部更新后反映新版本", async () => {
    const { unmount } = render(<ModelRouter data={ROUTER_DATA} />);
    expect(screen.queryByRole("button", { name: "部署策略" })).toBeNull();
    unmount();

    const deferred: { resolve: (() => void) | null } = { resolve: null };
    const onDeploy = vi.fn<(policy: RouterPolicy) => Promise<void>>(
      () =>
        new Promise<void>((resolve) => {
          deferred.resolve = resolve;
        }),
    );

    function Harness() {
      const [data, setData] = useState(ROUTER_DATA);
      return (
        <ModelRouter
          data={data}
          onDeploy={async (next) => {
            await onDeploy(next);
            setData((prev) => ({ ...prev, live: next, version: (prev.version ?? 1) + 1 }));
          }}
        />
      );
    }

    render(<Harness />);
    await userEvent.click(screen.getByRole("button", { name: /当故障模型失败时/ }));
    await userEvent.click(screen.getByRole("option", { name: /GPT-5\.5/ }));
    expect(screen.getByRole("button", { name: /自动切换至/ }).textContent).not.toContain("GPT-5.5");

    await userEvent.click(screen.getByRole("button", { name: "部署策略" }));
    expect(onDeploy).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("button", { name: /部署中/ })).toBeTruthy();

    deferred.resolve?.();
    await waitFor(() => {
      expect(document.querySelector('[data-slot="model-router-foot"]')?.textContent).toContain(
        "v15",
      );
    });
  });

  it("支持受控 policy、adapter 转换、labels 与 formatValue 覆盖", async () => {
    interface RawGateway {
      env: string;
      rev: number;
      endpoints: { code: string; title: string; latency: number; price: number }[];
    }
    const raw: RawGateway = {
      env: "eu-prod",
      rev: 3,
      endpoints: [
        { code: "a", title: "Alpha", latency: 0.8, price: 0.002 },
        { code: "b", title: "Beta", latency: 1.2, price: 0.006 },
      ],
    };
    const onPolicyChange = vi.fn<(policy: RouterPolicy) => void>();
    const controlled: RouterPolicy = {
      strategy: "fast",
      fallback: { enabled: true, from: "a", to: "b" },
    };

    render(
      <ModelRouter
        data={raw}
        adapter={(src: RawGateway): ModelRouterData => ({
          environment: src.env,
          version: src.rev,
          models: src.endpoints.map((e) => ({
            id: e.code,
            name: e.title,
            p95: e.latency,
            cost: e.price,
          })),
          strategies: [
            { id: "fast", label: "Fast", shares: { a: 80, b: 20 } },
            { id: "hq", label: "HQ", shares: { a: 20, b: 80 } },
          ],
          live: { strategy: "fast", fallback: { enabled: true, from: "a", to: "b" } },
        })}
        policy={controlled}
        onPolicyChange={onPolicyChange}
        currencySymbol="€"
        formatValue={(v, sym) => `${sym}${v.toFixed(3)}`}
        labels={{ title: "Gateway Router", blendedCost: "Blended", deploy: "Publish" }}
        onDeploy={vi.fn<(p: RouterPolicy) => void>()}
      />,
    );

    expect(screen.getByRole("region", { name: "Gateway Router" })).toBeTruthy();
    expect(screen.getByText("Blended")).toBeTruthy();
    expect(document.querySelector('[data-slot="model-router-price"]')?.textContent).toContain(
      "€0.003",
    );
    await userEvent.click(screen.getByRole("radio", { name: "HQ" }));
    expect(onPolicyChange).toHaveBeenCalledWith({
      strategy: "hq",
      fallback: { enabled: true, from: "a", to: "b" },
    });
    // 受控模式未更新 policy 时，当前仍选中 Fast
    expect(screen.getByRole("radio", { name: "Fast" }).getAttribute("aria-checked")).toBe("true");
  });

  it("支持加载、空、错误态与 onRetry，且在非成功态保持标题可见", async () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<ModelRouter title="模型路由器" environment="chat-prod" />);
    expect(screen.getByRole("region", { name: "模型路由器" })).toBeTruthy();
    expect(screen.getByText("暂无可路由的模型")).toBeTruthy();

    rerender(<ModelRouter title="模型路由器" status="loading" />);
    expect(document.querySelector('[data-slot="model-router"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <ModelRouter title="模型路由器" status="error" error="网关连接超时" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("网关连接超时");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("悬停表格行触发联动高亮，且正确处理单模型边界及 Classic 风格", () => {
    const { rerender } = render(<ModelRouter data={ROUTER_DATA} surface="classic" />);
    expect(screen.queryByRole("columnheader", { name: "p95" })).toBeNull();

    const firstRow = document.querySelector('[data-slot="model-router-table"] tbody tr')!;
    fireEvent.pointerEnter(firstRow);
    expect(firstRow.getAttribute("data-on")).toBe("true");
    expect(
      document.querySelector('[data-slot="model-router-flow"]')?.getAttribute("data-hover"),
    ).toBe("true");

    rerender(<ModelRouter data={{ ...ROUTER_DATA, models: [MODELS[0]!] }} />);
    expect(document.querySelector('[data-slot="model-router-fallback"]')).toBeNull();
  });
});
