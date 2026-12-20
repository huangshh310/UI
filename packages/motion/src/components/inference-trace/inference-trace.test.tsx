/** InferenceTrace 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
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
        model={{ name: "Llama 3.1 8B", detail: "Q4_K_M · MacBook Pro M3 Max" }}
        steps={SAMPLE_STEPS}
        firstToken={1190}
        tokens={187}
        speed={43.1}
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
        model={{ name: "Llama 3.1 8B" }}
        steps={SAMPLE_STEPS}
        now={500}
        span={6000}
        firstToken={1190}
        tokens={0}
        speed={0}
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
        model={{ name: "Llama 3.1 8B" }}
        steps={SAMPLE_STEPS}
        now={2650}
        span={6000}
        firstToken={1190}
        tokens={62}
        speed={42.6}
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
});
