import { cleanup, render, screen } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TokenBudget, type BudgetRun, type TokenBudgetData } from "../../index.js";

const SAMPLE_DATA: TokenBudgetData = {
  limit: 250_000,
  models: [
    { id: "opus", name: "Opus 5.5" },
    { id: "gpt5", name: "GPT-5" },
  ],
  runs: [
    { id: "r1", tokens: 120_000, model: "gpt5", label: "运行 #101" },
    { id: "r2", tokens: 290_000, model: "opus", label: "运行 #102" },
  ],
};

afterEach(cleanup);

describe("TokenBudget", () => {
  it("无数据时进入空态，标题栏与动作按钮保持可见", () => {
    const onAction = vi.fn<() => void>();
    const { container } = render(<TokenBudget title="研究代理 Token" onAction={onAction} />);
    expect(container.querySelector('[data-slot="token-budget"]')?.getAttribute("data-status")).toBe(
      "empty",
    );
    expect(screen.getByText("研究代理 Token")).toBeTruthy();
    expect(screen.getByText("暂无运行消耗记录")).toBeTruthy();
    expect(screen.getByRole("button", { name: "查看" })).toBeTruthy();
  });

  it("支持加载态、错误态重试以及 labels 覆盖", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();

    const { rerender, container } = render(
      <TokenBudget title="预算监控" status="loading" labels={{ loading: "正在读取消耗记录" }} />,
    );
    expect(container.querySelector('[data-slot="token-budget"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );
    expect(screen.getByText("正在读取消耗记录")).toBeTruthy();

    rerender(
      <TokenBudget
        title="预算监控"
        status="error"
        error="预算服务异常"
        onRetry={onRetry}
        labels={{ retry: "再试一次" }}
      />,
    );
    expect(screen.getByRole("alert")).toBeTruthy();
    expect(screen.getByText("预算服务异常")).toBeTruthy();
    await user.click(screen.getByRole("button", { name: "再试一次" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("统计平均消耗、超限次数，未传 onAction 不渲染动作按钮，传了则触发回调", async () => {
    const user = userEvent.setup();
    const onAction = vi.fn<() => void>();
    const onSelectedRunIdChange = vi.fn<(id: string | null, run: BudgetRun | null) => void>();

    const { rerender } = render(
      <TokenBudget
        title="研究代理 Token"
        data={SAMPLE_DATA}
        onSelectedRunIdChange={onSelectedRunIdChange}
      />,
    );

    expect(screen.getByText("205k")).toBeTruthy();
    expect(screen.getByText("1 次超限")).toBeTruthy();
    expect(screen.queryByRole("button", { name: "查看" })).toBeNull();

    await user.click(screen.getByRole("button", { name: /运行 #102.*超出预算上限/ }));
    expect(screen.getByText(/超出 40k/)).toBeTruthy();
    expect(onSelectedRunIdChange).toHaveBeenCalledWith("r2", SAMPLE_DATA.runs[1]);

    rerender(
      <TokenBudget
        title="研究代理 Token"
        data={SAMPLE_DATA}
        onAction={onAction}
        labels={{ action: "策略详情" }}
      />,
    );
    await user.click(screen.getByRole("button", { name: "策略详情" }));
    expect(onAction).toHaveBeenCalledTimes(1);
  });

  it("支持受控选中、adapter 转换与 formatValue 覆盖", async () => {
    const user = userEvent.setup();
    interface RawBudgetResp {
      cap: number;
      providers: { key: string; title: string }[];
      records: { job_id: string; provider: string; total_tokens: number; note: string }[];
    }
    const resp: RawBudgetResp = {
      cap: 50_000,
      providers: [{ key: "m1", title: "Flash" }],
      records: [
        { job_id: "j1", provider: "m1", total_tokens: 30_000, note: "批次 1" },
        { job_id: "j2", provider: "m1", total_tokens: 60_000, note: "批次 2" },
      ],
    };

    function Controlled() {
      const [selectedRunId, setSelectedRunId] = useState<string | null>("j1");
      return (
        <TokenBudget
          title="API Budget"
          data={resp}
          adapter={(src) => ({
            limit: src.cap,
            models: src.providers.map((p) => ({ id: p.key, name: p.title })),
            runs: src.records.map((r) => ({
              id: r.job_id,
              model: r.provider,
              tokens: r.total_tokens,
              label: r.note,
            })),
          })}
          selectedRunId={selectedRunId}
          onSelectedRunIdChange={(id) => setSelectedRunId(id)}
          formatValue={(n) => `${n} tok`}
        />
      );
    }

    render(<Controlled />);
    expect(screen.getByText("45000 tok")).toBeTruthy();
    expect(screen.getByText("批次 1")).toBeTruthy();

    await user.click(screen.getByRole("button", { name: /批次 2/ }));
    expect(screen.getByText("批次 2")).toBeTruthy();
    expect(screen.getByText(/60000 tok/)).toBeTruthy();
  });
});
