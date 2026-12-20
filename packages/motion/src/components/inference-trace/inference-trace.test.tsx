/** InferenceTrace 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { InferenceTrace, type InferenceTraceStep } from "../../index.js";

afterEach(cleanup);

const SAMPLE_STEPS: InferenceTraceStep[] = [
  { id: "load", label: "加载权重", detail: "4.9 GB", start: 0, end: 820, kind: "load" },
  { id: "tok", label: "分词", detail: "1,240 tokens", start: 820, end: 842, kind: "tokenize" },
  {
    id: "prefill",
    label: "预填充",
    detail: "1,240 tokens",
    start: 842,
    end: 1190,
    kind: "prefill",
  },
  { id: "cache", label: "KV 缓存", detail: "1.4 GB", start: 842, end: 5602, kind: "cache" },
  { id: "decode", label: "解码生成", detail: "187 tokens", start: 1190, end: 5600, kind: "decode" },
  { id: "stream", label: "流式输出", detail: "客户端", start: 1210, end: 5630, kind: "stream" },
];

describe("InferenceTrace", () => {
  it("默认完成态渲染全部 6 个推理阶段、完成徽章与底部汇总指标", () => {
    render(
      <InferenceTrace
        data={{
          model: { name: "Llama 3.1 8B", detail: "Q4_K_M · MacBook Pro M3 Max" },
          steps: SAMPLE_STEPS,
          firstToken: 1190,
          tokens: 187,
          speed: 43.1,
        }}
      />,
    );

    const region = screen.getByRole("article", { name: "推理轨迹" });
    expect(region.getAttribute("data-surface")).toBe("clean");
    expect(region.getAttribute("data-done")).toBe("true");

    expect(within(region).getByText("Llama 3.1 8B")).toBeTruthy();
    expect(within(region).getByText("已完成 5.63 s")).toBeTruthy();
    expect(within(region).getByText("820 ms")).toBeTruthy();
    expect(within(region).getByText("22 ms")).toBeTruthy();
    expect(within(region).getByText("1.19 s")).toBeTruthy();
    expect(within(region).getByText("43.1 tok/s")).toBeTruthy();
    expect(within(region).getByText("187")).toBeTruthy();
  });

  it("在生成进行中准确区分 waiting、running 与 done 三态并随首字延迟显隐汇总指标", () => {
    const { rerender } = render(
      <InferenceTrace
        data={{
          model: { name: "Llama 3.1 8B" },
          steps: SAMPLE_STEPS,
          firstToken: 1190,
          tokens: 0,
          speed: 0,
        }}
        now={500}
        span={6000}
      />,
    );

    const region = screen.getByRole("article", { name: "推理轨迹" });
    expect(region.getAttribute("data-done")).toBe("false");
    expect(within(region).getByText("生成中 500 ms")).toBeTruthy();

    const rowsBeforeFt = region.querySelectorAll('[data-slot="inference-trace-step"]');
    expect(rowsBeforeFt[0]?.getAttribute("data-state")).toBe("running");
    expect(rowsBeforeFt[2]?.getAttribute("data-state")).toBe("waiting");
    expect(within(region).queryByText("1.19 s")).toBeNull();

    rerender(
      <InferenceTrace
        data={{
          model: { name: "Llama 3.1 8B" },
          steps: SAMPLE_STEPS,
          firstToken: 1190,
          tokens: 62,
          speed: 42.6,
        }}
        now={2650}
        span={6000}
        surface="classic"
      />,
    );

    expect(region.getAttribute("data-surface")).toBe("classic");
    expect(within(region).getByText("生成中 2.65 s")).toBeTruthy();
    expect(within(region).getByText("1.19 s")).toBeTruthy();
    expect(within(region).getByText("42.6 tok/s")).toBeTruthy();
    expect(within(region).getByText("62")).toBeTruthy();

    const rowsMid = region.querySelectorAll('[data-slot="inference-trace-step"]');
    expect(rowsMid[0]?.getAttribute("data-state")).toBe("done");
    expect(rowsMid[4]?.getAttribute("data-state")).toBe("running");
  });

  it("通过 adapter 转换自有接口数据，formatValue、formatDuration 与 labels 可覆盖", () => {
    interface TraceResponse {
      engine: string;
      phases: { name: string; from: number; to: number }[];
      ttft: number;
      output: number;
      tps: number;
    }
    const response: TraceResponse = {
      engine: "Qwen 2.5 7B",
      phases: [{ name: "decode", from: 0, to: 2000 }],
      ttft: 300,
      output: 1234,
      tps: 20,
    };
    render(
      <InferenceTrace
        data={response}
        adapter={(res: TraceResponse) => ({
          model: { name: res.engine },
          steps: res.phases.map((p) => ({ id: p.name, label: p.name, start: p.from, end: p.to })),
          firstToken: res.ttft,
          tokens: res.output,
          speed: res.tps,
        })}
        formatValue={(value) => `#${value}`}
        formatDuration={(ms) => `${ms}ms`}
        labels={{ title: "Trace", done: "Done", speed: (v) => `${v}/s` }}
      />,
    );
    const region = screen.getByRole("article", { name: "Trace" });
    expect(within(region).getByText("Qwen 2.5 7B")).toBeTruthy();
    expect(within(region).getByText("Done 2000ms")).toBeTruthy();
    expect(within(region).getByText("#1234")).toBeTruthy();
    expect(within(region).getByText("#20/s")).toBeTruthy();
  });

  it("空、加载与错误态保留标题，错误态支持重试", async () => {
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(<InferenceTrace labels={{ empty: "还没有请求" }} />);
    expect(screen.getByText("还没有请求")).toBeTruthy();
    expect(screen.getByRole("article", { name: "推理轨迹" }).getAttribute("data-status")).toBe(
      "empty",
    );

    rerender(<InferenceTrace status="loading" />);
    expect(screen.getByRole("article", { name: "推理轨迹" }).getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(<InferenceTrace status="error" error="推理服务不可用" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("推理服务不可用");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
