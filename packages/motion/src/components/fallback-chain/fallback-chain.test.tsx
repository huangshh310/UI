/**
 * FallbackChain 的行为规约：通过公开入口验证回退顺序、adapter 转换、状态视图、
 * 详情卡片、重试、labels 覆盖与受控时钟。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  FallbackChain,
  type ChainEnd,
  type FallbackAttempt,
  type FallbackChainData,
} from "../../index.js";

afterEach(cleanup);

const request: ChainEnd = {
  name: "HubSpot · Ticket #4821",
  text: "Summarize this ticket for the on-call engineer.",
  details: [
    { label: "输入", value: "1,284 tokens" },
    { label: "策略", value: "低价优先，单项 5s" },
  ],
};

const response: ChainEnd = {
  name: "Slack · #support-escalations",
  text: "Checkout fails for EU cards since 14:02.",
  details: [{ label: "频道", value: "#support-escalations" }],
};

const failedClaude: FallbackAttempt = {
  id: "claude",
  model: "Claude Opus 5.5",
  provider: "AWS Bedrock",
  region: "us-east-1",
  status: "failed",
  duration: 1600,
  timeout: 5000,
  cost: 0,
  reason: "Rate limited · 429",
  details: [{ label: "错误码", value: "429 · Too many requests" }],
};

const failedGpt: FallbackAttempt = {
  id: "gpt",
  model: "GPT-6",
  provider: "Azure OpenAI",
  region: "Sweden Central",
  status: "failed",
  duration: 5000,
  timeout: 5000,
  cost: 0.0006,
  reason: "Timed out",
};

const answeredGemini: FallbackAttempt = {
  id: "gemini",
  model: "Gemini 3.8 Pro",
  provider: "Google Vertex",
  region: "europe-west4",
  status: "answered",
  duration: 1900,
  timeout: 5000,
  cost: 0.0021,
  note: "412 tokens",
};

const skippedGrok: FallbackAttempt = {
  id: "grok",
  model: "Grok 4",
  provider: "xAI",
  region: "us-west",
  status: "skipped",
  timeout: 5000,
};

function describedText(element: Element | null) {
  const id = element?.getAttribute("aria-describedby");
  return id ? (document.getElementById(id)?.textContent ?? "") : "";
}

function makeData(overrides: Partial<FallbackAttempt>[] = []): FallbackChainData {
  const base: FallbackAttempt[] = [failedClaude, failedGpt, answeredGemini, skippedGrok];
  return {
    route: "openrouter/auto",
    request,
    response,
    attempts: base.map((attempt, index) => ({ ...attempt, ...overrides[index] })),
  };
}

interface RawRouteTrace {
  gateway: string;
  hops: {
    key: string;
    name: string;
    vendor: string;
    state: FallbackAttempt["status"];
    ms?: number;
    usd?: number;
    err?: string;
    tokens?: string;
  }[];
}

describe("FallbackChain", () => {
  it("按顺序展示模型、进行中的实时耗时和下一步提示", () => {
    const data: FallbackChainData = {
      route: "openrouter/auto",
      request,
      response,
      attempts: [
        failedClaude,
        {
          id: "gpt",
          model: "GPT-6",
          provider: "Azure OpenAI",
          status: "trying",
          startedAt: 1600,
          timeout: 5000,
          cost: 0.0003,
        },
        {
          id: "gemini",
          model: "Gemini 3.8 Pro",
          provider: "Google Vertex",
          status: "waiting",
          timeout: 5000,
        },
        { id: "grok", model: "Grok 4", provider: "xAI", status: "waiting", timeout: 5000 },
      ],
    };
    render(<FallbackChain title="工单摘要" data={data} now={2600} />);

    const status = screen.getByRole("status");
    expect(status.textContent).toContain("尝试 2 / 4");
    expect(status.textContent).toContain("2.6s");
    expect(status.textContent).toContain("$0.0003");

    const list = screen.getByRole("list", { name: "按尝试顺序排列的模型列表" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]!.textContent).toContain("Rate limited · 429");
    expect(items[1]!.textContent).toContain("请求中…");
    expect(items[1]!.textContent).toContain("1.0s");
    expect(items[2]!.textContent).toContain("下一个");
    expect(items[3]!.textContent).toContain("等待中");

    const claudeCard = describedText(items[0]!);
    expect(claudeCard).toContain("AWS Bedrock");
    expect(claudeCard).toContain("1.6s / 5.0s");
    expect(claudeCard).toContain("错误码429 · Too many requests");
  });

  it("通过 adapter 把自有接口结构转换为 FallbackChainData", () => {
    const trace: RawRouteTrace = {
      gateway: "edge/router-v2",
      hops: [
        { key: "h1", name: "Primary-A", vendor: "CloudA", state: "failed", ms: 1200, err: "503" },
        {
          key: "h2",
          name: "Backup-B",
          vendor: "CloudB",
          state: "answered",
          ms: 800,
          usd: 0.0012,
          tokens: "256 tokens",
        },
      ],
    };
    render(
      <FallbackChain
        title="路由追踪"
        data={trace}
        adapter={(raw: RawRouteTrace) => ({
          route: raw.gateway,
          attempts: raw.hops.map((hop) => ({
            id: hop.key,
            model: hop.name,
            provider: hop.vendor,
            status: hop.state,
            duration: hop.ms,
            cost: hop.usd,
            reason: hop.err,
            note: hop.tokens,
          })),
        })}
      />,
    );
    expect(screen.getByText("edge/router-v2")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("已响应");
    expect(screen.getByRole("status").textContent).toContain("2.0s");
    expect(screen.getAllByText("Backup-B").length).toBeGreaterThan(0);
  });

  it("回答后提供完整汇总并支持键盘依次访问端点与模型", async () => {
    const user = userEvent.setup();
    render(<FallbackChain title="工单摘要" data={makeData()} />);

    const status = screen.getByRole("status");
    expect(status.textContent).toContain("已响应");
    expect(status.textContent).toContain("8.5s");
    expect(status.textContent).toContain("$0.0027");

    await user.tab();
    expect(document.activeElement?.textContent).toContain("请求");
    expect(describedText(document.activeElement)).toContain("HubSpot · Ticket #4821");

    for (const name of ["Claude Opus 5.5", "GPT-6", "Gemini 3.8 Pro", "Grok 4"]) {
      await user.tab();
      expect(document.activeElement?.textContent).toContain(name);
    }
    await user.tab();
    expect(document.activeElement?.textContent).toContain("响应");
    const replyCard = describedText(document.activeElement);
    expect(replyCard).toContain("来自 Gemini 3.8 Pro");
    expect(replyCard).toContain("已送达");
  });

  it("全部失败且提供 onRetry 时显示重试按钮，未提供时不渲染入口", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const failed = makeData([
      { status: "failed", reason: "Rate limited · 429" },
      { status: "failed", reason: "Timed out" },
      { status: "failed", reason: "Service unavailable · 503", note: undefined, duration: 2600 },
      { status: "failed", reason: "Connection reset", duration: 1400 },
    ]);
    const view = render(<FallbackChain title="工单摘要" data={failed} onRetry={onRetry} />);

    expect(screen.getByRole("status").textContent).toContain("全部失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    view.rerender(<FallbackChain title="工单摘要" data={failed} />);
    expect(screen.queryByRole("button", { name: "重试" })).toBeNull();
  });

  it("支持空态、加载态、错误态与错误态重试，标题栏在非成功态保持可见", async () => {
    const user = userEvent.setup();
    const onRetry = vi.fn<() => void>();
    const { rerender } = render(
      <FallbackChain title="工单摘要" labels={{ empty: "暂无回退轨迹" }} />,
    );
    expect(screen.getByText("工单摘要")).toBeTruthy();
    expect(screen.getByText("暂无回退轨迹")).toBeTruthy();

    rerender(<FallbackChain title="工单摘要" status="loading" />);
    expect(screen.getByText("工单摘要")).toBeTruthy();
    expect(document.querySelector('[data-slot="fallback-chain"]')?.getAttribute("aria-busy")).toBe(
      "true",
    );

    rerender(
      <FallbackChain title="工单摘要" status="error" error="链路日志拉取失败" onRetry={onRetry} />,
    );
    expect(screen.getByRole("alert").textContent).toContain("链路日志拉取失败");
    await user.click(screen.getByRole("button", { name: "重试" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it("支持 labels、formatDuration 与 formatValue 覆盖", () => {
    render(
      <FallbackChain
        title="Ticket summary"
        data={makeData()}
        formatDuration={(ms) => `${ms} ms`}
        formatValue={(cost) => `¥${(cost * 7).toFixed(4)}`}
        labels={{
          request: "Ingress",
          response: "Egress",
          summaryAnswered: "Completed",
        }}
      />,
    );
    expect(screen.getByText("Ingress")).toBeTruthy();
    expect(screen.getByText("Egress")).toBeTruthy();
    expect(screen.getByRole("status").textContent).toContain("Completed");
    expect(screen.getByRole("status").textContent).toContain("8500 ms");
    expect(screen.getByRole("status").textContent).toContain("¥0.0189");
  });
});
