/** ModelFit 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModelFit, type ModelFitData } from "../../index.js";

afterEach(cleanup);

const SAMPLE_DATA: ModelFitData = {
  machine: { name: "MacBook Pro M3 Max", detail: "36 GB 统一内存", total: 36, free: 28 },
  models: [
    { id: "llama8", name: "Llama 3.1", params: 8, sizes: { Q4: 5.4, Q8: 9.1, F16: 16.6 } },
    { id: "qwen14", name: "Qwen 2.5", params: 14, sizes: { Q4: 9.0, Q8: 15.5, F16: 28.6 } },
    {
      id: "mistral",
      name: "Mistral Small 3",
      params: 24,
      sizes: { Q4: 15.0, Q8: 26.1, F16: 48.6 },
    },
    { id: "llama70", name: "Llama 3.3", params: 70, sizes: { Q4: 42.6, Q8: 75.0, F16: 141 } },
  ],
};

interface HardwareReport {
  host: { label: string; ram_gb: number; free_gb: number };
  candidates: { slug: string; title: string; billions: number }[];
}

describe("ModelFit", () => {
  it("按默认量化评估适配等级并在切换量化时更新计数与颜色分层", async () => {
    const user = userEvent.setup();
    const changes: string[] = [];

    render(
      <ModelFit data={SAMPLE_DATA} defaultQuant="Q4" onQuantChange={(q) => changes.push(q)} />,
    );

    const card = screen.getByRole("article", { name: "模型显存适配" });
    expect(within(card).getByText("Q4 下 3 / 4 款可运行")).toBeTruthy();

    const rowsQ4 = card.querySelectorAll('[data-slot="model-fit-item"]');
    expect(rowsQ4[0]?.getAttribute("data-tier")).toBe("fast");
    expect(rowsQ4[3]?.getAttribute("data-tier")).toBe("no");

    await user.click(within(card).getByRole("button", { name: "F16" }));
    expect(changes).toEqual(["F16"]);
    expect(within(card).getByText("F16 下 1 / 4 款可运行")).toBeTruthy();
  });

  it("支持受控量化切换与 adapter 数据转换，支持 labels 与 formatValue 覆盖", async () => {
    const user = userEvent.setup();
    const onQuantChange = vi.fn<(q: string) => void>();
    const report: HardwareReport = {
      host: { label: "Workstation A100", ram_gb: 80, free_gb: 64 },
      candidates: [
        { slug: "m1", title: "Qwen 2.5 32B", billions: 32 },
        { slug: "m2", title: "Llama 3.3 70B", billions: 70 },
      ],
    };

    render(
      <ModelFit
        data={report}
        adapter={(raw: HardwareReport): ModelFitData => ({
          machine: { name: raw.host.label, total: raw.host.ram_gb, free: raw.host.free_gb },
          models: raw.candidates.map((c) => ({ id: c.slug, name: c.title, params: c.billions })),
        })}
        quant="Q4"
        onQuantChange={onQuantChange}
        formatValue={(gb) => `${gb.toFixed(0)}G`}
        labels={{
          title: "Local Fit",
          summary: (q, fit, total) => `${fit}/${total} fit at ${q}`,
          available: (free) => `${free} free`,
        }}
      />,
    );

    const card = screen.getByRole("article", { name: "Local Fit" });
    expect(within(card).getByText("2/2 fit at Q4")).toBeTruthy();
    expect(within(card).getByText("64G free")).toBeTruthy();

    await user.click(within(card).getByRole("button", { name: "Q8" }));
    expect(onQuantChange).toHaveBeenCalledWith("Q8");
    expect(within(card).getByRole("button", { name: "Q4" }).getAttribute("aria-pressed")).toBe(
      "true",
    );
  });

  it("支持空态、加载态与带重试的错误态，并保持头部与量化切换可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender } = render(<ModelFit labels={{ empty: "请先选择评估主机" }} />);
    const card = screen.getByRole("article", { name: "模型显存适配" });
    expect(within(card).getByText("请先选择评估主机")).toBeTruthy();
    expect(within(card).getByRole("button", { name: "Q4" })).toBeTruthy();

    rerender(<ModelFit status="loading" />);
    expect(card.getAttribute("aria-busy")).toBe("true");
    expect(within(card).getByRole("button", { name: "Q8" })).toBeTruthy();

    rerender(<ModelFit status="error" error="硬件探测服务超时" onRetry={onRetry} />);
    expect(within(card).getByRole("alert").textContent).toContain("硬件探测服务超时");
    await user.click(within(card).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
