/**
 * FallbackChain 的行为规约：通过公开入口验证回退顺序、状态摘要、详情卡片、
 * 重试与受控时钟，不涉及样式和浏览器布局。
 */
import { cleanup, render, screen, within } from "@testing-library/react";
import { userEvent } from "@testing-library/user-event";
import { afterEach, describe, expect, it } from "vitest";
import { FallbackChain, type ChainEnd, type FallbackAttempt } from "../../index.js";

afterEach(cleanup);

const request: ChainEnd = {
  name: "HubSpot · Ticket #4821",
  text: "Summarize this ticket for the on-call engineer: what broke, who's affected and what the customer already tried.",
  details: [
    { label: "Input", value: "1,284 tokens" },
    { label: "Order", value: "Cheapest first, 5s each" },
  ],
};

const response: ChainEnd = {
  name: "Slack · #support-escalations",
  text: "Checkout fails for EU cards since 14:02.",
  details: [{ label: "Channel", value: "#support-escalations" }],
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
  details: [
    { label: "Code", value: "429 · Too many requests" },
    { label: "Price", value: "$5 / $25 per 1M" },
  ],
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

function attempts(overrides: Partial<FallbackAttempt>[]): FallbackAttempt[] {
  const base: FallbackAttempt[] = [failedClaude, failedGpt, answeredGemini, skippedGrok];
  return base.map((attempt, index) => ({ ...attempt, ...overrides[index] }));
}

describe("FallbackChain", () => {
  it("按顺序展示模型、进行中的实时耗时和下一步提示", () => {
    const data: FallbackAttempt[] = [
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
    ];
    render(
      <FallbackChain
        title="Summarize support ticket"
        route="openrouter/auto"
        attempts={data}
        request={request}
        response={response}
        now={2600}
      />,
    );

    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Attempt 2 of 4");
    expect(status.textContent).toContain("2.6s");
    expect(status.textContent).toContain("$0.0003");

    const list = screen.getByRole("list", { name: "Models, in the order they're tried" });
    const items = within(list).getAllByRole("listitem");
    expect(items).toHaveLength(4);
    expect(items[0]!.textContent).toContain("Rate limited · 429");
    expect(items[0]!.textContent).toContain("1.6s");
    expect(items[0]!.textContent).toContain("$0");
    expect(items[1]!.textContent).toContain("Trying…");
    expect(items[1]!.textContent).toContain("1.0s");
    expect(items[2]!.textContent).toContain("Up next");
    expect(items[3]!.textContent).toContain("Waiting");
    expect(items[2]!.textContent).toContain("–");

    const claudeCard = describedText(items[0]!);
    expect(claudeCard).toContain("AWS Bedrock");
    expect(claudeCard).toContain("us-east-1");
    expect(claudeCard).toContain("ModelClaude Opus 5.5");
    expect(claudeCard).toContain("1.6s of 5.0s");
    expect(claudeCard).toContain("Cost$0");
    expect(claudeCard).toContain("Code429 · Too many requests");
    expect(claudeCard).toContain("WhyRate limited · 429");

    const responsePreview = describedText(screen.getByText("Response").closest("[tabindex='0']"));
    expect(responsePreview).toContain("Pending");
    expect(responsePreview).toContain("Waiting for an answer");
    expect(responsePreview).not.toContain("Checkout fails for EU cards");
  });

  it("回答后提供完整汇总，并让键盘依次穿过请求、模型与响应查看详情", async () => {
    const user = userEvent.setup();
    render(
      <FallbackChain
        title="Summarize support ticket"
        route="openrouter/auto"
        attempts={attempts([])}
        request={request}
        response={response}
      />,
    );

    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Answered");
    expect(status.textContent).toContain("8.5s");
    expect(status.textContent).toContain("$0.0027");

    await user.tab();
    expect(document.activeElement?.textContent).toContain("Request");
    expect(describedText(document.activeElement)).toContain("HubSpot · Ticket #4821");
    expect(describedText(document.activeElement)).toContain("Tried so far3 of 4");

    for (const name of ["Claude Opus 5.5", "GPT-6", "Gemini 3.8 Pro", "Grok 4"]) {
      await user.tab();
      expect(document.activeElement?.textContent).toContain(name);
    }
    await user.tab();
    expect(document.activeElement?.textContent).toContain("Response");
    const replyCard = describedText(document.activeElement);
    expect(replyCard).toContain("Slack · #support-escalations");
    expect(replyCard).toContain("from Gemini 3.8 Pro");
    expect(replyCard).toContain("Delivered");
    expect(replyCard).toContain("Checkout fails for EU cards since 14:02.");
    expect(replyCard).toContain("Total time8.5s");
    expect(replyCard).toContain("Total cost$0.0027");
    expect(replyCard).toContain("Attempts3 of 4");
    expect(replyCard).toContain("Output412 tokens");
    expect(replyCard).toContain("Channel#support-escalations");

    const grok = screen.getAllByRole("listitem")[3]!;
    expect(grok.textContent).toContain("Not needed");
    expect(describedText(grok)).toContain("up to 5.0s");
  });

  it("仅在所有模型失败且提供 onRetry 时显示重试按钮，可点击或回车触发", async () => {
    const user = userEvent.setup();
    const retries: number[] = [];
    const failed = attempts([
      { status: "failed", reason: "Rate limited · 429" },
      { status: "failed", reason: "Timed out" },
      {
        status: "failed",
        reason: "Service unavailable · 503",
        note: "",
        cost: 0.001,
        duration: 2600,
        timeout: 5000,
      },
      { status: "failed", reason: "Connection reset", cost: 0.0002, duration: 1400 },
    ]);
    const view = render(
      <FallbackChain
        attempts={failed}
        request={request}
        response={response}
        onRetry={() => retries.push(retries.length + 1)}
      />,
    );

    expect(screen.getByRole("status").textContent).toContain("All failed");
    const retry = screen.getByRole("button", { name: "Retry" });
    await user.click(retry);
    retry.focus();
    await user.keyboard("{Enter}");
    expect(retries).toEqual([1, 2]);

    await user.tab();
    expect(document.activeElement).toBe(document.body);

    view.rerender(
      <FallbackChain
        attempts={attempts([])}
        request={request}
        response={response}
        onRetry={() => {}}
      />,
    );
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();

    view.rerender(<FallbackChain attempts={failed} request={request} response={response} />);
    expect(screen.queryByRole("button", { name: "Retry" })).toBeNull();
  });

  it("受控时钟 now 更新中段耗时与费用，切换到最终结果后保持稳定", () => {
    const data: FallbackAttempt[] = [
      { id: "a", model: "Claude", status: "failed", duration: 1000, timeout: 2000, cost: 0 },
      { id: "b", model: "GPT", status: "trying", startedAt: 1000, timeout: 4000, cost: 0.00004 },
      { id: "c", model: "Gemini", status: "waiting", timeout: 4000 },
    ];
    const view = render(<FallbackChain attempts={data} now={1000} />);
    expect(screen.getByRole("status").textContent).toContain("Attempt 2 of 3");
    expect(screen.getByRole("status").textContent).toContain("1.0s");
    expect(screen.getByRole("status").textContent).toContain("<$0.0001");
    expect(screen.getAllByRole("listitem")[1]!.textContent).toContain("0ms");

    view.rerender(<FallbackChain attempts={data} now={3500} />);
    expect(screen.getByRole("status").textContent).toContain("3.5s");
    expect(screen.getAllByRole("listitem")[1]!.textContent).toContain("2.5s");

    view.rerender(
      <FallbackChain
        attempts={[
          { id: "a", model: "Claude", status: "failed", duration: 1000, timeout: 2000, cost: 0 },
          {
            id: "b",
            model: "GPT",
            status: "answered",
            duration: 3000,
            timeout: 4000,
            cost: 0.0004,
            note: "128 tokens",
          },
          { id: "c", model: "Gemini", status: "skipped" },
        ]}
        now={9999}
      />,
    );
    const status = screen.getByRole("status");
    expect(status.textContent).toContain("Answered");
    expect(status.textContent).toContain("4.0s");
    expect(status.textContent).toContain("$0.0004");
    expect(screen.getAllByRole("listitem")[1]!.textContent).toContain("Answered · 128 tokens");
    expect(screen.getAllByRole("listitem")[2]!.textContent).toContain("Not needed");
  });

  it("空数据与缺少端点时仍可渲染且不提供无效交互", () => {
    render(<FallbackChain attempts={[]} />);
    expect(screen.getByRole("status").textContent).toContain("No models");
    expect(screen.getByRole("list")).toBeTruthy();
    expect(screen.queryAllByRole("listitem")).toHaveLength(0);
    expect(screen.getByText("No models available")).toBeTruthy();
    expect(document.querySelectorAll("[tabindex='0']")).toHaveLength(0);
  });
});
