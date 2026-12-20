/** DecisionPipeline 的行为规约。测试接缝：@matt-ui/motion 公开入口。 */
import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { DecisionPipeline, type DecisionPipelineData, type PipeRun } from "../../index.js";

afterEach(cleanup);

const steps = [
  { id: "s", kind: "extract", label: "Extract" },
  { id: "check", label: "Verify", kind: "check" },
];
const run: PipeRun = {
  id: "first",
  title: "Request",
  results: { s: { value: "Pro", wire: "plan=Pro", ms: 0.42, cost: 0.00002 } },
  action: { label: "Billing", status: "Sent" },
};
const DATA: DecisionPipelineData = { steps, runs: [run, { ...run, id: "2", title: "Second" }] };

describe("DecisionPipeline", () => {
  it("仅合计执行的调用，打开和关闭信息托盘，切换请求并回调", async () => {
    const user = userEvent.setup();
    const changes: string[] = [];
    render(
      <DecisionPipeline
        data={DATA}
        autoPlay={false}
        onActiveIndexChange={(index, next) => changes.push(`${index}:${next.id}`)}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("1 call in 0.42 ms for $0.00002");
    expect(screen.getByRole("button", { name: /Verify.*skipped/i })).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Extract/ }));
    expect(screen.getByText("Passed on")).toBeTruthy();
    await user.keyboard("{Escape}");
    expect(screen.queryByText("Passed on")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Next" }));
    expect(screen.getByRole("status").textContent).toContain("Second");
    expect(changes).toEqual(["1:2"]);
  });

  it("输入缺失时不展示臆测值", () => {
    render(
      <DecisionPipeline
        autoPlay={false}
        data={{
          steps,
          runs: [{ ...run, results: { s: { missing: true, value: "guess", ms: 2, cost: 0 } } }],
        }}
      />,
    );
    expect(screen.queryByText("guess")).toBeNull();
    expect(screen.getAllByText("Not in input").length).toBeGreaterThan(0);
  });

  it("受控请求与展开阶段：交互只回调，由外部决定是否采纳", async () => {
    const user = userEvent.setup();
    const stages: (string | null)[] = [];
    const indexes: number[] = [];
    render(
      <DecisionPipeline
        data={DATA}
        autoPlay={false}
        activeIndex={1}
        onActiveIndexChange={(index) => indexes.push(index)}
        expandedStage="s"
        onExpandedStageChange={(stage) => stages.push(stage)}
      />,
    );
    expect(screen.getByText("Passed on")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: /Verify/ }));
    expect(stages.at(-1)).toBe("check");
    await user.click(screen.getByRole("button", { name: "Previous" }));
    expect(indexes).toEqual([0]);
    expect(screen.getByRole("status").textContent).toContain("Second");
  });

  it("通过 adapter 转换自有数据，文案与格式可覆盖", () => {
    interface Trace {
      calls: { name: string; out: string; latency: number; usd: number }[];
    }
    render(
      <DecisionPipeline
        autoPlay={false}
        data={{ calls: [{ name: "classify", out: "billing", latency: 12, usd: 0.5 }] }}
        adapter={(source: Trace): DecisionPipelineData => ({
          steps: source.calls.map((c) => ({ id: c.name, kind: "route", label: c.name })),
          runs: [
            {
              id: "r1",
              title: "发票问题",
              results: Object.fromEntries(
                source.calls.map((c) => [c.name, { value: c.out, ms: c.latency, cost: c.usd }]),
              ),
              action: { label: "财务", status: "已分派" },
            },
          ],
        })}
        formatDuration={(ms) => `${ms}毫秒`}
        formatValue={(cost) => `¥${cost}`}
        labels={{ summary: (calls, duration, cost) => `${calls} 次调用 · ${duration} · ${cost}` }}
      />,
    );
    expect(screen.getByRole("status").textContent).toContain("1 次调用 · 12毫秒 · ¥0.5");
    expect(screen.getAllByText("billing").length).toBeGreaterThan(0);
  });

  it("无请求时展示空态，加载与错误态可重试", async () => {
    const user = userEvent.setup();
    let retried = 0;
    const view = render(<DecisionPipeline data={{ steps, runs: [] }} />);
    expect(screen.getByText("No requests")).toBeTruthy();
    view.rerender(<DecisionPipeline status="loading" />);
    expect(view.container.querySelector('[aria-busy="true"]')).not.toBeNull();
    view.rerender(<DecisionPipeline status="error" error="追踪不可用" onRetry={() => retried++} />);
    expect(screen.getByRole("alert").textContent).toContain("追踪不可用");
    await user.click(screen.getByRole("button", { name: "Retry" }));
    expect(retried).toBe(1);
  });
});
