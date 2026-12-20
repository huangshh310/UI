import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ReasoningSummary,
  type ReasonModel,
  type ReasonSource,
  type ReasonStep,
  type ReasoningSummaryData,
} from "../../index.js";

afterEach(cleanup);

const STEPS: ReasonStep[] = [
  {
    id: "s1",
    kind: "search",
    label: "检索限流文档与配额说明",
    ms: 1800,
    model: "claude",
    tokens: 8500,
    cost: 0.03,
    detail: "命中 API Rate Limits v3 章节",
    confidence: 0.94,
  },
  {
    id: "s2",
    kind: "search",
    label: "检索 GitHub 429 报错记录",
    ms: 1500,
    model: "claude",
    tokens: 6200,
    cost: 0.02,
  },
  {
    id: "s3",
    kind: "analyze",
    label: "对比三档套餐限额差异",
    ms: 2200,
    model: "grok",
    tokens: 10800,
    cost: 0.03,
  },
  {
    id: "s4",
    kind: "code",
    label: "编写指数退避重试逻辑",
    ms: 1600,
    model: "gpt",
    tokens: 9400,
    cost: 0.03,
  },
  {
    id: "s5",
    kind: "test",
    label: "沙箱验证限流回压曲线",
    ms: 2600,
    model: "gpt",
    tokens: 12000,
    cost: 0.04,
  },
  {
    id: "s6",
    kind: "test",
    label: "确认峰值维持在配额以下",
    ms: 1100,
    model: "gpt",
    tokens: 6600,
    cost: 0.02,
  },
];

const MODELS: ReasonModel[] = [
  {
    id: "claude",
    name: "Claude Opus",
    effort: "medium",
    role: "资料检索",
    provider: "Anthropic",
    tokens: { input: 16000, output: 4500, cached: 6400 },
    cost: 0.06,
    note: "适合长文档与 Issue 串联阅读",
  },
  {
    id: "grok",
    name: "Grok 5",
    effort: "high",
    role: "数据分析",
    provider: "xAI",
    tokens: { input: 8200, output: 2600 },
    cost: 0.03,
    note: "适合跨来源数值比对",
  },
  {
    id: "gpt",
    name: "GPT-5.5",
    effort: "max",
    role: "编码验证",
    provider: "OpenAI",
    tokens: { input: 20000, output: 8000 },
    cost: 0.09,
    note: "适合编写并运行沙箱测试",
  },
];

const SOURCES: ReasonSource[] = [
  {
    id: "gh",
    name: "GitHub",
    detail: "11 issues · 3 PRs",
    href: "https://github.com/example/repo",
  },
  { id: "bad", name: "Unsafe", detail: "blocked", href: "javascript:alert(1)" },
];

const SUMMARY_DATA: ReasoningSummaryData = {
  steps: STEPS,
  models: MODELS,
  sources: SOURCES,
  sourceCount: 24,
};

describe("ReasoningSummary", () => {
  it("渲染分段条、阶段统计、模型手风琴与互斥展开的来源/步骤面板", () => {
    render(<ReasoningSummary data={SUMMARY_DATA} />);

    expect(screen.getByText("推理耗时")).toBeTruthy();
    expect(screen.getByText("11s")).toBeTruthy();

    const claudeBtn = screen.getByRole("button", { name: /Claude Opus/ });
    const grokBtn = screen.getByRole("button", { name: /Grok 5/ });
    fireEvent.click(claudeBtn);
    expect(claudeBtn.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByText("适合长文档与 Issue 串联阅读")).toBeTruthy();

    fireEvent.click(grokBtn);
    expect(grokBtn.getAttribute("aria-expanded")).toBe("true");
    expect(claudeBtn.getAttribute("aria-expanded")).toBe("false");

    const srcBtn = screen.getByRole("button", { name: /已检索 24 处来源/ });
    fireEvent.click(srcBtn);
    expect(srcBtn.getAttribute("aria-expanded")).toBe("true");
    expect(screen.getByRole("link", { name: "GitHub" }).getAttribute("href")).toBe(
      "https://github.com/example/repo",
    );
    expect(screen.queryByRole("link", { name: "Unsafe" })).toBeNull();
    expect(screen.getByText("+22 项来源")).toBeTruthy();

    const stepsBtn = screen.getByRole("button", { name: "展开推理步骤" });
    fireEvent.click(stepsBtn);
    expect(stepsBtn.getAttribute("aria-expanded")).toBe("true");
    expect(srcBtn.getAttribute("aria-expanded")).toBe("false");
  });

  it("支持阶段锁定筛选步骤、维度切换、步骤详情展开、Markdown 导出与 Esc 收起", () => {
    let exported = "";
    render(
      <ReasoningSummary
        surface="classic"
        data={SUMMARY_DATA}
        defaultOpen
        showMetrics
        metricModes={["time", "tokens", "cost"]}
        copyable
        onCopySummary={(md) => {
          exported = md;
        }}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: /^检索 3\.3s$/ }));
    expect(screen.queryByText("编写指数退避重试逻辑")).toBeNull();
    expect(screen.getByText("检索限流文档与配额说明")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "检索限流文档与配额说明" }));
    expect(screen.getByText("命中 API Rate Limits v3 章节")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "费用" }));
    expect(screen.getByText("$0.09")).toBeTruthy();

    fireEvent.click(screen.getByRole("button", { name: "复制推理摘要" }));
    expect(exported).toContain("## 推理摘要");

    fireEvent.keyDown(screen.getByRole("button", { name: "展开推理步骤" }), { key: "Escape" });
    expect(screen.getByRole("button", { name: "展开推理步骤" }).getAttribute("aria-expanded")).toBe(
      "false",
    );
  });

  it("支持 adapter 转换、loading/empty/error 状态、受控 metricMode 与 labels/formatValue 覆盖", () => {
    interface RawTrace {
      spans: { key: string; phase: string; title: string; durationMs: number }[];
    }
    const raw: RawTrace = {
      spans: [
        { key: "p1", phase: "search", title: "Lookup docs", durationMs: 1200 },
        { key: "p2", phase: "code", title: "Write patch", durationMs: 800 },
      ],
    };
    const onModeChange = vi.fn<(mode: string) => void>();
    const onRetry = vi.fn<() => void>();
    const toData = (src: RawTrace): ReasoningSummaryData => ({
      steps: src.spans.map((s) => ({
        id: s.key,
        kind: s.phase,
        label: s.title,
        ms: s.durationMs,
      })),
    });

    const { rerender } = render(
      <ReasoningSummary
        data={raw}
        adapter={toData}
        metricModes={["time", "cost"]}
        metricMode="time"
        onMetricModeChange={onModeChange}
        formatValue={(v, kind) => (kind === "duration" ? `${v}ms` : String(v))}
        labels={{ elapsed: "Thought for", metricCost: "Cost" }}
      />,
    );
    expect(screen.getByText("Thought for")).toBeTruthy();
    expect(screen.getByText("2000ms")).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: "Cost" }));
    expect(onModeChange).toHaveBeenCalledWith("cost");

    rerender(<ReasoningSummary status="loading" labels={{ loading: "Loading trace" }} />);
    expect(screen.getByText("Loading trace")).toBeTruthy();

    rerender(<ReasoningSummary data={{ steps: [] }} labels={{ empty: "No steps recorded" }} />);
    expect(screen.getByText("No steps recorded")).toBeTruthy();

    rerender(
      <ReasoningSummary
        status="error"
        error="Trace unavailable"
        onRetry={onRetry}
        labels={{ retry: "Retry trace" }}
      />,
    );
    expect(screen.getByRole("alert").textContent).toContain("Trace unavailable");
    fireEvent.click(screen.getByRole("button", { name: "Retry trace" }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
