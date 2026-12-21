/**
 * RunTrace 的行为规约。测试接缝：@matt-ui/ui 公开入口。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RunTrace, type RunTraceData } from "../../index.js";

afterEach(cleanup);

const WAITING_RUN: RunTraceData = {
  title: "refund-request",
  runId: "run_b2jpis",
  status: "waiting",
  durationMs: 4000,
  nowMs: 3600,
  spans: [
    {
      id: "plan",
      name: "plan",
      story: "已规划：查询订单、校验退款规则、起草回复",
      category: "thinking",
      status: "done",
      start: 0,
      end: 760,
      tokens: 1038,
      cost: 0.006,
    },
    {
      id: "invoice",
      name: "fetch_invoice",
      story: "发票服务超时，自动重试成功",
      detail: "GET /invoices/4821 · 200",
      category: "tool",
      status: "done",
      start: 1190,
      end: 1895,
      segments: [
        { start: 1190, end: 1491, category: "retry" },
        { start: 1520, end: 1895, category: "tool" },
      ],
    },
    {
      id: "policy",
      name: "policy_check",
      story: "已核验退款规则：年付方案按比例退费",
      detail: "子代理 · 独立提示词与工具",
      category: "tool",
      status: "done",
      subagent: true,
      start: 1920,
      end: 2752,
    },
    {
      id: "search",
      name: "search_policy",
      story: "检索到 3 条匹配条款",
      detail: "命中 3 条条款",
      category: "tool",
      status: "done",
      depth: 1,
      storyHidden: true,
      start: 1950,
      end: 2331,
    },
    {
      id: "refund",
      name: "issue_refund",
      story: "向 Jonas Weber 退款 $1,067",
      detail: "POST /refunds · $1,067 至 Visa •• 4021",
      category: "waiting",
      status: "waiting",
      start: 3285,
      end: 3600,
      tokens: 3316,
      cost: 0.011,
    },
  ],
};

describe("RunTrace", () => {
  it("默认 Story 视图渲染元信息、动态暂停标题、图例与悬浮审批卡片", async () => {
    const onApprove = vi.fn<(id: string) => void>();
    const onDeny = vi.fn<(id: string) => void>();

    render(<RunTrace data={WAITING_RUN} onApprove={onApprove} onDeny={onDeny} />);

    const root = screen.getByRole("article", { name: "运行瀑布图" });
    expect(within(root).getByText(/REFUND-REQUEST/)).toBeTruthy();
    expect(within(root).getByText(/RUN_B2JPIS/)).toBeTruthy();
    expect(within(root).getByText(/\$0\.017/)).toBeTruthy();
    expect(within(root).getByText(/4\.4k tokens/)).toBeTruthy();
    expect(within(root).getByText("已规划：查询订单、校验退款规则、起草回复")).toBeTruthy();
    expect(within(root).queryByText("search_policy")).toBeNull();

    const approval = root.querySelector('[data-slot="run-trace-approval"]');
    expect(approval).toBeTruthy();
    await userEvent.click(within(root).getByRole("button", { name: "批准" }));
    await userEvent.click(within(root).getByRole("button", { name: "拒绝" }));
    expect(onApprove).toHaveBeenCalledWith("refund");
    expect(onDeny).toHaveBeenCalledWith("refund");
  });

  it("支持 Story 与 Steps 视角切换，Steps 展示技术名、缩进子步骤与单步 Token/费用", async () => {
    const onViewChange = vi.fn<(view: "story" | "steps") => void>();
    render(<RunTrace data={WAITING_RUN} onViewChange={onViewChange} />);

    await userEvent.click(screen.getByRole("tab", { name: "Steps" }));
    expect(onViewChange).toHaveBeenCalledWith("steps");
    expect(screen.getByText("policy_check")).toBeTruthy();
    expect(screen.getByText("search_policy")).toBeTruthy();
    expect(screen.getByText(/1,038 tokens · \$0\.006/)).toBeTruthy();
  });

  it("未提供 onApprove / onDeny 时不渲染对应动作按钮，并支持 waitingLabel 与 currency 覆盖", () => {
    render(
      <RunTrace
        data={WAITING_RUN}
        waitingLabel="等待人工复核"
        currency="EUR"
        defaultView="steps"
      />,
    );
    expect(screen.queryByRole("button", { name: "批准" })).toBeNull();
    expect(screen.queryByRole("button", { name: "拒绝" })).toBeNull();
    expect(screen.getAllByText(/等待人工复核/).length).toBeGreaterThanOrEqual(2);
    expect(screen.getByText(/€0\.017/)).toBeTruthy();
  });

  it("失败运行在主标题点名停止步骤并支持 adapter 转换与四态展示", async () => {
    interface RawTrace {
      job: string;
      execId: string;
      failed: boolean;
      entries: {
        key: string;
        summary: string;
        from: number;
        to: number;
        retry?: boolean;
        fail?: boolean;
      }[];
    }
    const raw: RawTrace = {
      job: "weekly-report",
      execId: "run_q71xme",
      failed: true,
      entries: [
        { key: "plan", summary: "规划统计口径", from: 0, to: 790 },
        {
          key: "export",
          summary: "拉取账单收入数据",
          from: 2600,
          to: 6400,
          retry: true,
          fail: true,
        },
      ],
    };

    const { rerender } = render(
      <RunTrace
        data={raw}
        adapter={(src: RawTrace): RunTraceData => ({
          title: src.job,
          runId: src.execId,
          status: src.failed ? "failed" : "done",
          spans: src.entries.map((e) => ({
            id: e.key,
            name: e.key,
            story: e.summary,
            category: e.retry ? "retry" : "thinking",
            status: e.fail ? "failed" : "done",
            start: e.from,
            end: e.to,
          })),
        })}
      />,
    );

    expect(screen.getByText(/6\.40s 后失败/)).toBeTruthy();
    expect(screen.getByText(/停在拉取账单收入数据/)).toBeTruthy();

    const onRetry = vi.fn<() => void>();
    rerender(<RunTrace status="error" error="追踪服务超时" onRetry={onRetry} />);
    expect(screen.getByRole("alert").textContent).toContain("追踪服务超时");
    await userEvent.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
