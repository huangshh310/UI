/** ModelPull 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ModelPull, type ModelPullData, type PullLayer, type PullModel } from "../../index.js";

afterEach(cleanup);

const LAYERS: PullLayer[] = [
  {
    id: "w1",
    label: "权重分片",
    part: "1 / 3",
    size: 1_600_000_000,
    done: 800_000_000,
    kind: "weights",
  },
  { id: "tok", label: "分词器", size: 7_000_000, done: 7_000_000, kind: "tokenizer" },
];

const PULLING_DATA: ModelPullData = {
  model: { name: "Qwen 2.5 Coder 7B", detail: "Q4_K_M" },
  layers: LAYERS,
  phase: "pulling",
  speed: 514 * 1024 * 1024,
  eta: 7,
};

interface OllamaProgressPayload {
  tag: string;
  quant: string;
  stage: ModelPullData["phase"];
  bps: number;
  remainingSec: number;
  blobs: { digest: string; title: string; total: number; completed: number }[];
}

describe("ModelPull", () => {
  it("渲染拉取阶段进度、速率倒计时以及就绪态运行按钮并回传模型信息", async () => {
    const user = userEvent.setup();
    const onRun = vi.fn<(model: PullModel) => void>();

    const { rerender } = render(<ModelPull data={PULLING_DATA} />);

    const card = screen.getByRole("article", { name: "Qwen 2.5 Coder 7B" });
    expect(within(card).getByText(/拉取中 50%/)).toBeTruthy();
    expect(within(card).getByText("514 MB/s")).toBeTruthy();
    expect(within(card).getByText("剩余 0:07")).toBeTruthy();

    rerender(
      <ModelPull
        data={{
          model: { name: "Qwen 2.5 Coder 7B" },
          layers: LAYERS.map((l) => ({ ...l, done: l.size })),
          phase: "ready",
        }}
        onRun={onRun}
      />,
    );

    await user.click(within(card).getByRole("button", { name: "运行模型" }));
    expect(onRun).toHaveBeenCalledTimes(1);
    expect(onRun).toHaveBeenCalledWith({ name: "Qwen 2.5 Coder 7B" });
  });

  it("未提供 onRun 或 onRetry 时不渲染对应动作按钮", () => {
    const { rerender } = render(
      <ModelPull
        data={{
          model: { name: "Qwen 2.5 Coder 7B" },
          layers: LAYERS,
          phase: "ready",
        }}
      />,
    );
    expect(screen.queryByRole("button", { name: "运行模型" })).toBeNull();

    rerender(
      <ModelPull
        data={{
          model: { name: "Qwen 2.5 Coder 7B" },
          layers: LAYERS,
          phase: "failed",
          failureReason: "分片校验失败",
        }}
      />,
    );
    expect(screen.getByText("分片校验失败")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "重试" })).toBeNull();
  });

  it("通过 adapter 转换自有下载协议数据", () => {
    const payload: OllamaProgressPayload = {
      tag: "llama3.3:8b",
      quant: "Q5_K_M",
      stage: "verifying",
      bps: 0,
      remainingSec: 0,
      blobs: [
        { digest: "sha256:a1", title: "Weights", total: 4_000_000_000, completed: 4_000_000_000 },
        { digest: "sha256:b2", title: "Tokenizer", total: 12_000_000, completed: 12_000_000 },
      ],
    };
    render(
      <ModelPull
        data={payload}
        adapter={(src: OllamaProgressPayload) => ({
          model: { name: src.tag, detail: src.quant },
          phase: src.stage,
          layers: src.blobs.map((b) => ({
            id: b.digest,
            label: b.title,
            size: b.total,
            done: b.completed,
            status: "done",
          })),
        })}
      />,
    );
    const card = screen.getByRole("article", { name: "llama3.3:8b" });
    expect(within(card).getByText("校验中")).toBeTruthy();
    expect(within(card).getByText("已校验 2 / 2")).toBeTruthy();
  });

  it("支持空态、加载态与错误态及 onRetry，标题框架保持可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <ModelPull title="本地模型队列" labels={{ empty: "当前没有拉取中的模型" }} />,
    );
    const card = screen.getByRole("article", { name: "本地模型队列" });
    expect(within(card).getByText("当前没有拉取中的模型")).toBeTruthy();

    rerender(<ModelPull title="本地模型队列" status="loading" />);
    expect(card.getAttribute("aria-busy")).toBe("true");

    rerender(
      <ModelPull
        title="本地模型队列"
        status="error"
        error="无法连接本地守护进程"
        onRetry={onRetry}
      />,
    );
    expect(within(card).getByRole("alert").textContent).toContain("无法连接本地守护进程");
    await user.click(within(card).getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 labels 与格式化函数覆盖", () => {
    render(
      <ModelPull
        data={PULLING_DATA}
        formatValue={(bytes) => `${Math.round(bytes / 1_000_000)} MB`}
        formatSpeed={(bps) => `${Math.round(bps / 1_000_000)} MBps`}
        formatEta={(s) => `${s}s`}
        labels={{
          badgePulling: (pct) => `Pulling ${pct}%`,
          etaRemaining: (eta) => `ETA ${eta}`,
        }}
      />,
    );
    expect(screen.getByText("Pulling 50%")).toBeTruthy();
    expect(screen.getByText("539 MBps")).toBeTruthy();
    expect(screen.getByText("ETA 7s")).toBeTruthy();
  });
});
