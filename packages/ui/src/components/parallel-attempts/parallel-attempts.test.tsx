/** ParallelAttempts 的行为规约。测试接缝：@matt-ui/ui 公开入口。 */
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ParallelAttempts, type ParallelAttemptsItem } from "../../index.js";

afterEach(cleanup);

const FINISHED_ATTEMPTS: ParallelAttemptsItem[] = [
  {
    id: "opus",
    name: "Claude Opus 5.5",
    approach: "指数退避重试",
    status: "done",
    progress: 1,
    score: 78,
    note: "20/20 用例通过 · 单次测试耗时增加 1.4s",
    took: "2m 36s",
    cost: 0.31,
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    approach: "隔离支付接口夹具",
    status: "done",
    progress: 1,
    score: 94,
    note: "20/20 用例通过 · 测试套件提速 30%",
    took: "2m 06s",
    cost: 0.27,
  },
  {
    id: "gemini",
    name: "Gemini 3 Flash",
    approach: "等待网络空闲",
    status: "failed",
    progress: 0.62,
    note: "仍不稳定 · 20 次运行中失败 3 次",
    took: "1m 44s",
    cost: 0.18,
  },
];

describe("ParallelAttempts", () => {
  it("渲染标题、总费用、最优标记与默认选中的最高分方案，并支持手动切换采用方案", () => {
    const pickedLog: string[] = [];
    render(
      <ParallelAttempts
        task="修复不稳定的结账测试"
        data={FINISHED_ATTEMPTS}
        onPick={(attempt) => pickedLog.push(attempt.id)}
      />,
    );

    expect(screen.getByText("Best of 3")).toBeTruthy();
    expect(screen.getByText("修复不稳定的结账测试")).toBeTruthy();
    expect(screen.getByText("$0.76")).toBeTruthy();
    expect(screen.getByText("最优")).toBeTruthy();

    const gptRadio = screen.getByRole("radio", { name: /GPT-5\.5/ });
    const opusRadio = screen.getByRole("radio", { name: /Claude Opus 5\.5/ });
    expect(gptRadio.getAttribute("aria-checked")).toBe("true");
    expect(opusRadio.getAttribute("aria-checked")).toBe("false");
    expect(screen.queryByRole("radio", { name: /Gemini/ })).toBeNull();

    fireEvent.click(opusRadio);
    expect(pickedLog).toEqual(["opus"]);
    expect(opusRadio.getAttribute("aria-checked")).toBe("true");
    expect(gptRadio.getAttribute("aria-checked")).toBe("false");
    expect(screen.getByText("最优")).toBeTruthy();
  });

  it("支持运行中实时进度、自定义费用格式化、Classic 风格及受控选中态", () => {
    const runningAttempts: ParallelAttemptsItem[] = [
      {
        id: "a1",
        name: "Claude Opus 5.5",
        approach: "重试策略",
        status: "running",
        progress: 0.58,
        step: "正在执行测试 11/20",
        cost: 0.14,
      },
      {
        id: "a2",
        name: "GPT-5.5",
        approach: "接口隔离",
        status: "done",
        progress: 1,
        score: 91,
        note: "全部通过",
        took: "1m 52s",
        cost: 0.22,
      },
    ];

    const { container, rerender } = render(
      <ParallelAttempts
        surface="classic"
        title="并行评测"
        data={runningAttempts}
        picked="a2"
        formatCost={(n) => `¥${(n * 7).toFixed(2)}`}
      />,
    );

    const root = container.querySelector('[data-slot="parallel-attempts"]');
    expect(root?.getAttribute("data-surface")).toBe("classic");
    expect(screen.getByText("并行评测")).toBeTruthy();
    expect(screen.getByText("58%")).toBeTruthy();
    expect(screen.getByText("正在执行测试 11/20")).toBeTruthy();
    expect(screen.getByText("¥2.52")).toBeTruthy();

    rerender(<ParallelAttempts surface="clean" data={FINISHED_ATTEMPTS} picked="opus" />);
    expect(
      screen.getByRole("radio", { name: /Claude Opus 5\.5/ }).getAttribute("aria-checked"),
    ).toBe("true");
  });

  it("支持键盘方向键在已完成方案间切换焦点与选中项，并正确渲染空态", () => {
    const { rerender } = render(<ParallelAttempts data={FINISHED_ATTEMPTS} />);
    const gptRadio = screen.getByRole("radio", { name: /GPT-5\.5/ });
    const opusRadio = screen.getByRole("radio", { name: /Claude Opus 5\.5/ });

    gptRadio.focus();
    fireEvent.keyDown(gptRadio, { key: "ArrowUp" });
    expect(document.activeElement).toBe(opusRadio);
    expect(opusRadio.getAttribute("aria-checked")).toBe("true");

    rerender(<ParallelAttempts data={[]} />);
    expect(screen.getByText("暂无并行尝试记录")).toBeTruthy();
    expect(screen.getByText("Best of 0")).toBeTruthy();
  });

  it("通过 adapter 把评测接口数据转换为尝试条目", () => {
    const response = {
      runs: [
        { run_id: "r1", model: "Model A", state: "succeeded", eval: 88 },
        { run_id: "r2", model: "Model B", state: "errored", eval: null },
      ],
    };
    render(
      <ParallelAttempts
        data={response}
        adapter={(source: typeof response): ParallelAttemptsItem[] =>
          source.runs.map((run) => ({
            id: run.run_id,
            name: run.model,
            status: run.state === "succeeded" ? "done" : "failed",
            score: run.eval ?? undefined,
          }))
        }
      />,
    );
    expect(screen.getByText("Best of 2")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "已采用 Model A，得分 88" })).toBeTruthy();
    expect(screen.getByText("失败")).toBeTruthy();
  });

  it("加载与错误态保留标题栏，错误态可重试", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { container, rerender } = render(<ParallelAttempts title="并行评测" status="loading" />);
    expect(screen.getByText("并行评测")).toBeTruthy();
    expect(container.querySelector('[aria-busy="true"]')).toBeTruthy();

    rerender(
      <ParallelAttempts title="并行评测" status="error" error="评测服务不可用" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("评测服务不可用");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("文案经 labels 覆盖", () => {
    render(
      <ParallelAttempts
        data={FINISHED_ATTEMPTS}
        labels={{
          title: (count) => `${count} attempts`,
          finished: "done",
          best: "Best",
          failed: "Failed",
          picked: "In use",
          pick: "Use this",
          pickedAria: (name) => `Using ${name}`,
          pickAria: (name) => `Use ${name}`,
        }}
      />,
    );
    expect(screen.getByText("3 attempts")).toBeTruthy();
    expect(screen.getByText("Best")).toBeTruthy();
    expect(screen.getByText("Failed")).toBeTruthy();
    expect(screen.getByText("In use")).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Using GPT-5.5" })).toBeTruthy();
    expect(screen.getByRole("radio", { name: "Use Claude Opus 5.5" })).toBeTruthy();
  });
});
